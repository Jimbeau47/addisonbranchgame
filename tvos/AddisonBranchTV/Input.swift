import GameController

// The crew's hands on the controls, from a gamepad or the Siri Remote.
//
// Gamepad: right trigger opens the throttle, left trigger applies the brake,
// D-pad / left stick up and down notch the throttle lever, A throws the next
// switch ahead, B flips the reverser, X blows the whistle, Y rings the bell, the
// shoulder buttons change the view.
// Siri Remote: click up/down notches the throttle lever (down past closed is the
// brake), left/right changes the view, a click of the centre blows the whistle
// and holding it throws the switch ahead, a press of Play/Pause flips the
// reverser and holding it rings the bell.
final class Input {
    private(set) var lever: Float = 0      // throttle lever, 0...1
    private(set) var reverser = 1          // 1 forward, -1 reverse
    var onThrow: (() -> Void)?
    var onCamera: ((Int) -> Void)?
    var onReverser: ((Int) -> Void)?
    var onWhistle: (() -> Void)?
    var onBell: (() -> Void)?
    var onDocuments: (() -> Void)?
    /// Change the rate of time, 1× or 3×.
    var onRate: (() -> Void)?
    /// The crew strip: out or away, walk the couplers, pull the pin.
    var onCrew: (() -> Void)?
    var onPick: ((Int) -> Void)?
    var onCut: (() -> Void)?
    var isCrewOpen: (() -> Bool)?
    /// True while the paperwork is up: the controls do nothing to the train.
    var isHeld: (() -> Bool)?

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

    /// When a gamepad button last moved. A gamepad's buttons also reach UIKit as
    /// remote presses; those echoes are not the Siri Remote and are let go.
    private(set) var padPressed = Date.distantPast
    var gamepadEcho: Bool { Date().timeIntervalSince(padPressed) < 0.6 }

    // A gamepad's buttons also reach UIKit as remote presses, so one press can
    // arrive twice: the second within a moment is the same press.
    private var lastAction: [String: Date] = [:]
    private func once(_ key: String, _ action: () -> Void) {
        let now = Date()
        if let t = lastAction[key], now.timeIntervalSince(t) < 0.25 { return }
        lastAction[key] = now
        action()
    }

    private func shoulder(_ d: Int) {
        if isCrewOpen?() == true { onPick?(d) } else { onCamera?(d) }
    }

    func cutPin() { if isHeld?() != true { once("cut") { onCut?() } } }

    func throwSwitch() { if isHeld?() != true { once("throw") { onThrow?() } } }
    func whistle() { once("whistle") { onWhistle?() } }
    func bell() { once("bell") { onBell?() } }

    func flipReverser() {
        if isHeld?() == true { return }
        once("reverser") {
            reverser = -reverser
            onReverser?(reverser)
        }
    }

    /// A click on the edge of the Siri Remote's clickpad (or an arrow key) moves
    /// the throttle lever a notch; a click down with the throttle shut is the brake.
    private(set) var brakeLever: Float = 0
    func notch(_ d: Float) {
        if isHeld?() == true { return }
        if d > 0 && brakeLever > 0 { brakeLever = max(0, brakeLever - 0.25); return }
        if d < 0 && lever <= 0 { brakeLever = min(1, brakeLever + 0.25); return }
        lever = min(1, max(0, lever + d * 0.1))
    }

    private func attach(_ c: GCController) {
        if let g = c.extendedGamepad {
            g.buttonA.pressedChangedHandler = pressed { [weak self] in self?.throwSwitch() }
            g.buttonB.pressedChangedHandler = pressed { [weak self] in self?.flipReverser() }
            // The shoulders change the view, or walk the couplers with the crew strip out.
            g.leftShoulder.pressedChangedHandler = pressed { [weak self] in self?.shoulder(-1) }
            g.rightShoulder.pressedChangedHandler = pressed { [weak self] in self?.shoulder(1) }
            g.leftThumbstickButton?.pressedChangedHandler = pressed { [weak self] in self?.onCrew?() }
            g.rightThumbstickButton?.pressedChangedHandler = pressed { [weak self] in self?.cutPin() }
            g.buttonX.pressedChangedHandler = pressed { [weak self] in self?.whistle() }
            g.buttonY.pressedChangedHandler = pressed { [weak self] in self?.bell() }
            g.buttonOptions?.pressedChangedHandler = pressed { [weak self] in self?.onDocuments?() }
        }
        // The Siri Remote's buttons are read as UIKit presses, where a click can be
        // told from a hold.
    }

    private func attachKeyboard(_ kb: GCKeyboard) {
        guard let k = kb.keyboardInput else { return }
        k.button(forKeyCode: .keyF)?.pressedChangedHandler = pressed { [weak self] in self?.throwSwitch() }
        k.button(forKeyCode: .keyR)?.pressedChangedHandler = pressed { [weak self] in self?.flipReverser() }
        k.button(forKeyCode: .keyC)?.pressedChangedHandler = pressed { [weak self] in self?.onCamera?(1) }
        k.button(forKeyCode: .keyQ)?.pressedChangedHandler = pressed { [weak self] in self?.whistle() }
        k.button(forKeyCode: .keyE)?.pressedChangedHandler = pressed { [weak self] in self?.bell() }
        k.button(forKeyCode: .tab)?.pressedChangedHandler = pressed { [weak self] in self?.onDocuments?() }
        k.button(forKeyCode: .keyU)?.pressedChangedHandler = pressed { [weak self] in self?.onCrew?() }
        k.button(forKeyCode: .openBracket)?.pressedChangedHandler = pressed { [weak self] in self?.onPick?(-1) }
        k.button(forKeyCode: .closeBracket)?.pressedChangedHandler = pressed { [weak self] in self?.onPick?(1) }
        k.button(forKeyCode: .keyM)?.pressedChangedHandler = pressed { [weak self] in self?.cutPin() }
        k.button(forKeyCode: .keyT)?.pressedChangedHandler = pressed { [weak self] in self?.onRate?() }
    }

    /// The camera swing: the gamepad's right stick (or J/L and I/K on a keyboard)
    /// swings the view round the train and draws it in or out. x round, y in.
    func look() -> SIMD2<Float> {
        var x: Float = 0
        var y: Float = 0
        for c in GCController.controllers() {
            if let g = c.extendedGamepad {
                let sx = g.rightThumbstick.xAxis.value
                let sy = g.rightThumbstick.yAxis.value
                if abs(sx) > 0.15 { x += sx }
                if abs(sy) > 0.15 { y += sy }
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

    /// Read the analog controls once a frame: the throttle and brake to run with, 0...1.
    func poll(dt: Float) -> (throttle: Float, brake: Float) {
        var trigger: Float = 0
        var brake: Float = 0
        var move: Float = 0
        for c in GCController.controllers() {
            if let g = c.extendedGamepad {
                trigger = max(trigger, g.rightTrigger.value)
                brake = max(brake, g.leftTrigger.value)
                let y = g.leftThumbstick.yAxis.value
                if abs(y) > 0.2 { move += y }
            }
            // The Siri Remote's clickpad is read as clicks (pressesBegan), not
            // polled: its touch value lingers after a click and would creep the lever.
        }
        if let k = GCKeyboard.coalesced?.keyboardInput {
            if k.button(forKeyCode: .keyW)?.isPressed == true { move += 1 }
            if k.button(forKeyCode: .keyS)?.isPressed == true { move -= 1 }
            if k.button(forKeyCode: .spacebar)?.isPressed == true { brake = 1 }
        }
        lever = min(1, max(0, lever + move * dt * 0.5))
        return (max(lever, trigger), max(brake, brakeLever))
    }
}
