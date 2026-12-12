import GameController

// The crew's hands on the controls, from a gamepad or the Siri Remote.
//
// Gamepad: the same layout as the website (src/hooks/useGamepad.js), with the
// TV's 3D cameras in place of the website's other views:
//   left stick           throttle up / down
//   right stick          brake up / down (hold LB: swing the view round, in or out)
//   D-pad up / down      reverser forward / reverse
//   D-pad left / right   line the next switch left / right
//   LT / RT              pick the next coupler left / right
//   RB                   whistle (the bell rings by itself in yard limits)
//   X                    pull the pin at the picked coupler
//   A next camera · Y previous camera · B put the crew strip away
//   View train orders · Menu waybills · LS press timetable · RS press 1×/3× time
// and held for a moment:
//   View the list of documents · Menu pause
// With the paperwork up the pad reads it: D-pad up / down pick, A open,
// D-pad left / right turn the waybills, left stick scroll, LB / RB the previous
// or next document, B back. The right stick still works the brake.
//
// Siri Remote: click up/down notches the throttle lever (down past closed is the
// brake), left/right changes the view, a click of the centre blows the whistle
// and holding it throws the switch ahead, a press of Play/Pause flips the
// reverser.
//
// tvOS also passes a gamepad's sticks and buttons on as Siri Remote presses.
// Those echoes are recognised (see isEcho) and dropped while driving, so each
// pad control does only its own job.
final class Input {
    private(set) var lever: Float = 0      // throttle lever, 0...1
    private(set) var reverser = 1          // 1 forward, -1 reverse
    var onThrow: (() -> Void)?
    var onLine: ((String) -> Void)?
    var onCamera: ((Int) -> Void)?
    var onReverser: ((Int) -> Void)?
    var onWhistle: (() -> Void)?
    var onDocuments: (() -> Void)?
    /// A document by name from the pad: "orders", "waybills", "timetable", or
    /// "menu" for the list; ±1 walks the documents with the paperwork up.
    var onDocument: ((String) -> Void)?
    var onCycleDocument: ((Int) -> Void)?
    var onPause: (() -> Void)?
    /// Change the rate of time, 1× or 3×.
    var onRate: (() -> Void)?
    /// The crew strip: out or away, walk the couplers, pull the pin.
    var onCrew: (() -> Void)?
    var onCrewAway: (() -> Void)?
    var onPick: ((Int) -> Void)?
    var onCut: (() -> Void)?
    var isCrewOpen: (() -> Bool)?
    /// True while the paperwork is up: the controls do nothing to the train.
    var isHeld: (() -> Bool)?
    var isPaperOpen: (() -> Bool)?

    func setReverser(_ r: Int) { reverser = r }
    /// The throttle shut and the brake off, as a new leg is made up.
    func shut() {
        lever = 0
        brakeLever = 0
    }

    init() {
        NotificationCenter.default.addObserver(forName: .GCControllerDidConnect, object: nil, queue: .main) { [weak self] note in
            if let c = note.object as? GCController { self?.attach(c) }
        }
        GCController.controllers().forEach(attach)
        GCController.startWirelessControllerDiscovery {}
        if let kb = GCKeyboard.coalesced { attachKeyboard(kb) }
        NotificationCenter.default.addObserver(forName: .GCKeyboardDidConnect, object: nil, queue: .main) { [weak self] note in
            if let kb = note.object as? GCKeyboard { self?.attachKeyboard(kb) }
        }
    }

    private func pressed(_ action: @escaping () -> Void) -> GCControllerButtonValueChangedHandler {
        { [weak self] _, _, down in
            self?.padPressed = Date()
            if down { DispatchQueue.main.async(execute: action) }
        }
    }

    /// A button with two jobs, as on the website: a tap does the first as it is
    /// let go, a hold does the second once it has been held half a second.
    private var holdWork: [String: DispatchWorkItem] = [:]
    private func tapOrHold(_ key: String, tap: @escaping () -> Void, hold: (() -> Void)?) -> GCControllerButtonValueChangedHandler {
        { [weak self] _, _, down in
            guard let self else { return }
            self.padPressed = Date()
            DispatchQueue.main.async {
                if down {
                    self.holdWork[key]?.cancel()
                    let work = DispatchWorkItem { [weak self] in
                        self?.holdWork[key] = nil
                        hold?()
                    }
                    self.holdWork[key] = work
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.5, execute: work)
                } else if let work = self.holdWork.removeValue(forKey: key) {
                    work.cancel()
                    tap()
                }
            }
        }
    }

    /// When a gamepad control last moved.
    private(set) var padPressed = Date.distantPast
    var gamepadEcho: Bool { Date().timeIntervalSince(padPressed) < 0.6 }
    private var menuButtonAt = Date.distantPast

    /// Is this remote press really the gamepad's own stick or button, passed on
    /// by tvOS? A press of the Siri Remote finds no pad control down with it.
    func isEcho(_ type: UIPress.PressType) -> Bool {
        let recent = Date().timeIntervalSince(padPressed) < 0.3
        for c in GCController.controllers() {
            guard let g = c.extendedGamepad else { continue }
            switch type {
            case .upArrow, .downArrow, .leftArrow, .rightArrow:
                let d = g.dpad, s = g.leftThumbstick
                if d.xAxis.value != 0 || d.yAxis.value != 0 || abs(s.xAxis.value) > 0.3 || abs(s.yAxis.value) > 0.3 || recent { return true }
            case .select:
                if g.buttonA.isPressed || recent { return true }
            case .menu:
                if g.buttonB.isPressed || g.buttonMenu.isPressed || recent { return true }
            case .playPause:
                if g.buttonX.isPressed || g.buttonY.isPressed || recent { return true }
            default:
                if recent { return true }
            }
        }
        return false
    }

    /// The pad's own Menu button, whose echo must not close the paperwork or
    /// leave the app: its tap and hold are read here instead.
    var menuButtonEcho: Bool {
        if Date().timeIntervalSince(menuButtonAt) < 0.6 { return true }
        return GCController.controllers().contains { $0.extendedGamepad?.buttonMenu.isPressed == true }
    }

    // A gamepad's buttons also reach UIKit as remote presses, so one press can
    // arrive twice: the second within a moment is the same press.
    private var lastAction: [String: Date] = [:]
    private func once(_ key: String, _ action: () -> Void) {
        let now = Date()
        if let t = lastAction[key], now.timeIntervalSince(t) < 0.25 { return }
        lastAction[key] = now
        action()
    }

    private var paper: Bool { isPaperOpen?() == true }
    private var held: Bool { isHeld?() == true }

    func cutPin() { if !held { once("cut") { onCut?() } } }

    func throwSwitch() { if !held { once("throw") { onThrow?() } } }
    func whistle() { once("whistle") { onWhistle?() } }

    func flipReverser() {
        if held { return }
        once("reverser") {
            reverser = -reverser
            onReverser?(reverser)
        }
    }

    private func padReverser(_ r: Int) {
        if held || reverser == r { return }
        reverser = r
        onReverser?(r)
    }

    /// A click on the edge of the Siri Remote's clickpad (or an arrow key) moves
    /// the throttle lever a notch; a click down with the throttle shut is the brake.
    private(set) var brakeLever: Float = 0
    func notch(_ d: Float) {
        if held { return }
        if d > 0 && brakeLever > 0 { brakeLever = max(0, brakeLever - 0.25); return }
        if d < 0 && lever <= 0 { brakeLever = min(1, brakeLever + 0.25); return }
        lever = min(1, max(0, lever + d * 0.1))
    }

    private func attach(_ c: GCController) {
        guard let g = c.extendedGamepad else { return }
        g.buttonA.pressedChangedHandler = pressed { [weak self] in
            guard let self else { return }
            // A carries on from the Paused card, as a click of the remote does.
            if self.held { if !self.paper { self.onPause?() }; return }
            self.onCamera?(1)
        }
        g.buttonY.pressedChangedHandler = pressed { [weak self] in
            guard let self, !self.held else { return }
            self.onCamera?(-1)
        }
        g.buttonB.pressedChangedHandler = pressed { [weak self] in
            guard let self, !self.held, self.isCrewOpen?() == true else { return }
            self.onCrewAway?()
        }
        g.buttonX.pressedChangedHandler = pressed { [weak self] in self?.cutPin() }
        g.rightShoulder.pressedChangedHandler = pressed { [weak self] in
            guard let self else { return }
            if self.paper { self.onCycleDocument?(1) } else { self.whistle() }
        }
        g.leftShoulder.pressedChangedHandler = pressed { [weak self] in
            guard let self, self.paper else { return }
            self.onCycleDocument?(-1)
        }
        g.leftTrigger.pressedChangedHandler = pressed { [weak self] in self?.padPick(-1) }
        g.rightTrigger.pressedChangedHandler = pressed { [weak self] in self?.padPick(1) }
        // The D-pad: the reverser and the points ahead. With the paperwork up
        // its echoes as remote presses work the paperwork instead.
        g.dpad.up.pressedChangedHandler = pressed { [weak self] in self?.padReverser(1) }
        g.dpad.down.pressedChangedHandler = pressed { [weak self] in self?.padReverser(-1) }
        g.dpad.left.pressedChangedHandler = pressed { [weak self] in self?.padLine("left") }
        g.dpad.right.pressedChangedHandler = pressed { [weak self] in self?.padLine("right") }
        g.buttonOptions?.pressedChangedHandler = tapOrHold("view",
            tap: { [weak self] in self?.onDocument?("orders") },
            hold: { [weak self] in self?.onDocument?("menu") })
        let menu = tapOrHold("menu",
            tap: { [weak self] in self?.onDocument?("waybills") },
            hold: { [weak self] in self?.onPause?() })
        g.buttonMenu.pressedChangedHandler = { [weak self] b, v, down in
            self?.menuButtonAt = Date()
            menu(b, v, down)
        }
        g.leftThumbstickButton?.pressedChangedHandler = pressed { [weak self] in self?.onDocument?("timetable") }
        g.rightThumbstickButton?.pressedChangedHandler = pressed { [weak self] in
            guard let self, !self.paper else { return }
            self.onRate?()
        }
        // Sticks moving count as the pad in use, so their echoes are known.
        g.leftThumbstick.valueChangedHandler = { [weak self] _, x, y in
            if abs(x) > 0.3 || abs(y) > 0.3 { self?.padPressed = Date() }
        }
        // Any control the standard layout leaves out (the GameSir's M button) is
        // named in the console, so it can be given a job.
        c.physicalInputProfile.valueDidChangeHandler = { profile, element in
            guard let b = element as? GCControllerButtonInput, b.isPressed else { return }
            let known = Set([g.buttonA, g.buttonB, g.buttonX, g.buttonY, g.leftShoulder, g.rightShoulder,
                             g.leftTrigger, g.rightTrigger, g.buttonMenu, g.dpad.up, g.dpad.down, g.dpad.left, g.dpad.right]
                            .map { ObjectIdentifier($0) })
            if !known.contains(ObjectIdentifier(b)) {
                print("PAD button: \(b.localizedName ?? "?") aliases \(b.aliases.sorted())")
            }
        }
        print("PAD connected: \(c.vendorName ?? "?") \(c.productCategory) buttons \(c.physicalInputProfile.buttons.keys.sorted())")
    }

    private func padPick(_ d: Int) {
        if held { return }
        if isCrewOpen?() != true { onCrew?() }
        onPick?(d)
    }

    private func padLine(_ hand: String) {
        if held { return }
        once("line") { onLine?(hand) }
    }

    private func attachKeyboard(_ kb: GCKeyboard) {
        guard let k = kb.keyboardInput else { return }
        k.button(forKeyCode: .keyF)?.pressedChangedHandler = pressed { [weak self] in self?.throwSwitch() }
        k.button(forKeyCode: .keyR)?.pressedChangedHandler = pressed { [weak self] in self?.flipReverser() }
        k.button(forKeyCode: .keyC)?.pressedChangedHandler = pressed { [weak self] in self?.onCamera?(1) }
        k.button(forKeyCode: .keyQ)?.pressedChangedHandler = pressed { [weak self] in self?.whistle() }
        k.button(forKeyCode: .tab)?.pressedChangedHandler = pressed { [weak self] in self?.onDocuments?() }
        k.button(forKeyCode: .keyU)?.pressedChangedHandler = pressed { [weak self] in self?.onCrew?() }
        k.button(forKeyCode: .openBracket)?.pressedChangedHandler = pressed { [weak self] in self?.onPick?(-1) }
        k.button(forKeyCode: .closeBracket)?.pressedChangedHandler = pressed { [weak self] in self?.onPick?(1) }
        k.button(forKeyCode: .keyM)?.pressedChangedHandler = pressed { [weak self] in self?.cutPin() }
        k.button(forKeyCode: .keyT)?.pressedChangedHandler = pressed { [weak self] in self?.onRate?() }
    }

    /// True while LB is held: the right stick swings the view instead of the brake.
    private var swinging: Bool {
        GCController.controllers().contains { $0.extendedGamepad?.leftShoulder.isPressed == true } && !paper
    }

    /// The camera swing: the right stick with LB held (or J/L and I/K on a
    /// keyboard) swings the view round the train and draws it in or out. x round, y in.
    func look() -> SIMD2<Float> {
        var x: Float = 0
        var y: Float = 0
        if swinging {
            for c in GCController.controllers() {
                if let g = c.extendedGamepad {
                    let sx = g.rightThumbstick.xAxis.value
                    let sy = g.rightThumbstick.yAxis.value
                    if abs(sx) > 0.15 { x += sx }
                    if abs(sy) > 0.15 { y += sy }
                }
            }
        }
        if let k = GCKeyboard.coalesced?.keyboardInput {
            if k.button(forKeyCode: .keyL)?.isPressed == true { x += 1 }
            if k.button(forKeyCode: .keyJ)?.isPressed == true { x -= 1 }
            if k.button(forKeyCode: .keyI)?.isPressed == true { y += 1 }
            if k.button(forKeyCode: .keyK)?.isPressed == true { y -= 1 }
        }
        return SIMD2(max(-1, min(1, x)), max(-1, min(1, y)))
    }

    /// Sticks are levers, as on the website: past the dead zone a push winds the
    /// lever on at up to 55% a second, and it stays where it is left.
    private static let deadzone: Float = 0.25
    private static let rate: Float = 0.55
    private func ramp(_ axis: Float) -> Float {
        guard abs(axis) >= Input.deadzone else { return 0 }
        return (axis > 0 ? 1 : -1) * (abs(axis) - Input.deadzone) / (1 - Input.deadzone) * Input.rate
    }

    /// Read the analog controls once a frame: the throttle and brake to run with, 0...1.
    func poll(dt: Float) -> (throttle: Float, brake: Float) {
        var throttleMove: Float = 0
        var brakeMove: Float = 0
        var spaceBrake = false
        for c in GCController.controllers() {
            if let g = c.extendedGamepad {
                // With the paperwork up the left stick scrolls it, not the throttle.
                if !held { throttleMove += ramp(g.leftThumbstick.yAxis.value) }
                // The brake is always to hand, paper or no paper.
                if !swinging { brakeMove += ramp(g.rightThumbstick.yAxis.value) }
            }
            // The Siri Remote's clickpad is read as clicks (pressesBegan), not
            // polled: its touch value lingers after a click and would creep the lever.
        }
        if let k = GCKeyboard.coalesced?.keyboardInput {
            if k.button(forKeyCode: .keyW)?.isPressed == true { throttleMove += 0.5 }
            if k.button(forKeyCode: .keyS)?.isPressed == true { throttleMove -= 0.5 }
            if k.button(forKeyCode: .spacebar)?.isPressed == true { spaceBrake = true }
        }
        lever = min(1, max(0, lever + throttleMove * dt))
        brakeLever = min(1, max(0, brakeLever + brakeMove * dt))
        return (lever, spaceBrake ? 1 : brakeLever)
    }
}
