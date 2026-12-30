// Whether the game is being run on a tablet or a phone, worked with fingers.
// An iPad calls itself a Macintosh, but no Macintosh has a touch screen.
// ?tablet=1 in the address stands in for one, for trying the layout.
function look() {
  if (typeof navigator === "undefined" || typeof window === "undefined") return false;
  try {
    if (new URLSearchParams(window.location.search).get("tablet") === "1") return true;
  } catch {
    // an address that cannot be read asks for nothing
  }
  const ua = navigator.userAgent || "";
  return /iPad|iPhone|Android/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}
export const TABLET = look();
if (TABLET) document.documentElement.classList.add("tablet");
