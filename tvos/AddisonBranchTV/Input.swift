import GameController

// The crew's hands on the controls, from a gamepad or the Siri Remote.
//
// Gamepad: right trigger opens the throttle, left trigger applies the brake,
// D-pad / left stick up and down notch the throttle lever, A throws the next
// switch ahead, B flips the reverser, the shoulder buttons change the view.
// Siri Remote: click up/down notches the throttle lever (down past closed is the
// brake), left/right changes the view, click centre throws the switch ahead,
// Play/Pause flips the reverser.
final class Input {
    private(set) var lever: Float = 0      // throttle lever, 0...1
    private(set) var reverser = 1          // 1 forward, -1 reverse
    var onThrow: (() -> Void)?
    var onCamera: ((Int) -> Void)?
    var onReverser: ((Int) -> Void)?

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
        { _, _, down in if down { DispatchQueue.main.async(execute: action) } }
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

    func throwSwitch() { once("throw") { onThrow?() } }

    func flipReverser() {
        once("reverser") {
            reverser = -reverser
            onReverser?(reverser)
        }
    }

    /// A click on the edge of the Siri Remote's clickpad (or an arrow key) moves
    /// the throttle lever a notch; a click down with the throttle shut is the brake.
    private(set) var brakeLever: Float = 0
    func notch(_ d: Float) {
        if d > 0 && brakeLever > 0 { brakeLever = max(0, brakeLever - 0.25); return }
        if d < 0 && lever <= 0 { brakeLever = min(1, brakeLever + 0.25); return }
        lever = min(1, max(0, lever + d * 0.1))
    }

    private func attach(_ c: GCController) {
        if let g = c.extendedGamepad {
            g.buttonA.pressedChangedHandler = pressed { [weak self] in self?.throwSwitch() }
            g.buttonB.pressedChangedHandler = pressed { [weak self] in self?.flipReverser() }
            g.leftShoulder.pressedChangedHandler = pressed { [weak self] in self?.onCamera?(-1) }
            g.rightShoulder.pressedChangedHandler = pressed { [weak self] in self?.onCamera?(1) }
            g.buttonY.pressedChangedHandler = pressed { [weak self] in self?.onCamera?(1) }
        } else if let m = c.microGamepad {
            m.reportsAbsoluteDpadValues = false
            m.allowsRotation = true
            m.buttonA.pressedChangedHandler = pressed { [weak self] in self?.throwSwitch() }
            m.buttonX.pressedChangedHandler = pressed { [weak self] in self?.flipReverser() }
        }
    }

    private func attachKeyboard(_ kb: GCKeyboard) {
        guard let k = kb.keyboardInput else { return }
        k.button(forKeyCode: .keyF)?.pressedChangedHandler = pressed { [weak self] in self?.throwSwitch() }
        k.button(forKeyCode: .keyR)?.pressedChangedHandler = pressed { [weak self] in self?.flipReverser() }
        k.button(forKeyCode: .keyC)?.pressedChangedHandler = pressed { [weak self] in self?.onCamera?(1) }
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
