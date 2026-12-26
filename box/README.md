# The dispatcher's box

An M5Stack CoreS3-SE with a Unit RGB in its red socket (Port A). It joins the home
Wi-Fi, announces itself as `_addisonbranch._tcp` (port 5145), and shows what the
Apple TV game sends it: one line of JSON up to five times a second, made by
`src/lib/dispatcherBox.js` and sent by `tvos/AddisonBranchTV/BoxLink.swift`.

- `AddisonBranchBox/Board.h`: the message reader, the light's colours and the pages.
- `AddisonBranchBox/AddisonBranchBox.ino`: Wi-Fi setup, the network link, screen, touch and light.
- `test/test.cpp`: runs `Board.h` on a computer (the command is at its top).

Built with arduino-cli, ESP32 board package 3.3.13, M5GFX 0.3.2 and M5Unified 0.3.2,
kept in `~/AddisonBranchBoxTools`:

    T=~/AddisonBranchBoxTools
    $T/bin/arduino-cli --config-file $T/arduino-cli.yaml compile -b esp32:esp32:m5stack_cores3 --build-path $T/build box/AddisonBranchBox
    $T/bin/arduino-cli --config-file $T/arduino-cli.yaml upload -b esp32:esp32:m5stack_cores3 -p /dev/cu.usbmodem101 --input-dir $T/build box/AddisonBranchBox

Or over Wi-Fi, once a program with `update_password.h` beside it (one line,
`#define UPDATE_PASSWORD "..."`, not in the repository) has been loaded by cable:

    python3 $T/data/packages/esp32/hardware/esp32/3.3.13/tools/espota.py -i addisonbranchbox.local -a PASSWORD -f $T/build/AddisonBranchBox.ino.bin

The screen goes dark after two minutes with nothing happening, whether or not the
game is open; a train moving, any other change or a touch wakes it. The Wi-Fi details stay in the box when a new program is loaded. To change them, hold
a finger on the screen for five seconds.
