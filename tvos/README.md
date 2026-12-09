# Addison Branch for Apple TV (test)

A first test of a tvOS version: the web game's own logic running inside a native
Apple TV app, drawn in 3D with SceneKit and played with a gamepad or the Siri Remote.
The web app is untouched; this folder only reads from `src/`.

- `core/entry.js`: picks the game logic from `src/` (physics, switches, route)
  and exposes it to the app.
- `AddisonBranchTV/Resources/core.js`: that logic bundled into one file. Rebuild
  it after changing the game logic, from the repo root:
  `npm run tvos:core`
- `export/`: exports the browser game's own 3D models (engine and tender,
  combine, caboose) into `AddisonBranchTV/Models`. Run `npm run tvos:export`,
  open http://localhost:5180/tvos/export/ and wait for "Done.".
  For the painterly look open http://localhost:5180/tvos/export/?look=painterly
  instead (to go back, `?look=toon`). Grass, full trees, ties and tie plates
  then go out as shapes and the spots they stand on, and the app grows them only
  near the camera; each tree also goes out as a painted card for the distance.
- `AddisonBranchTV/Toon.swift`: the browser's toon shading (four-step light,
  same sun and sky) as a SceneKit shader, so the models look the same.
- `AddisonBranchTV/Paint.swift`: the painterly look: sun with soft shadows, sky
  light, the same filmic tone curve and blue haze as the browser, the graded
  sky and the ridges, grass and trees in the wind, weathered paint. The app
  uses it when the exported line says it is painterly.
- `AddisonBranchTV.xcodeproj`: open in Xcode, pick an Apple TV simulator, Run.

## Controls

| | Gamepad | Siri Remote | Mac keyboard (simulator) |
|---|---|---|---|
| Throttle | Right trigger, or D-pad/left stick up/down for the lever | Swipe up/down | W / S |
| Brake | Left trigger | Swipe down with the throttle closed | Space |
| Throw next switch ahead | A | Click | F |
| Reverser | B | Play/Pause | R |
| Change view | LB / RB / Y | | C |

Views: Engine (chase), Engineer (cab window), Overhead.
