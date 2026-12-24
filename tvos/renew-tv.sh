#!/bin/bash
# Renews the Apple TV app's 7-day signing: rebuilds the last committed game with
# fresh signing and installs it on the Great Room Apple TV. Saved trips stay on the TV.
#   bash tvos/renew-tv.sh          build and install
#   bash tvos/renew-tv.sh --build  build only
# The last line printed is always RESULT: OK ... or RESULT: FAILED ...
set -u
DEVICE=00008110-001C352C3C79401E
APP_ID=com.addisonbranch.tv
TEAM=67VMZ74XTB
REPO="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$HOME/Library/Caches/AddisonBranchTV-renew"
PROFILES="$HOME/Library/Developer/Xcode/UserData/Provisioning Profiles"
APP="$WORK/derived/Build/Products/Release-appletvos/AddisonBranchTV.app"
LOG="$WORK/build.log"
fail() { echo "RESULT: FAILED - $*"; exit 1; }
field() { security cms -D -i "$1" 2>/dev/null | plutil -extract "$2" raw - 2>/dev/null; }

mkdir -p "$WORK/old-profiles" "$WORK/src" || fail "cannot write to $WORK"
[ -d "$REPO/tvos/AddisonBranchTV/Models" ] || fail "the scenery models are missing (tvos/AddisonBranchTV/Models)"

# The committed game, not work in progress; the models are not in git, so they are copied.
git -C "$REPO" archive HEAD tvos | tar -x -C "$WORK/src" || fail "could not copy the game's source"
rsync -a --delete "$REPO/tvos/AddisonBranchTV/Models/" "$WORK/src/tvos/AddisonBranchTV/Models/" || fail "could not copy the models"
echo "Building commit $(git -C "$REPO" log -1 --format='%h %s' | cut -c1-90)"

# A still-valid profile would be reused with its old date, so this app's own is set aside.
moved=()
for p in "$PROFILES"/*.mobileprovision; do
  [ -f "$p" ] || continue
  case "$(field "$p" Name)" in *": $APP_ID") mv "$p" "$WORK/old-profiles/" && moved+=("$(basename "$p")");; esac
done
putback() { for n in ${moved[@]+"${moved[@]}"}; do [ -f "$PROFILES/$n" ] || cp "$WORK/old-profiles/$n" "$PROFILES/"; done; }

xcodebuild -project "$WORK/src/tvos/AddisonBranchTV.xcodeproj" -scheme AddisonBranchTV -configuration Release \
  -destination 'generic/platform=tvOS' -derivedDataPath "$WORK/derived" \
  -allowProvisioningUpdates DEVELOPMENT_TEAM=$TEAM build > "$LOG" 2>&1
if [ $? -ne 0 ]; then
  putback
  grep -E "error:" "$LOG" | sort -u | head -5
  grep -q "No Accounts" "$LOG" && fail "Xcode is signed out. Sign in at Xcode > Settings > Accounts, then run again."
  fail "the build did not finish; see $LOG"
fi
EXP="$(field "$APP/embedded.mobileprovision" ExpirationDate)"
echo "Built. Signing made $(field "$APP/embedded.mobileprovision" CreationDate), good until $EXP"
[ "${1:-}" = "--build" ] && { echo "RESULT: OK - built only, signing good until $EXP"; exit 0; }

for i in 1 2 3 4 5; do
  if xcrun devicectl --timeout 90 device install app --device $DEVICE "$APP" > "$WORK/install.log" 2>&1; then
    echo "RESULT: OK - installed on the Great Room Apple TV, signing good until $EXP"; exit 0
  fi
  echo "Install attempt $i failed"; sleep 10
done
tail -4 "$WORK/install.log"
fail "built, but the Apple TV could not be reached. It must be on and on the same network."
