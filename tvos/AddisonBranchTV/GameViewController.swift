import SceneKit
import UIKit

// The whole test: the branch in SceneKit, the web game's physics stepping the
// engine along it, and the gamepad or Siri Remote on the controls.
final class GameViewController: UIViewController, SCNSceneRendererDelegate {
    private let core = Core()
    private let input = Input()
    private lazy var sound = Sound(urls: core.sounds())
    private var whistleRate: Float = 1
    private var holds: [UIPress.PressType: DispatchWorkItem] = [:]
    private let scene = SCNScene()
    /// The engine piece: the cameras ride on it.
    private var loco = SCNNode()
    private var units: [UnitModel] = []
    private var pieces: [(model: UnitModel, piece: UnitModel.Piece, unit: Int)] = []
    private var line: LineScene?
    private var hills = SCNNode()
    private var sun: SCNNode?
    private let overhead = SCNNode()
    private var cameras: [(name: String, node: SCNNode)] = []
    private var cameraIndex = 0
    private var last: TimeInterval = 0
    private var pendingThrow = false
    private var message = ""
    private var messageUntil = Date.distantPast

    private let hud = UILabel()
    private let note = UILabel()
    private let help = UILabel()
    private let badge = UILabel()
    private let bursts = UIStackView()
    private var scnView: SCNView { view as! SCNView }

    override func loadView() { view = SCNView() }

    override func viewDidLoad() {
        super.viewDidLoad()
        buildScene()
        buildCameras()
        buildHud()

        scnView.scene = scene
        scnView.delegate = self
        scnView.isPlaying = true
        scnView.antialiasingMode = .multisampling4X
        scnView.backgroundColor = Palette.sky
        scnView.pointOfView = cameras[0].node

        input.onThrow = { [weak self] in self?.pendingThrow = true }
        input.onCamera = { [weak self] d in self?.switchCamera(by: d) }
        input.onReverser = { [weak self] r in self?.flash(r > 0 ? "Reverser forward" : "Reverser in reverse") }
        input.onWhistle = { [weak self] in
            guard let self else { return }
            self.core.blowWhistle()
            self.sound.whistle(rate: self.whistleRate)
        }
        input.onBell = { [weak self] in self?.sound.ring("bell") }
        _ = sound
    }

    /// The Siri Remote's centre and Play/Pause tell a click from a hold: a click
    /// of the centre blows the whistle and holding it throws the switch ahead; a
    /// press of Play/Pause flips the reverser and holding it rings the bell.
    private func startHold(_ type: UIPress.PressType, hold: @escaping () -> Void) {
        let work = DispatchWorkItem { [weak self] in
            self?.holds[type] = nil
            hold()
        }
        holds[type]?.cancel()
        holds[type] = work
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5, execute: work)
    }

    private func endHold(_ type: UIPress.PressType, click: () -> Void) {
        guard let work = holds.removeValue(forKey: type) else { return }
        work.cancel()
        click()
    }

    override func pressesEnded(_ presses: Set<UIPress>, with event: UIPressesEvent?) {
        var handled = false
        for press in presses {
            switch press.type {
            case .select: endHold(.select) { input.whistle() }; handled = true
            case .playPause: endHold(.playPause) { input.flipReverser() }; handled = true
            default: break
            }
        }
        if !handled { super.pressesEnded(presses, with: event) }
    }

    override func pressesCancelled(_ presses: Set<UIPress>, with event: UIPressesEvent?) {
        presses.forEach { holds.removeValue(forKey: $0.type)?.cancel() }
        super.pressesCancelled(presses, with: event)
    }

    // Siri Remote clicks and arrow keys. Menu is left alone, so it still leaves the app.
    override func pressesBegan(_ presses: Set<UIPress>, with event: UIPressesEvent?) {
        var handled = false
        for press in presses {
            switch press.type {
            case .upArrow: input.notch(1); handled = true
            case .downArrow: input.notch(-1); handled = true
            case .leftArrow: switchCamera(by: -1); handled = true
            case .rightArrow: switchCamera(by: 1); handled = true
            case .select:
                if !input.gamepadEcho { startHold(.select) { [weak self] in self?.input.throwSwitch() } }
                handled = true
            case .playPause:
                if !input.gamepadEcho { startHold(.playPause) { [weak self] in self?.input.bell() } }
                handled = true
            default: break
            }
        }
        if !handled { super.pressesBegan(presses, with: event) }
    }

    private func buildScene() {
        let started = Date()
        defer { NSLog("Scene built in %.2f s", Date().timeIntervalSince(started)) }
        scene.background.contents = Toon.srgb(Toon.skyHex)

        // The browser game's own line: ground, track, timber, fields, the yard,
        // the switch stands, crossings and farms. The fog is in the toon shader,
        // as three.js does it, so the distant hills can stand clear of it.
        if let line = LineScene() {
            self.line = line
            scene.rootNode.addChildNode(line.root)
            line.show(core.turnouts())
        } else {
            placeholderWorld()
        }
        // Painterly: sun and sky light, the graded sky, and the hazy ridges.
        if line?.painterly == true {
            sun = Paint.light(scene)
            hills = Paint.ridges()
        } else {
            hills = hillsNode()
        }
        scene.rootNode.addChildNode(hills)

        // The browser game's own engine, combine and caboose, in train order.
        for (i, name) in ["loco", "combine", "caboose"].enumerated() {
            guard let model = UnitModel(name) else { continue }
            units.append(model)
            for p in model.pieces {
                scene.rootNode.addChildNode(p.node)
                pieces.append((model, p, i))
                if p.engine { loco = p.node }
            }
        }
        if pieces.isEmpty {
            loco = Loco.make()
            scene.rootNode.addChildNode(loco)
        }
        scene.rootNode.addChildNode(overhead)
    }

    /// The first test's plain scenery, if the exported line is missing.
    private func placeholderWorld() {
        let floor = SCNFloor()
        floor.reflectivity = 0
        floor.materials = [flat(Palette.grass)]
        let ground = SCNNode(geometry: floor)
        ground.position.y = -0.4
        scene.rootNode.addChildNode(ground)
        let main = core.mainLine(stepFt: 10)
        scene.rootNode.addChildNode(trackNode([main] + core.sideLines()))
        scene.rootNode.addChildNode(treesNode(along: main, clearOf: core.stations().map(\.at)))
    }

    private func look(at target: SCNNode) -> SCNLookAtConstraint {
        let c = SCNLookAtConstraint(target: target)
        c.isGimbalLockEnabled = true
        return c
    }

    private func camera(fov: CGFloat = 50) -> SCNCamera {
        let c = SCNCamera()
        c.fieldOfView = fov
        c.zNear = 0.5
        c.zFar = 16000
        return c
    }

    private func buildCameras() {
        // Engine: behind and beside the train, looking at it.
        // The browser's camera rigs, in the engine's own frame: x forward, y up,
        // z to the engineer's (right) side.
        func rig(eye: SCNVector3, at: SCNVector3, fov: CGFloat) -> SCNNode {
            let target = SCNNode()
            target.position = at
            loco.addChildNode(target)
            let cam = SCNNode()
            cam.camera = camera(fov: fov)
            cam.position = eye
            cam.constraints = [look(at: target)]
            loco.addChildNode(cam)
            return cam
        }
        let chase = rig(eye: SCNVector3(34, 15, 38), at: SCNVector3(-4, 6.5, 0), fov: 50)
        let engineer = rig(eye: SCNVector3(-16.5, 14.6, 6.8), at: SCNVector3(66, 7.5, 3.4), fov: 62)
        let fireman = rig(eye: SCNVector3(-16.5, 14.6, -6.8), at: SCNVector3(66, 7.5, -3.4), fov: 62)

        // Overhead: high above, following the engine.
        overhead.camera = camera(fov: 45)
        overhead.constraints = [look(at: loco)]

        cameras = [("Engine", chase), ("Engineer", engineer), ("Fireman", fireman), ("Overhead", overhead)]
    }

    private func switchCamera(by d: Int) {
        cameraIndex = (cameraIndex + d + cameras.count) % cameras.count
        scnView.pointOfView = cameras[cameraIndex].node
        flash("\(cameras[cameraIndex].name) view")
    }

    private func flash(_ text: String) {
        message = text
        messageUntil = Date().addingTimeInterval(2.5)
    }

    private func buildHud() {
        for (label, size) in [(hud, CGFloat(38)), (note, 34), (help, 24)] {
            label.font = .monospacedDigitSystemFont(ofSize: size, weight: .semibold)
            label.textColor = .white
            label.shadowColor = UIColor(white: 0, alpha: 0.7)
            label.shadowOffset = CGSize(width: 2, height: 2)
            label.numberOfLines = 0
            label.translatesAutoresizingMaskIntoConstraints = false
            view.addSubview(label)
        }
        help.text = "RT throttle · LT brake · D-pad up/down throttle notch, left/right view · left stick throttle lever · A throw switch ahead · B reverser · X whistle · Y bell · LB/RB view\nSiri Remote: click up/down throttle notch (down at shut = brake) · left/right view · click centre whistle, hold it to throw switch · Play/Pause reverser, hold it for bell"
        help.textColor = UIColor(white: 1, alpha: 0.85)
        // The score badge, top right: the trip score and the branch clock.
        badge.font = .monospacedDigitSystemFont(ofSize: 40, weight: .bold)
        badge.textColor = UIColor(red: 0.13, green: 0.10, blue: 0.06, alpha: 1)
        badge.backgroundColor = UIColor(red: 0.96, green: 0.90, blue: 0.74, alpha: 0.92)
        badge.textAlignment = .center
        badge.numberOfLines = 2
        badge.layer.cornerRadius = 18
        badge.layer.borderWidth = 4
        badge.layer.borderColor = UIColor(red: 0.45, green: 0.12, blue: 0.08, alpha: 1).cgColor
        badge.clipsToBounds = true
        badge.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(badge)
        // Point bursts stack under it and fade away.
        bursts.axis = .vertical
        bursts.alignment = .trailing
        bursts.spacing = 14
        bursts.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(bursts)

        NSLayoutConstraint.activate([
            badge.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -90),
            badge.topAnchor.constraint(equalTo: view.topAnchor, constant: 60),
            badge.widthAnchor.constraint(equalToConstant: 300),
            badge.heightAnchor.constraint(equalToConstant: 130),
            bursts.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -90),
            bursts.topAnchor.constraint(equalTo: badge.bottomAnchor, constant: 24),
            hud.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 90),
            hud.topAnchor.constraint(equalTo: view.topAnchor, constant: 60),
            note.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            note.topAnchor.constraint(equalTo: view.topAnchor, constant: 60),
            help.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 90),
            help.bottomAnchor.constraint(equalTo: view.bottomAnchor, constant: -50),
        ])
    }

    /// One point event: a burst that holds a moment, then fades.
    private func burst(_ points: Int, _ label: String) {
        let good = points >= 0
        let b = PaddedLabel()
        b.text = "\(good ? "+" : "")\(points)  \(label)"
        b.font = .systemFont(ofSize: 34, weight: .heavy)
        b.textColor = .white
        b.backgroundColor = good ? UIColor(red: 0.12, green: 0.50, blue: 0.20, alpha: 0.92)
                                 : UIColor(red: 0.70, green: 0.13, blue: 0.10, alpha: 0.92)
        b.layer.cornerRadius = 14
        b.clipsToBounds = true
        b.alpha = 0
        b.transform = CGAffineTransform(scaleX: 0.6, y: 0.6)
        bursts.addArrangedSubview(b)
        while bursts.arrangedSubviews.count > 4 { bursts.arrangedSubviews.first?.removeFromSuperview() }
        UIView.animate(withDuration: 0.25, delay: 0, usingSpringWithDamping: 0.55, initialSpringVelocity: 0.8) {
            b.alpha = 1
            b.transform = .identity
        }
        UIView.animate(withDuration: 0.6, delay: 3.1) { b.alpha = 0 } completion: { _ in b.removeFromSuperview() }
    }

    private static func clockText(_ minutes: Double) -> String {
        let m = Int(minutes) % (24 * 60)
        let h = m / 60
        return String(format: "%d:%02d %@", h % 12 == 0 ? 12 : h % 12, m % 60, h < 12 ? "AM" : "PM")
    }

    func renderer(_ renderer: SCNSceneRenderer, updateAtTime time: TimeInterval) {
        let dt = last == 0 ? 0 : min(0.1, time - last)
        last = time
        let (throttle, brake) = input.poll(dt: Float(dt))

        if pendingThrow {
            pendingThrow = false
            if let t = core.throwAhead(reverser: input.reverser) {
                line?.show(core.turnouts())
                flash("Switch \(t.id) lined for \(t.lined == "siding" ? "the siding" : "the main")")
            } else {
                flash("No switch ahead")
            }
        }

        let p = core.step(dt: dt, throttle: Double(throttle) * 100, brake: Double(brake) * 100, reverser: input.reverser)
        if p.bang { flash("Bump! Out of rail") }
        whistleRate = Float(p.timeScale)
        let events = p.events
        let working = p.moving && !p.yard.isEmpty
        let score = p.score
        let clock = GameViewController.clockText(p.clock)

        if pieces.isEmpty {
            loco.position = SCNVector3(Float(p.x), 0.62, Float(p.z))
            loco.eulerAngles.y = Float(atan2(-p.hz, p.hx))
        } else {
            let at = core.poses(pieces.map { ($0.unit, $0.piece.offset, $0.piece.half) })
            for (entry, pose) in zip(pieces, at) {
                entry.model.place(entry.piece, x: pose.x, z: pose.z, yaw: pose.yaw)
            }
        }
        // The hills keep their distance round whichever camera is looking.
        if let eye = scnView.pointOfView?.presentation.worldPosition {
            hills.position = SCNVector3(eye.x, 0, eye.z)
            line?.update(eye: SIMD2(eye.x, eye.z))
            // shadows centred a little ahead of the camera, round the train
            if let sun { Paint.follow(sun, to: simd_mix(SIMD3(eye.x, 0, eye.z), loco.presentation.simdWorldPosition, SIMD3(repeating: 0.7))) }
        }
        overhead.position = SCNVector3(Float(p.x) - 180, 520, Float(p.z) + 260)

        let status = String(format: "%2.0f mph   MP %.2f   %@\nThrottle %3.0f%%   Brake %3.0f%%   %@",
                            abs(p.mph), p.mp, input.reverser > 0 ? "Forward" : "Reverse",
                            throttle * 100, brake * 100, p.track == "main" ? "Main line" : p.track)
        let station = p.station
        let msg = Date() < messageUntil ? message : ""
        DispatchQueue.main.async {
            self.hud.text = status
            self.note.text = [station, msg].filter { !$0.isEmpty }.joined(separator: "\n")
            self.badge.text = "Score \(score)\n\(clock)"
            events.forEach { self.burst($0.points, $0.label) }
            self.sound.working(working)
        }
    }
}

/// A label with room round its words, for the point bursts.
final class PaddedLabel: UILabel {
    override func drawText(in rect: CGRect) { super.drawText(in: rect.insetBy(dx: 22, dy: 10)) }
    override var intrinsicContentSize: CGSize {
        let s = super.intrinsicContentSize
        return CGSize(width: s.width + 44, height: s.height + 20)
    }
}
