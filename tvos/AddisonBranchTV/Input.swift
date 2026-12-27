import GameController

// The crew's hands on the controls, from a gamepad or the Siri Remote.
//
// Gamepad: the same layout as the website (src/hooks/useGamepad.js), with the
// TV's 3D cameras in place of the website's other views:
//   left stick           throttle up / down, 10% a flick (held: a notch every 0.4 s)
//   right stick          brake up / down, the same (hold LB: swing the view round, in or out)
//   D-pad up / down      reverser forward / reverse
//   D-pad left / right   line the next switch left / right
//   LT / RT              pick the next coupler left / right
//   RB                   whistle (the bell rings by itself in yard limits)
//   Screenshot button    pull the pin at the picked coupler
//   A rear of the train · B engineer, again looking back · X fireman, again
//   looking back · Y the other views in turn
//   LB tapped            the job list away / back
//   View the documents (the list comes up; choose one) · Menu pause
//   LS press crew strip out / away · RS press 1×/3× time
// With the paperwork up the pad reads it: D-pad up / down pick, A open,
// D-pad left / right turn the waybills, either stick scroll, LB / RB the previous
// or next document, B or View back a page (View on the list itself closes it).
// The sticks never work the throttle or brake while the paperwork is up.
// The same list is the Controls document in the paperwork.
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
    /// A view button on the pad: "rear", "engineer", "fireman" or "other".
    var onView: ((String) -> Void)?
    /// The station's job list, put away or brought back.
    var onJobs: (() -> Void)?
    var onReverser: ((Int) -> Void)?
    var onWhistle: (() -> Void)?
    var onDocuments: (() -> Void)?
    /// A document by name from the pad: "orders", "waybills", "timetable", or
    /// "menu" for the list; ±1 walks the documents with the paperwork up.
    var onDocument: ((String) -> Void)?
    var onCycleDocument: ((Int) -> Void)?
    /// The right stick with the paperwork up: scroll it this many points.
    var onScroll: ((Float) -> Void)?
    var onPause: (() -> Void)?
    /// Change the rate of time, 1× or 3×.
    var onRate: (() -> Void)?
    /// The crew strip: out or away, walk the couplers, pull the pin.
    var onCrew: (() -> Void)?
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
        // Coming back to the game after time away, the controllers are taken up
        // afresh, so none is left with its buttons unheard.
        NotificationCenter.default.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in
            GCController.controllers().forEach { self?.attach($0) }
        }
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

    /// When the Siri Remote itself was last touched or pressed, and when one of
    /// its buttons last went down.
    private var remoteAt = Date.distantPast
    private var remotePressedAt = Date.distantPast
    /// When a gamepad was last among the controllers.
    private var padSeen = Date.distantPast

    /// Is any button, trigger or stick of the pad being worked now?
    private static func inUse(_ g: GCExtendedGamepad) -> Bool {
        let buttons: [GCControllerButtonInput?] = [
            g.buttonA, g.buttonB, g.buttonX, g.buttonY, g.leftShoulder, g.rightShoulder, g.leftTrigger, g.rightTrigger,
            g.dpad.up, g.dpad.down, g.dpad.left, g.dpad.right, g.buttonMenu, g.buttonOptions,
            g.leftThumbstickButton, g.rightThumbstickButton,
        ]
        if buttons.contains(where: { $0?.isPressed == true }) { return true }
        return [g.leftThumbstick, g.rightThumbstick].contains { abs($0.xAxis.value) > 0.3 || abs($0.yAxis.value) > 0.3 }
    }

    /// Is this remote press really the gamepad's own stick or button, passed on
    /// by tvOS? With a gamepad connected, a press counts as the Siri Remote's
    /// only if the remote itself was touched a moment before; anything else is
    /// the pad's echo, whichever stick or button made it.
    ///
    /// This holds even when the remote is not to be seen. After a long while
    /// away (watching other programmes) the remote has gone to sleep and drops
    /// out of the controller list, and the pad is the only thing in the crew's
    /// hands. The game used to fall back then on guessing from the pad's sticks,
    /// and every echo it missed (the brake stick, a quick flick, a stick that
    /// had just come back to centre) was taken as the remote: a whistle, a new
    /// view, a switch thrown, the throttle notched. Now nothing from the pad
    /// gets through as the remote; the remote counts again once it is touched.
    func isEcho(_ type: UIPress.PressType) -> Bool {
        let pads = GCController.controllers().compactMap(\.extendedGamepad)
        // A pad that has just dropped out (asleep through a pause) may still be
        // passing presses on while it comes back.
        if !pads.isEmpty { padSeen = Date() }
        if pads.isEmpty && Date().timeIntervalSince(padSeen) > 30 { return false }
        // A pad control in use at this moment made the press, whatever the remote
        // says: the remote's clickpad, resting against a hand or a cushion, keeps
        // reporting touches, and a button of its own can be left reading as held
        // after a pause. Either one used to let every press of the pad through as
        // the remote's, and a trigger turned the view.
        if pads.contains(where: Input.inUse) || (gamepadEcho && remotePressedAt < padPressed) { return true }
        if Date().timeIntervalSince(remoteAt) <= 1.0 { return false }
        // Menu and Play/Pause need no touch first: a remote button held down now is real.
        let remoteDown = GCController.controllers().contains { c in
            guard c.extendedGamepad == nil, let m = c.microGamepad else { return false }
            return m.buttonA.isPressed || m.buttonX.isPressed || m.buttonMenu.isPressed
        }
        return !remoteDown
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
        if d > 0 && brakeLever > 0 { brakeLever = Input.notched(brakeLever, -1); return }
        if d < 0 && lever <= 0 { brakeLever = Input.notched(brakeLever, 1); return }
        lever = Input.notched(lever, d > 0 ? 1 : -1)
    }

    private func attach(_ c: GCController) {
        // The Siri Remote: its touches are noted, so its presses can be told from
        // a gamepad's echoes.
        if c.extendedGamepad == nil, let m = c.microGamepad {
            m.valueChangedHandler = { [weak self] _, _ in self?.remoteAt = Date() }
            c.physicalInputProfile.valueDidChangeHandler = { [weak self] _, element in
                self?.remoteAt = Date()
                if let b = element as? GCControllerButtonInput, b.isPressed { self?.remotePressedAt = Date() }
            }
            return
        }
        guard let g = c.extendedGamepad else { return }
        g.buttonA.pressedChangedHandler = pressed { [weak self] in
            guard let self else { return }
            // A carries on from the Paused card, as a click of the remote does.
            if self.held { if !self.paper { self.onPause?() }; return }
            self.onView?("rear")
        }
        func view(_ name: String) -> () -> Void {
            { [weak self] in
                guard let self, !self.held else { return }
                self.onView?(name)
            }
        }
        g.buttonB.pressedChangedHandler = pressed(view("engineer"))
        g.buttonY.pressedChangedHandler = pressed(view("other"))
        // The pin is pulled by the screenshot button (see below). Until this pad
        // has shown that its screenshot button reaches the game, holding X pulls
        // the pin too, so the crew is never left without a way to uncouple.
        g.buttonX.pressedChangedHandler = tapOrHold("X", tap: view("fireman")) { [weak self] in
            if !Input.shotHeard { self?.cutPin() }
        }
        g.rightShoulder.pressedChangedHandler = pressed { [weak self] in
            guard let self else { return }
            if self.paper { self.onCycleDocument?(1) } else { self.whistle() }
        }
        // LB held swings the view with the right stick; tapped, it puts the job
        // list away or brings it back.
        g.leftShoulder.pressedChangedHandler = { [weak self] _, _, down in
            guard let self else { return }
            self.padPressed = Date()
            DispatchQueue.main.async {
                if down {
                    self.lbDown = self.paper ? nil : Date()
                    self.lbSwung = false
                    if self.paper { self.onCycleDocument?(-1) }
                } else if let at = self.lbDown {
                    self.lbDown = nil
                    if !self.lbSwung, !self.held, Date().timeIntervalSince(at) < 0.4 { self.onJobs?() }
                }
            }
        }
        g.leftTrigger.pressedChangedHandler = pressed { [weak self] in self?.padPick(-1) }
        g.rightTrigger.pressedChangedHandler = pressed { [weak self] in self?.padPick(1) }
        // The D-pad: the reverser and the points ahead. With the paperwork up
        // its echoes as remote presses work the paperwork instead.
        g.dpad.up.pressedChangedHandler = pressed { [weak self] in self?.padReverser(1) }
        g.dpad.down.pressedChangedHandler = pressed { [weak self] in self?.padReverser(-1) }
        g.dpad.left.pressedChangedHandler = pressed { [weak self] in self?.padLine("left") }
        g.dpad.right.pressedChangedHandler = pressed { [weak self] in self?.padLine("right") }
        // One button for all the documents: the list comes up and the crew
        // chooses; View again puts them away.
        g.buttonOptions?.pressedChangedHandler = pressed { [weak self] in self?.onDocuments?() }
        let menu = pressed { [weak self] in self?.onPause?() }
        g.buttonMenu.pressedChangedHandler = { [weak self] b, v, down in
            self?.menuButtonAt = Date()
            menu(b, v, down)
        }
        g.leftThumbstickButton?.pressedChangedHandler = pressed { [weak self] in
            guard let self, !self.held else { return }
            self.onCrew?()
        }
        g.rightThumbstickButton?.pressedChangedHandler = pressed { [weak self] in
            guard let self, !self.paper else { return }
            self.onRate?()
        }
        // Sticks moving count as the pad in use, so their echoes are known.
        g.leftThumbstick.valueChangedHandler = { [weak self] _, x, y in
            if abs(x) > 0.3 || abs(y) > 0.3 { self?.padPressed = Date() }
        }
        g.rightThumbstick.valueChangedHandler = { [weak self] _, x, y in
            if abs(x) > 0.3 || abs(y) > 0.3 { self?.padPressed = Date() }
        }
        // Any button the standard layout leaves out is the screenshot button: it
        // pulls the pin. The Apple TV is asked to leave it to the game. (The
        // GameSir's M button sends nothing at all.)
        let known = Set([g.buttonA, g.buttonB, g.buttonX, g.buttonY, g.leftShoulder, g.rightShoulder,
                         g.leftTrigger, g.rightTrigger, g.buttonMenu, g.buttonOptions, g.buttonHome,
                         g.leftThumbstickButton, g.rightThumbstickButton,
                         g.dpad.up, g.dpad.down, g.dpad.left, g.dpad.right]
                        .compactMap { $0 }.map { ObjectIdentifier($0) })
        let extras = c.physicalInputProfile.allButtons.filter { b in
            !known.contains(ObjectIdentifier(b))
                && !c.physicalInputProfile.allDpads.contains { d in d.up === b || d.down === b || d.left === b || d.right === b }
        }
        for b in extras {
            b.preferredSystemGestureState = .disabled
            print("PAD extra button: \(b.localizedName ?? "?") aliases \(b.aliases.sorted())")
            b.pressedChangedHandler = pressed { [weak self] in
                Input.shotHeard = true
                self?.cutPin()
            }
        }
        print("PAD connected: \(c.vendorName ?? "?") \(c.productCategory) buttons \(c.physicalInputProfile.buttons.keys.sorted())")
    }

    /// Has the pad's screenshot button ever reached the game on this Apple TV?
    private static var shotHeard: Bool {
        get { UserDefaults.standard.bool(forKey: "padShotHeard") }
        set { if newValue != shotHeard { UserDefaults.standard.set(newValue, forKey: "padShotHeard") } }
    }

    /// When LB went down, and whether the view was swung while it was held.
    private var lbDown: Date?
    private var lbSwung = false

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
        k.button(forKeyCode: .keyH)?.pressedChangedHandler = pressed { [weak self] in self?.onJobs?() }
        k.button(forKeyCode: .one)?.pressedChangedHandler = pressed { [weak self] in self?.onView?("rear") }
        k.button(forKeyCode: .two)?.pressedChangedHandler = pressed { [weak self] in self?.onView?("engineer") }
        k.button(forKeyCode: .three)?.pressedChangedHandler = pressed { [weak self] in self?.onView?("fireman") }
        k.button(forKeyCode: .four)?.pressedChangedHandler = pressed { [weak self] in self?.onView?("other") }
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
                    if x != 0 || y != 0 { lbSwung = true }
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

    /// The sticks work the levers in notches: each flick moves the lever 10%,
    /// and holding the stick over steps on a notch every 0.4 s.
    private struct Notcher {
        var held = 0          // -1, 0 or 1: the way the stick is pushed
        var wait: Float = 0   // seconds to the next notch while it is held
        mutating func step(_ axis: Float, dt: Float) -> Int {
            let way = axis > 0.5 ? 1 : axis < -0.5 ? -1 : 0
            if abs(axis) < 0.3 { held = 0; return 0 }
            if way == 0 { return 0 }
            if way != held { held = way; wait = 0.5; return way }
            wait -= dt
            if wait <= 0 { wait = 0.4; return way }
            return 0
        }
    }
    private var throttleNotch = Notcher()
    private var brakeNotch = Notcher()
    private static func notched(_ v: Float, _ d: Int) -> Float {
        min(1, max(0, ((v * 10).rounded() + Float(d)) / 10))
    }

    /// A test run can open the throttle: AB_THROTTLE=0.5
    func setLever(_ v: Float) { lever = min(1, max(0, v)) }

    /// Read the analog controls once a frame: the throttle and brake to run with, 0...1.
    func poll(dt: Float) -> (throttle: Float, brake: Float) {
        var throttleAxis: Float = 0
        var brakeAxis: Float = 0
        var keyMove: Float = 0
        var spaceBrake = false
        for c in GCController.controllers() {
            if let g = c.extendedGamepad {
                // With the paperwork up the sticks only scroll it: the left one
                // through tvOS's own arrow presses, the right one here. Neither
                // touches the throttle or the brake.
                if !held { throttleAxis = g.leftThumbstick.yAxis.value }
                if !held && !swinging { brakeAxis = g.rightThumbstick.yAxis.value }
                if paper {
                    let y = g.rightThumbstick.yAxis.value
                    if abs(y) > 0.2 { onScroll?(-y * 900 * dt) }
                }
            }
            // The Siri Remote's clickpad is read as clicks (pressesBegan), not
            // polled: its touch value lingers after a click and would creep the lever.
        }
        let t = throttleNotch.step(throttleAxis, dt: dt)
        if t != 0 { lever = Input.notched(lever, t) }
        let b = brakeNotch.step(brakeAxis, dt: dt)
        if b != 0 { brakeLever = Input.notched(brakeLever, b) }
        if let k = GCKeyboard.coalesced?.keyboardInput {
            if k.button(forKeyCode: .keyW)?.isPressed == true { keyMove += 0.5 }
            if k.button(forKeyCode: .keyS)?.isPressed == true { keyMove -= 0.5 }
            if k.button(forKeyCode: .spacebar)?.isPressed == true { spaceBrake = true }
        }
        lever = min(1, max(0, lever + keyMove * dt))
        return (lever, spaceBrake ? 1 : brakeLever)
    }
}
