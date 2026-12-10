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
    private lazy var paperwork = Paperwork(core: core)
    private var logbookShown = false
    private let scene = SCNScene()
    /// The engine piece: the cameras ride on it.
    private var loco = SCNNode()
    /// Each unit on the rails by its id, and the order the core lists them in.
    private var models: [String: UnitModel] = [:]
    private var drawn = ""
    private var pieces: [(model: UnitModel, piece: UnitModel.Piece, unit: Int)] = []
    /// The crew strip, and the glow on the train at the coupler it has picked.
    private let strip = CrewStrip()
    private let marker = SCNNode()
    /// Whether the strip is out, kept apart from the view so the render thread can read it.
    private var crewOpen = false
    /// What the strip last showed, so it is only redrawn when the train changes.
    private var stripShown = ""
    private var line: LineScene?
    private var hills = SCNNode()
    private var sun: SCNNode?
    private let overhead = SCNNode()
    /// The brakeman, on the ground beside the coupler the crew is working.
    private let brakeman = SCNNode()
    /// The markers by the rails where cars and the combine are to be spotted.
    private var spotNodes: [String: SpotMarker] = [:]
    private var cameras: [(name: String, node: SCNNode)] = []
    private var cameraIndex = 0
    private var last: TimeInterval = 0
    private var pendingThrow = false
    private var message = ""
    private var messageUntil = Date.distantPast

    private let hud = UILabel()
    private let note = UILabel()
    /// The work the waybills call for in the yard the train is in.
    private let work = PaddedLabel()
    private var workShown = ""
    private var workTick = 0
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
        input.onCamera = { [weak self] d in if self?.paperwork.isOpen == false { self?.switchCamera(by: d) } }
        input.onReverser = { [weak self] r in self?.flash(r > 0 ? "Reverser forward" : "Reverser in reverse") }
        input.isHeld = { [weak self] in self?.paperwork.isOpen == true }
        input.onDocuments = { [weak self] in self?.toggleDocuments() }
        input.onRate = { [weak self] in
            guard let self, !self.paperwork.isOpen else { return }
            self.toggleRate()
        }
        input.onWhistle = { [weak self] in
            guard let self, !self.paperwork.isOpen else { return }
            self.core.blowWhistle()
            self.sound.whistle(rate: self.whistleRate)
        }
        input.onBell = { [weak self] in if self?.paperwork.isOpen == false { self?.sound.ring("bell") } }
        input.isCrewOpen = { [weak self] in self?.crewOpen == true }
        input.onCrew = { [weak self] in self?.toggleCrew() }
        input.onPick = { [weak self] d in self?.pick(d) }
        input.onCut = { [weak self] in self?.cut() }
        _ = sound

        // The paperwork: a swipe down on the Siri Remote, the gamepad's Options
        // button or Tab brings it up.
        view.addSubview(paperwork)
        NSLayoutConstraint.activate([
            paperwork.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            paperwork.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            paperwork.topAnchor.constraint(equalTo: view.topAnchor),
            paperwork.bottomAnchor.constraint(equalTo: view.bottomAnchor),
        ])
        paperwork.onLogbookClosed = { [weak self] in
            guard let self else { return }
            let leg = self.core.nextLeg()
            self.logbookShown = false
            self.input.setReverser(leg == "east" ? -1 : 1)
            self.input.shut()
            self.flash(leg == "east" ? "Eastbound leg: LP to LJ" : "Westbound leg: LJ to LP")
        }
        let swipe = UISwipeGestureRecognizer(target: self, action: #selector(swipedDown))
        swipe.direction = .down
        view.addGestureRecognizer(swipe)
        let up = UISwipeGestureRecognizer(target: self, action: #selector(swipedUp))
        up.direction = .up
        view.addGestureRecognizer(up)

        // The run begins at the dispatcher's logbook. A test run can sign in for
        // the crew (AB_SIGNED=name), or skip straight to a document or the strip.
        paperwork.onSigned = { [weak self] in
            guard let crew = Logbook.crew else { return }
            self?.flash("\(crew.name), \(crew.position) · signed in")
        }
        paperwork.onNewName = { [weak self] in self?.askName() }
        let env = ProcessInfo.processInfo.environment
        if let name = env["AB_SIGNED"] {
            DispatchQueue.main.async { self.paperwork.sign(name) }
        } else if env["AB_DOCS"] == nil && env["AB_CREW"] == nil {
            DispatchQueue.main.async { self.paperwork.openSignIn() }
        }

        // A test run can open on a document: AB_DOCS=orders
        let pages: [String: Paperwork.Page] = ["menu": .menu, "timetable": .timetable, "orders": .orders,
                                                 "book": .book, "waybills": .waybills, "scorecard": .scorecard, "rulebook": .rulebook]
        if let name = ProcessInfo.processInfo.environment["AB_DOCS"], let page = pages[name] {
            DispatchQueue.main.async { self.paperwork.open(page) }
        }
        // ...or with the crew strip out: AB_CREW=1
        if ProcessInfo.processInfo.environment["AB_CREW"] != nil {
            DispatchQueue.main.async { self.toggleCrew() }
        }
    }

    /// A new page in the logbook: the TV's keyboard takes the crew member's name.
    private func askName() {
        let ask = UIAlertController(title: "A new page in the station logbook", message: "Write your name for the dispatcher.", preferredStyle: .alert)
        let sign: (UIAlertController?) -> Void = { [weak self] ask in
            let name = ask?.textFields?.first?.text ?? ""
            if name.trimmingCharacters(in: .whitespaces).isEmpty {
                self?.flash("The dispatcher needs your name on the page.")
            } else {
                self?.paperwork.sign(name)
            }
        }
        ask.addTextField { [weak self, weak ask] field in
            field.placeholder = "your name"
            field.autocapitalizationType = .words
            field.returnKeyType = .done
            // Done on the keyboard signs the page straight away.
            field.addAction(UIAction { _ in
                guard let ask, !(field.text ?? "").trimmingCharacters(in: .whitespaces).isEmpty else { return }
                // Close the keyboard and the box together, then sign.
                self?.dismiss(animated: true) { sign(ask) }
            }, for: .editingDidEndOnExit)
        }
        ask.addAction(UIAlertAction(title: "Sign the logbook", style: .default) { [weak ask] _ in sign(ask) })
        ask.addAction(UIAlertAction(title: "Back", style: .cancel))
        present(ask, animated: true)
    }

    @objc private func swipedDown() {
        if !paperwork.isOpen { paperwork.open() }
    }

    @objc private func swipedUp() {
        if !paperwork.isOpen { toggleCrew() }
    }

    // The crew strip: out and away, walk the couplers, pull the pin.
    private func toggleCrew() {
        if paperwork.isOpen { return }
        crewOpen.toggle()
        strip.isHidden = !crewOpen
        help.isHidden = crewOpen
        stripShown = ""
    }

    private func pick(_ d: Int) {
        core.pickCoupler(d)
        stripShown = ""
    }

    private func cut() {
        flash(core.cutPicked() ? "Pin pulled" : "Pick a coupler first")
        stripShown = ""
    }

    private func toggleDocuments() {
        if paperwork.isOpen {
            if paperwork.page != .logbook && paperwork.page != .signIn { paperwork.close() }
        } else {
            paperwork.open()
        }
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
        if paperwork.isOpen || presses.contains(where: { $0.type == .menu && paperworkJustClosed }) { return }
        var handled = false
        for press in presses {
            switch kind(press) {
            case .select: endHold(.select) { input.whistle() }; handled = true
            case .playPause: endHold(.playPause) { input.flipReverser() }; handled = true
            case .leftArrow: endHold(.leftArrow) { switchCamera(by: -1) }; handled = true
            case .rightArrow: endHold(.rightArrow) { switchCamera(by: 1) }; handled = true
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
    /// A key on a keyboard is read as the remote button it stands for: the arrows,
    /// Return for the centre click, Escape for Menu, P for Play/Pause.
    private func kind(_ press: UIPress) -> UIPress.PressType {
        guard let key = press.key else { return press.type }
        switch key.keyCode {
        case .keyboardUpArrow: return .upArrow
        case .keyboardDownArrow: return .downArrow
        case .keyboardLeftArrow: return .leftArrow
        case .keyboardRightArrow: return .rightArrow
        case .keyboardReturnOrEnter: return .select
        case .keyboardEscape: return .menu
        case .keyboardP: return .playPause
        default: return press.type
        }
    }

    /// Menu that closed the paperwork is not also the Menu that leaves the app.
    private var paperworkJustClosed = false

    override func pressesBegan(_ presses: Set<UIPress>, with event: UIPressesEvent?) {
        if paperwork.isOpen {
            presses.forEach { paperwork.handle(kind($0)) }
            paperworkJustClosed = !paperwork.isOpen
            return
        }
        paperworkJustClosed = false
        var handled = false
        // With the crew strip out, left and right walk the couplers, a click pulls
        // the pin and Menu puts the strip away; the throttle and reverser still work.
        if crewOpen {
            for press in presses {
                switch kind(press) {
                case .leftArrow: pick(-1); handled = true
                case .rightArrow: pick(1); handled = true
                case .select: if !input.gamepadEcho { cut() }; handled = true
                case .menu: toggleCrew(); paperworkJustClosed = true; handled = true
                default: break
                }
            }
            if handled { return }
        }
        for press in presses {
            switch kind(press) {
            case .upArrow: input.notch(1); handled = true
            case .downArrow: input.notch(-1); handled = true
            case .leftArrow, .rightArrow:
                // A click changes the view; holding either side changes the rate of time.
                let t = kind(press)
                startHold(t) { [weak self] in self?.toggleRate() }
                handled = true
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

        // The browser game's own engine and the train the waybills made up.
        syncModels()
        // A gold marker hung over the picked coupler, clear of the car roofs so
        // it reads from any camera, pointing down at the drawbar.
        let glow = SCNCone(topRadius: 2.4, bottomRadius: 0, height: 4)
        let m = SCNMaterial()
        m.lightingModel = .constant
        m.diffuse.contents = UIColor(red: 1, green: 0.78, blue: 0.2, alpha: 1)
        glow.materials = [m]
        let cone = SCNNode(geometry: glow)
        cone.runAction(.repeatForever(.sequence([.moveBy(x: 0, y: 1.5, z: 0, duration: 0.45), .moveBy(x: 0, y: -1.5, z: 0, duration: 0.45)])))
        marker.addChildNode(cone)
        marker.isHidden = true
        scene.rootNode.addChildNode(marker)
        if pieces.isEmpty {
            loco = Loco.make()
            scene.rootNode.addChildNode(loco)
        }
        scene.rootNode.addChildNode(overhead)
        scene.rootNode.addChildNode(brakeman)
    }

    /// Every unit the core lists has its model in the scene, in the core's order:
    /// cars coupled on or cut off move in the list, a new leg brings a new train.
    private func syncModels() {
        let list = core.drawList()
        let sig = list.map { "\($0.id)=\($0.model)" }.joined(separator: ",")
        if sig == drawn { return }
        drawn = sig
        let ids = Set(list.map(\.id))
        for (id, model) in models where !ids.contains(id) {
            model.pieces.forEach { $0.node.removeFromParentNode() }
            models[id] = nil
        }
        var next: [(model: UnitModel, piece: UnitModel.Piece, unit: Int)] = []
        for (i, item) in list.enumerated() {
            if models[item.id] == nil, let model = UnitModel(item.model) {
                models[item.id] = model
                model.pieces.forEach { scene.rootNode.addChildNode($0.node) }
            }
            guard let model = models[item.id] else { continue }
            for p in model.pieces {
                next.append((model, p, i))
                // The cameras ride with engine 145, never an extra.
                if p.engine && item.id == "loco" { loco = p.node }
            }
        }
        pieces = next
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

    /// Puts up a marker at every spot still to be worked and takes down the rest;
    /// a marker turns green while its car stands on the spot.
    private func showSpots(_ spots: [Core.Spot]) {
        var keep = Set<String>()
        for s in spots {
            keep.insert(s.key)
            let m: SpotMarker
            if let had = spotNodes[s.key], had.label == s.label {
                m = had
            } else {
                spotNodes[s.key]?.removeFromParentNode()
                m = SpotMarker(label: s.label, depot: s.depot)
                m.position = SCNVector3(s.at.x, 0, s.at.y)
                m.eulerAngles.y = atan2(-s.along.y, s.along.x)
                scene.rootNode.addChildNode(m)
                spotNodes[s.key] = m
            }
            m.lit(s.on)
        }
        for (k, m) in spotNodes where !keep.contains(k) {
            m.removeFromParentNode()
            spotNodes[k] = nil
        }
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

        // Brakeman: standing on the ground beside the coupler being worked.
        brakeman.camera = camera(fov: 58)

        cameras = [("Engine", chase), ("Engineer", engineer), ("Fireman", fireman), ("Overhead", overhead), ("Brakeman", brakeman)]
    }

    private func switchCamera(by d: Int) {
        cameraIndex = (cameraIndex + d + cameras.count) % cameras.count
        scnView.pointOfView = cameras[cameraIndex].node
        flash(cameras[cameraIndex].node === brakeman
              ? "Brakeman view: pick a coupler with the crew strip to walk to it"
              : "\(cameras[cameraIndex].name) view")
    }

    /// The rate of time the core runs at, and the hooks last hung.
    private var rate = 1
    private var hooksShown = ""

    /// The crew changes the rate of time: the engine, the clock and the work
    /// extra all run 1× or 3×.
    private func toggleRate() {
        rate = core.setRate(rate >= 3 ? 1 : 3)
        flash("Time runs at \(rate)×")
    }

    private func flash(_ text: String, for seconds: TimeInterval = 2.5) {
        message = text
        messageUntil = Date().addingTimeInterval(seconds)
    }

    private func buildHud() {
        for (label, size) in [(note, CGFloat(34)), (help, 24)] {
            label.font = .monospacedDigitSystemFont(ofSize: size, weight: .semibold)
            label.textColor = .white
            label.shadowColor = UIColor(white: 0, alpha: 0.7)
            label.shadowOffset = CGSize(width: 2, height: 2)
            label.numberOfLines = 0
            label.translatesAutoresizingMaskIntoConstraints = false
            view.addSubview(label)
        }
        help.text = "Gamepad: RT throttle · LT brake · D-pad up/down notch, left/right view (hold for 1×/3× time) · A throw switch · B reverser · X whistle · Y bell · Options documents · L3 crew strip, LB/RB pick a coupler, R3 pull the pin\nSiri Remote: click up/down throttle notch (down at shut = brake) · left/right view, hold left or right for 1×/3× time · Play/Pause reverser, hold for bell\nClick centre whistle, hold it to throw the switch · swipe down for the documents · swipe up for the crew strip"
        help.textColor = UIColor(white: 1, alpha: 0.85)
        // Two small badges in the top corners: the speed, direction, throttle
        // and brake on the left; the trip score and the branch clock on the right.
        for b in [hud, badge] {
            b.font = .monospacedDigitSystemFont(ofSize: 40, weight: .bold)
            b.textColor = UIColor(red: 0.13, green: 0.10, blue: 0.06, alpha: 1)
            b.backgroundColor = UIColor(red: 0.96, green: 0.90, blue: 0.74, alpha: 0.92)
            b.textAlignment = .center
            b.numberOfLines = 2
            b.layer.cornerRadius = 18
            b.layer.borderWidth = 4
            b.layer.borderColor = UIColor(red: 0.45, green: 0.12, blue: 0.08, alpha: 1).cgColor
            b.clipsToBounds = true
            b.translatesAutoresizingMaskIntoConstraints = false
            view.addSubview(b)
        }
        work.numberOfLines = 0
        work.preferredMaxLayoutWidth = 716
        work.backgroundColor = UIColor(red: 0.96, green: 0.90, blue: 0.74, alpha: 0.92)
        work.layer.cornerRadius = 14
        work.layer.borderWidth = 3
        work.layer.borderColor = UIColor(red: 0.45, green: 0.12, blue: 0.08, alpha: 1).cgColor
        work.clipsToBounds = true
        work.isHidden = true
        work.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(work)
        view.addSubview(strip)
        NSLayoutConstraint.activate([
            work.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 24),
            work.topAnchor.constraint(equalTo: view.topAnchor, constant: 174),
            work.widthAnchor.constraint(lessThanOrEqualToConstant: 760),
            strip.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            strip.widthAnchor.constraint(equalTo: view.widthAnchor, constant: -180),
            strip.bottomAnchor.constraint(equalTo: view.bottomAnchor, constant: -50),
        ])
        // Point bursts stack under it and fade away.
        bursts.axis = .vertical
        bursts.alignment = .trailing
        bursts.spacing = 14
        bursts.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(bursts)

        NSLayoutConstraint.activate([
            badge.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -24),
            badge.topAnchor.constraint(equalTo: view.topAnchor, constant: 24),
            badge.widthAnchor.constraint(equalToConstant: 300),
            badge.heightAnchor.constraint(equalToConstant: 130),
            hud.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 24),
            hud.topAnchor.constraint(equalTo: view.topAnchor, constant: 24),
            hud.widthAnchor.constraint(equalToConstant: 300),
            hud.heightAnchor.constraint(equalToConstant: 130),
            bursts.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -90),
            bursts.topAnchor.constraint(equalTo: badge.bottomAnchor, constant: 24),
            note.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            note.topAnchor.constraint(equalTo: view.topAnchor, constant: 60),
            help.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 90),
            help.trailingAnchor.constraint(lessThanOrEqualTo: view.trailingAnchor, constant: -90),
            help.bottomAnchor.constraint(equalTo: view.bottomAnchor, constant: -50),
        ])
    }

    private func showWork(_ n: (station: String, industry: String, lines: [String])) {
        guard !n.station.isEmpty else { work.isHidden = true; return }
        let ink = UIColor(red: 0.13, green: 0.10, blue: 0.06, alpha: 1)
        let t = NSMutableAttributedString()
        func add(_ s: String, _ font: UIFont, _ color: UIColor = ink) {
            t.append(NSAttributedString(string: s, attributes: [.font: font, .foregroundColor: color]))
        }
        add("\(n.station) · \(n.industry)\n", .systemFont(ofSize: 28, weight: .bold))
        if n.lines.isEmpty {
            add("No work on the waybills here.", .systemFont(ofSize: 26))
        } else {
            add(n.lines.map { "• " + $0 }.joined(separator: "\n") + "\n", .systemFont(ofSize: 26, weight: .medium))
            add("Set-outs are judged when the train leaves.", UIFont(name: "Georgia-Italic", size: 22) ?? .italicSystemFont(ofSize: 22), UIColor(white: 0.3, alpha: 1))
        }
        work.attributedText = t
        work.isHidden = false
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

        // The run stands still while the paperwork is up.
        let held = paperwork.isOpen && paperwork.page != .logbook
        let p = core.step(dt: held ? 0 : dt, throttle: Double(throttle) * 100, brake: Double(brake) * 100, reverser: input.reverser)
        if p.tripDone && !logbookShown {
            logbookShown = true
            let report = core.tripReport()
            DispatchQueue.main.async { self.paperwork.openLogbook(report) }
        }
        if p.bang { flash("Bump! Out of rail") }
        if p.setBack { input.shut() }
        whistleRate = Float(p.timeScale)
        rate = Int(p.timeScale)
        let hooksSig = p.hooks.joined(separator: ",")
        if hooksSig != hooksShown {
            hooksShown = hooksSig
            line?.showHooks(p.hooks)
        }
        let events = p.events
        if p.happened.contains(where: { $0 == "couple" || $0 == "cut" || $0 == "impact" }) {
            DispatchQueue.main.async { self.sound.ring("coupling") }
        }
        if p.happened.contains("couple") { flash("Drawbar closed") }
        if let n = p.notes.last { flash(n, for: 6) }
        syncModels()
        let stripOut = crewOpen
        var crew: Crew? = stripOut ? core.crew() : nil
        if let c = crew {
            let sig = c.units.map(\.id).joined(separator: ",") + "|" + (c.picked ?? "")
            if sig == stripShown { crew = nil } else { stripShown = sig }
        }
        if stripOut, let at = core.pickedAt() {
            marker.position = SCNVector3(at.x, 19, at.y)
            marker.isHidden = false
        } else {
            marker.isHidden = true
        }
        // The work note: looked at a few times a second, redrawn when it changes.
        workTick += 1
        var workNote: (station: String, industry: String, lines: [String])?
        if workTick % 15 == 0 || !p.happened.isEmpty {
            showSpots(core.spots())
            let n = core.stationNote()
            let sig = ([n.station] + n.lines).joined(separator: "|")
            if sig != workShown { workShown = sig; workNote = n }
        }
        let working = p.moving && !p.yard.isEmpty
        let score = p.score
        let clock = p.clockText + (p.timeScale >= 3 ? "  ·  3×" : "  ·  1×")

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
        if scnView.pointOfView === brakeman, let b = core.brakemanAt() {
            // A few paces off the rails and a little ahead, at head height,
            // looking down at the knuckles.
            let side = SIMD2(-b.along.y, b.along.x)
            let eye = b.at + side * 19 + b.along * 5
            brakeman.simdPosition = SIMD3(eye.x, 6.2, eye.y)
            brakeman.simdLook(at: SIMD3(b.at.x, 3.0, b.at.y), up: SIMD3(0, 1, 0), localFront: SIMD3(0, 0, -1))
        }

        let status = String(format: "%.0f mph  %@\nT %.0f%%  B %.0f%%",
                            abs(p.mph), input.reverser > 0 ? "F" : "B",
                            throttle * 100, brake * 100)
        let station = p.station
        let msg = Date() < messageUntil ? message : ""
        DispatchQueue.main.async {
            self.hud.text = status
            self.note.text = [station, msg].filter { !$0.isEmpty }.joined(separator: "\n")
            self.badge.text = "Score \(score)\n\(clock)"
            events.forEach { self.burst($0.points, $0.label) }
            self.sound.working(working)
            if let crew { self.strip.show(crew) }
            if let workNote { self.showWork(workNote) }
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

/// A spot marker: a white post with a board naming the car (or "Combine" at a
/// depot) where the car's middle is to stand, and a short stake 20 feet each way
/// for the stretch that counts as spotted. Green while the car stands there.
final class SpotMarker: SCNNode {
    let label: String
    private let paint = SCNMaterial()
    private var isLit: Bool?

    init(label: String, depot: Bool) {
        self.label = label
        super.init()
        paint.lightingModel = .lambert
        let ink = SCNMaterial()
        ink.lightingModel = .constant
        ink.diffuse.contents = depot ? UIColor(red: 0.1, green: 0.2, blue: 0.45, alpha: 1) : UIColor(white: 0.08, alpha: 1)

        func box(_ w: CGFloat, _ h: CGFloat, _ l: CGFloat, at p: SCNVector3) {
            let b = SCNBox(width: w, height: h, length: l, chamferRadius: 0)
            b.materials = [paint]
            let n = SCNNode(geometry: b)
            n.position = p
            addChildNode(n)
        }
        // The post with its board, and the stakes at each end of the window.
        // The board faces up and down the track, toward a crew bringing a car in.
        box(0.4, 8.2, 0.4, at: SCNVector3(0, 4.1, 0))
        let boardW = CGFloat(max(3.6, Double(label.count) * 1.15 + 1.0))
        box(0.18, 2.4, boardW, at: SCNVector3(0, 8.0, 0))
        for x: Float in [-20, 20] { box(0.3, 2.6, 0.3, at: SCNVector3(x, 1.3, 0)) }
        // A pad on the ground at the foot of the post, to find it from overhead.
        box(6, 0.15, 6, at: SCNVector3(0, 0.1, 0))

        // The name, on both faces of the board.
        let text = SCNText(string: label, extrusionDepth: 0)
        text.font = UIFont.boldSystemFont(ofSize: 12)
        text.flatness = 0.2
        text.materials = [ink]
        let (lo, hi) = text.boundingBox
        let scale: Float = 0.14
        for face: Float in [1, -1] {
            let t = SCNNode(geometry: text)
            t.scale = SCNVector3(scale, scale, scale)
            t.pivot = SCNMatrix4MakeTranslation((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, 0)
            t.position = SCNVector3(face * 0.1, 8.0, 0)
            t.eulerAngles.y = face * .pi / 2
            addChildNode(t)
        }
        lit(false)
    }

    required init?(coder: NSCoder) { fatalError("init(coder:) has not been implemented") }

    func lit(_ on: Bool) {
        guard on != isLit else { return }
        isLit = on
        paint.diffuse.contents = on ? UIColor(red: 0.3, green: 0.85, blue: 0.35, alpha: 1) : UIColor(white: 0.96, alpha: 1)
    }
}
