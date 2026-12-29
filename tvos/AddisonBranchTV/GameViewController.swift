import SceneKit
import UIKit

// The whole test: the branch in SceneKit, the web game's physics stepping the
// engine along it, and the gamepad or Siri Remote on the controls.
final class GameViewController: UIViewController, SCNSceneRendererDelegate {
    private let core = Core()
    private let input = Input()
    /// The dispatcher's box, if there is one on the home network.
    private let box = BoxLink()
    /// When the box was last told how things stand.
    private var boxAt: TimeInterval = 0
    private lazy var sound = Sound(urls: core.sounds())
    private var whistleRate: Float = 1
    private var holds: [UIPress.PressType: DispatchWorkItem] = [:]
    private lazy var paperwork = Paperwork(core: core)
    private var logbookShown = false
    /// The finished trip's logbook page, held back while its last points show.
    private var logbookWaiting: DispatchWorkItem?
    private let scene = SCNScene()
    /// The engine piece: the cameras ride on it.
    private var loco = SCNNode()
    /// The engine's smoke, carried at the top of its stack.
    private let smoke = Smoke()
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
    /// The sun and the sky's light, and the snow in the air on the days it falls.
    private let lightRig = SCNNode()
    private var flakes: SCNNode?
    /// The trip's day has been drawn afresh: dress the branch for it at the next frame.
    private var newDay = false
    /// The other season's line, being laid off the render thread behind the date
    /// card; the game stands still until it is down.
    private var laying = false
    private var laid: (done: Bool, line: LineScene?) = (false, nil)
    private let layingLock = NSLock()
    private let dayCard = UILabel()
    private let overhead = SCNNode()
    /// The Engineer or Fireman view while shoving: on the front of the foremost car.
    private let pointCam = SCNNode()
    /// The switch camera: past the next switch ahead, looking back at its stand
    /// and the points with the train coming on behind.
    private let switchCam = SCNNode()
    /// The website's 3D view cameras: the whole train from off to one side, the
    /// far end of the train looking back down the rails, and a spot beside the
    /// line ahead that the train runs past.
    private let wholeCam = SCNNode()
    private let cabooseCam = SCNNode()
    private let linesideCam = SCNNode()
    private var linesideAt: SIMD2<Float>?
    private var travel = SIMD2<Float>(1, 0)
    /// Each camera riding on the engine: its own eye and the point it looks at,
    /// in the engine's frame, so a swing can be laid over them.
    private var rigBase: [ObjectIdentifier: (eye: SIMD3<Float>, at: SIMD3<Float>)] = [:]
    /// The crew's swing of the view: round the train, and in or out.
    private var yaw: Float = 0
    private var zoom: Float = 1
    /// The card naming the next switch ahead, and what it last said.
    private let switchCard = PaddedLabel()
    /// Where the work extra is, while its order is in the book.
    private let extraCard = PaddedLabel()
    private var switchShown = ""
    private var ahead: Core.SwitchAhead?
    /// Where the switch in view is looked for, by the camera on screen: ahead of
    /// the engine from the cab, behind it looking back, past the far end of the
    /// train from the caboose. The Switch camera shows the one the train is coming
    /// to but cannot throw it; the other views work no switches.
    private var switchLook: String? {
        let name = cameras[cameraIndex].name
        if name.hasSuffix("looking back") { return "back" }
        if name == "Engineer" || name == "Fireman" { return "front" }
        if name == "Caboose" { return "tail" }
        if name == "Switch" { return "travel" }
        return nil
    }
    /// Paused: the train, the clock and the work extra all stand still.
    private var paused = false
    private let pauseCard = PaddedLabel()
    /// The markers by the rails where cars and the combine are to be spotted.
    private var spotNodes: [String: SpotMarker] = [:]
    private var cameras: [(name: String, node: SCNNode)] = []
    private var cameraIndex = 0
    private var last: TimeInterval = 0
    /// A test run can fly a camera down the main line at AB_FLY feet a second,
    /// to watch what the scenery costs as it goes by.
    private lazy var fly: (path: [SIMD2<Float>], speed: Float, cam: SCNNode, at: Float)? = {
        guard let v = ProcessInfo.processInfo.environment["AB_FLY"], let speed = Float(v) else { return nil }
        let cam = SCNNode()
        cam.camera = camera(fov: 60)
        scene.rootNode.addChildNode(cam)
        return (core.mainLine(stepFt: 20), speed, cam, 0)
    }()
    /// A switch to work at the next frame: "throw" it over, or line it "left" or "right".
    private var pendingLine: String?
    /// The opening title card, while it is up.
    private var titleCard: TitleCard?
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
        // Drawn at the TV's own resolution (4K on an Apple TV 4K), as the browser
        // draws at the screen's; at that size 2× multisampling smooths the edges.
        let native = UIScreen.main.nativeScale
        if native > scnView.contentScaleFactor {
            scnView.contentScaleFactor = native
            scnView.antialiasingMode = .multisampling2X
        } else {
            scnView.antialiasingMode = .multisampling4X
        }
        scnView.preferredFramesPerSecond = 60
        scnView.backgroundColor = Palette.sky
        scnView.pointOfView = cameras[0].node

        // Either way the game opens with the reverser forward: the engine is made
        // up facing the way the leg runs.
        input.setReverser(1)
        input.onThrow = { [weak self] in self?.pendingLine = "throw" }
        input.onLine = { [weak self] hand in self?.pendingLine = hand }
        input.onCamera = { [weak self] d in if self?.paperwork.isOpen == false { self?.switchCamera(by: d) } }
        input.onView = { [weak self] name in if self?.paperwork.isOpen == false { self?.chooseView(name) } }
        input.onJobs = { [weak self] in
            guard let self, !self.paperwork.isOpen else { return }
            self.jobsAway.toggle()
            self.work.isHidden = self.jobsAway || self.workEmpty
            self.flash(self.jobsAway ? "Job list put away · tap LB to bring it back" : "Job list")
        }
        input.onScroll = { [weak self] dy in
            DispatchQueue.main.async { self?.paperwork.scrollBy(CGFloat(dy)) }
        }
        input.onReverser = { [weak self] r in self?.flash(r > 0 ? "Reverser forward" : "Reverser in reverse") }
        input.isHeld = { [weak self] in self?.paperwork.isOpen == true || self?.paused == true || self?.titleCard != nil }
        input.onDocuments = { [weak self] in
            guard let self, !self.paused else { return }
            self.toggleDocuments()
        }
        input.onRate = { [weak self] in
            guard let self, !self.paperwork.isOpen else { return }
            self.toggleRate()
        }
        input.onWhistle = { [weak self] in
            guard let self, !self.paperwork.isOpen, !self.paused else { return }
            self.core.blowWhistle()
            self.sound.whistle(rate: self.whistleRate)
        }
        // Leaving the app, for the home screen or a notice, pauses the run.
        NotificationCenter.default.addObserver(forName: UIApplication.willResignActiveNotification, object: nil, queue: .main) { [weak self] _ in
            guard let self, !self.paperwork.isOpen else { return }
            self.setPaused(true)
        }
        input.isCrewOpen = { [weak self] in self?.crewOpen == true }
        input.onCrew = { [weak self] in self?.toggleCrew() }
        input.onPick = { [weak self] d in self?.pick(d) }
        input.onCut = { [weak self] in self?.cut() }
        input.isPaperOpen = { [weak self] in self?.paperwork.isOpen == true }
        // The pad's View, Menu and left-stick press bring up a document, as on the
        // website; with the run paused, any of them carries on.
        input.onDocument = { [weak self] name in
            guard let self else { return }
            if self.titleCard != nil { self.skipTitle(); return }
            if self.paused { self.setPaused(false); self.flash("Carrying on"); return }
            let pages: [String: Paperwork.Page] = ["orders": .orders, "waybills": .waybills, "timetable": .timetable, "menu": .menu]
            guard let page = pages[name] else { return }
            if page == .waybills && !(self.paperwork.isOpen && self.paperwork.page == .waybills) {
                self.paperwork.open(.waybills)
            } else {
                self.paperwork.toggle(page)
            }
        }
        input.onCycleDocument = { [weak self] d in
            if self?.titleCard != nil { self?.skipTitle(); return }
            self?.paperwork.cycleDocument(d)
        }
        input.onPause = { [weak self] in
            guard let self, !self.paperwork.isOpen else { return }
            self.setPaused(!self.paused)
            if !self.paused { self.flash("Carrying on") }
        }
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
        // The crew strip rides above the papers.
        view.bringSubviewToFront(strip)
        view.addSubview(pauseCard)
        NSLayoutConstraint.activate([
            pauseCard.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            pauseCard.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            pauseCard.widthAnchor.constraint(lessThanOrEqualToConstant: 1100),
        ])
        paperwork.onLogbookClosed = { [weak self] in
            guard let self else { return }
            let leg = self.core.nextLeg()
            self.openDay()
            self.logbookShown = false
            self.input.setReverser(1)
            self.input.shut()
            self.flash((leg == "east" ? "Eastbound leg: LP to LJ" : "Westbound leg: LJ to LP") + self.dayWords(), for: 5)
        }
        paperwork.onAbandon = { [weak self] in
            guard let self else { return }
            self.logbookWaiting?.cancel()
            self.logbookWaiting = nil
            self.logbookShown = false
            let leg = self.core.abandon()
            self.openDay()
            self.rate = 1
            self.input.setReverser(1)
            self.input.shut()
            if self.crewOpen { self.toggleCrew() }
            if self.paused { self.setPaused(false) }
            self.flash((leg == "east" ? "Run abandoned · fresh eastbound run at LP" : "Run abandoned · fresh westbound run at LJ") + self.dayWords(), for: 5)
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
            self?.flash("\(crew.name), \(crew.position) · signed in" + (self?.dayWords() ?? ""), for: 4)
        }
        paperwork.onNewName = { [weak self] in self?.askName() }
        let env = ProcessInfo.processInfo.environment
        if let name = env["AB_SIGNED"] {
            DispatchQueue.main.async { self.paperwork.sign(name) }
        } else if env["AB_DOCS"] == nil && env["AB_CREW"] == nil {
            // The logbook opens beneath the title card, which a press lifts away.
            DispatchQueue.main.async {
                self.paperwork.openSignIn()
                if env["AB_NO_TITLE"] == nil { self.showTitle() }
            }
        }

        // A test run can open on a document: AB_DOCS=orders
        let pages: [String: Paperwork.Page] = ["menu": .menu, "timetable": .timetable, "orders": .orders,
                                                 "book": .book, "waybills": .waybills, "scorecard": .scorecard, "rulebook": .rulebook, "maps": .maps, "controls": .controls, "abandon": .abandon]
        if let name = ProcessInfo.processInfo.environment["AB_DOCS"], let page = pages[name] {
            DispatchQueue.main.async { self.paperwork.open(page) }
        }
        // ...or on a view: AB_VIEW="Whole train", turned by AB_SWING radians
        if let v = env["AB_VIEW"], let i = cameras.firstIndex(where: { $0.name == v }) {
            cameraIndex = i
            scnView.pointOfView = cameras[i].node
        }
        if let w = env["AB_SWING"], let a = Float(w) { yaw = a }
        // ...or under way: AB_THROTTLE=0.5 opens the throttle that far
        if let v = env["AB_THROTTLE"], let f = Float(v) { input.setLever(f) }
        // ...or with the pad's buttons worked, one every 4 s: AB_PRESS=rear,other,jobs
        for (i, name) in (env["AB_PRESS"] ?? "").split(separator: ",").map(String.init).enumerated() {
            DispatchQueue.main.asyncAfter(deadline: .now() + 14 + 4 * Double(i)) { [weak self] in
                if name == "jobs" { self?.input.onJobs?() } else if name == "abandon" { self?.paperwork.onAbandon?() } else { self?.input.onView?(name) }
                NSLog("AB_PRESS %@: %@, jobs %@", name, self.map { $0.cameras[$0.cameraIndex].name } ?? "", self?.work.isHidden == true ? "hidden" : "shown")
            }
        }
        // ...or with the crew strip out: AB_CREW=1
        if ProcessInfo.processInfo.environment["AB_CREW"] != nil {
            DispatchQueue.main.async { self.toggleCrew() }
        }
    }

    /// The Apple TV is short of memory: let go of the scenery the train is not
    /// close to, rather than be closed.
    override func didReceiveMemoryWarning() {
        super.didReceiveMemoryWarning()
        NSLog("Memory warning: trimming the line")
        line?.trimSoon = true
    }

    /// The opening title card, over everything until a press skips it.
    private func showTitle(perfect: Bool = false, score: Int = 0) {
        let card = TitleCard(perfect: perfect, score: score)
        view.addSubview(card)
        NSLayoutConstraint.activate([
            card.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            card.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            card.topAnchor.constraint(equalTo: view.topAnchor),
            card.bottomAnchor.constraint(equalTo: view.bottomAnchor),
        ])
        titleCard = card
    }

    /// Skip: the title card fades away onto the dispatcher's logbook.
    private func skipTitle() {
        guard let card = titleCard else { return }
        titleCard = nil
        UIView.animate(withDuration: 0.5, animations: { card.alpha = 0 }) { _ in card.removeFromSuperview() }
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
        if !paperwork.isOpen && !paused { paperwork.open() }
    }

    @objc private func swipedUp() {
        if !paperwork.isOpen && !paused { toggleCrew() }
    }

    /// Menu pauses the run and puts up the Paused card; a click carries on.
    /// Menu again from the card goes to the Apple TV home screen, as tvOS expects,
    /// and the run is still paused on coming back.
    private func setPaused(_ on: Bool) {
        paused = on
        // Coming back from a pause, the sound is woken too: a long pause can
        // leave the Apple TV's audio asleep.
        if !on { sound.revive(rebuild: false) }
        pauseCard.isHidden = !on
        if on { holds.values.forEach { $0.cancel() }; holds.removeAll() }
    }

    // The crew strip: out and away, walk the couplers, pull the pin.
    private func toggleCrew() {
        if paperwork.isOpen { return }
        crewOpen.toggle()
        strip.isHidden = !crewOpen
        help.isHidden = true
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
            // View again goes back a page; on the list itself, back to the run.
            if paperwork.page != .logbook && paperwork.page != .signIn { paperwork.back() }
        } else {
            paperwork.open()
        }
    }

    /// The Siri Remote's centre and Play/Pause tell a click from a hold: a click
    /// of the centre blows the whistle and holding it throws the switch ahead; a
    /// press of Play/Pause flips the reverser, held or not.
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

    /// Presses that skipped the title card: their ends are dropped too.
    private var titlePresses = Set<UIPress.PressType>()

    override func pressesEnded(_ allPresses: Set<UIPress>, with event: UIPressesEvent?) {
        if allPresses.contains(where: { titlePresses.remove($0.type) != nil }) { return }
        // The ends of the gamepad's echoes are dropped with their beginnings.
        // So are any others the pad made: a press whose start was missed must not
        // turn the view on its own.
        let presses = allPresses.filter { echoed.remove($0.type) == nil && !($0.key == nil && input.isEcho($0.type)) }
        if presses.isEmpty { return }
        if paperwork.isOpen || presses.contains(where: { $0.type == .menu && paperworkJustClosed }) { return }
        if paused {
            // Only Menu goes on, to the home screen; the click that carried on is spent.
            if presses.contains(where: { kind($0) == .menu }) { super.pressesEnded(presses, with: event) }
            return
        }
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

    // Siri Remote clicks and arrow keys. Menu pauses; Menu again from the Paused card leaves the app.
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
        // The space bar is the brake (Input reads it held); the simulator also
        // sends it as Play/Pause, which would flip the reverser as well.
        case .keyboardSpacebar: return .pageDown
        default: return press.type
        }
    }

    /// Menu that closed the paperwork is not also the Menu that leaves the app.
    private var paperworkJustClosed = false

    /// Presses that were the gamepad's echo when they began, so their ends are dropped too.
    private var echoed = Set<UIPress.PressType>()

    override func pressesBegan(_ presses: Set<UIPress>, with event: UIPressesEvent?) {
        // Any press, the remote's or the pad's, skips the title card and does nothing else.
        if titleCard != nil {
            titlePresses.formUnion(presses.map(\.type))
            skipTitle()
            return
        }
        if paperwork.isOpen {
            // The pad's echoes work the paperwork, all but its own Menu button,
            // which brings up the waybills instead.
            presses.forEach { press in
                if press.key == nil && press.type == .menu && input.menuButtonEcho { return }
                paperwork.handle(kind(press))
            }
            paperworkJustClosed = !paperwork.isOpen
            return
        }
        paperworkJustClosed = false
        // A gamepad stick or button passed on as a remote press: the pad has
        // already done its own job, so the press is dropped.
        let real = presses.filter { press in
            guard press.key == nil, input.isEcho(press.type) else { return true }
            echoed.insert(press.type)
            return false
        }
        if real.isEmpty { return }
        if paused {
            if real.contains(where: { kind($0) == .menu }) {
                super.pressesBegan(real, with: event)
            } else if real.contains(where: { kind($0) == .select || kind($0) == .playPause }) {
                setPaused(false)
                flash("Carrying on")
            }
            return
        }
        var handled = false
        // With the crew strip out, left and right walk the couplers, a click pulls
        // the pin and Menu puts the strip away; the throttle and reverser still work.
        if crewOpen {
            for press in real {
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
        for press in real {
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
                if !input.gamepadEcho { startHold(.playPause) { [weak self] in self?.input.flipReverser() } }
                handled = true
            case .menu:
                setPaused(true)
                paperworkJustClosed = true
                handled = true
            default: break
            }
        }
        if !handled { super.pressesBegan(real, with: event) }
    }

    private func buildScene() {
        let started = Date()
        defer { NSLog("Scene built in %.2f s", Date().timeIntervalSince(started)) }
        scene.background.contents = Toon.srgb(Toon.skyHex)
        scene.rootNode.addChildNode(lightRig)
        Paint.dress(for: core.tripDay().season)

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
        dressSky()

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
        scene.rootNode.addChildNode(smoke.node)
        scene.rootNode.addChildNode(overhead)
        scene.rootNode.addChildNode(pointCam)
        scene.rootNode.addChildNode(switchCam)
        [wholeCam, cabooseCam, linesideCam].forEach { scene.rootNode.addChildNode($0) }
    }

    /// Painterly: sun and sky light, the graded sky, the hazy ridges, and the snow
    /// in the air when it is falling.
    private func dressSky() {
        lightRig.childNodes.forEach { $0.removeFromParentNode() }
        hills.removeFromParentNode()
        flakes?.removeFromParentNode()
        flakes = nil
        if line?.painterly == true {
            sun = Paint.light(scene, on: lightRig)
            hills = Paint.ridges()
            if Paint.season == .snowing {
                let snow = Paint.snowfall()
                flakes = snow
                scene.rootNode.addChildNode(snow)
            }
        } else {
            hills = hillsNode()
        }
        scene.rootNode.addChildNode(hills)
    }

    /// A new trip's day: the branch is dressed for it, and laid afresh when the
    /// season turns. The old line is let go before the new one is loaded, since
    /// the Apple TV has not the memory for both.
    private func dressForDay() {
        let day = core.tripDay()
        guard day.season != Paint.season else { return }
        let turned = (day.season == .summer) != (Paint.season == .summer)
        Paint.dress(for: day.season)
        guard turned else { return dressSky() }
        line?.root.removeFromParentNode()
        line = nil
        laying = true
        let started = Date()
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            let new = autoreleasepool { () -> LineScene? in
                LineScene.forget()
                return LineScene()
            }
            NSLog("Dressed for %@ in %.2f s", "\(day.season)", Date().timeIntervalSince(started))
            guard let self else { return }
            self.layingLock.lock()
            self.laid = (true, new)
            self.layingLock.unlock()
        }
    }

    /// The new season's line, once it is laid: put it down and take the card away.
    private func finishLaying() {
        layingLock.lock()
        let (done, new) = laid
        laid = (false, nil)
        layingLock.unlock()
        guard done else { return }
        line = new
        if let new { scene.rootNode.addChildNode(new.root) }
        new?.show(core.turnouts())
        hooksShown = "-"
        dressSky()
        laying = false
        DispatchQueue.main.async {
            UIView.animate(withDuration: 0.8, delay: 0.5, options: []) { self.dayCard.alpha = 0 }
        }
    }

    /// A new trip has been made up: cover the view with its date while the branch
    /// is dressed, if the season turns.
    private func openDay() {
        let day = core.tripDay()
        if (day.season == .summer) != (Paint.season == .summer) {
            dayCard.text = day.words.isEmpty ? "A summer day, 1949" : day.words
            dayCard.alpha = 1
        }
        // the card goes up first, then the work begins
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) { self.newDay = true }
    }

    /// The January date of a winter trip, to follow word of a new run.
    private func dayWords() -> String {
        let words = core.tripDay().words
        return words.isEmpty ? "" : "\n" + words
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
        // The near plane 1 ft out, not 6 in: depth is shared out from it, so the
        // far ground and track stop fighting each other and shimmering.
        c.zNear = 1.0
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
            rigBase[ObjectIdentifier(cam)] = (SIMD3(eye.x, eye.y, eye.z), SIMD3(at.x, at.y, at.z))
            return cam
        }
        let chase = rig(eye: SCNVector3(34, 15, 38), at: SCNVector3(-4, 6.5, 0), fov: 50)
        let engineer = rig(eye: SCNVector3(-16.5, 14.6, 6.8), at: SCNVector3(66, 7.5, 3.4), fov: 62)
        let fireman = rig(eye: SCNVector3(-16.5, 14.6, -6.8), at: SCNVector3(66, 7.5, -3.4), fov: 62)
        // The same seats, turned to look back along the train.
        let engineerBack = rig(eye: SCNVector3(-15, 15, 7.6), at: SCNVector3(-110, 6, 0.5), fov: 62)
        let firemanBack = rig(eye: SCNVector3(-15, 15, -7.6), at: SCNVector3(-110, 6, -0.5), fov: 62)
        wholeCam.camera = camera(fov: 40)
        cabooseCam.camera = camera(fov: 55)
        linesideCam.camera = camera(fov: 45)

        // Overhead: high above, following the engine.
        overhead.camera = camera(fov: 45)
        overhead.constraints = [look(at: loco)]

        // Switch: standing past the next switch ahead, looking back at it.
        switchCam.camera = camera(fov: 55)

        cameras = [("Engine", chase), ("Whole train", wholeCam), ("Engineer", engineer), ("Engineer, looking back", engineerBack),
                   ("Fireman", fireman), ("Fireman, looking back", firemanBack), ("Caboose", cabooseCam), ("Lineside", linesideCam),
                   ("Overhead", overhead), ("Switch", switchCam)]
    }

    /// An eye swung round the point it looks at by the crew's swing, and drawn in
    /// or out; never down below the ground.
    private func swung(_ eye: SIMD3<Float>, round at: SIMD3<Float>) -> SIMD3<Float> {
        let r = eye - at
        let c = cos(yaw), s = sin(yaw)
        var out = at + SIMD3(r.x * c - r.z * s, r.y, r.x * s + r.z * c) * zoom
        out.y = max(out.y, 2.5)
        return out
    }

    /// The height of the ground (or anything standing on it) under a point, found
    /// by dropping a line through the scene; remembered for the last place asked,
    /// so a camera standing still does not ask again.
    private var groundSeen: (at: SIMD2<Float>, y: Float)?
    private func ground(under p: SIMD2<Float>) -> Float {
        if let g = groundSeen, simd_distance(g.at, p) < 8 { return g.y }
        let hits = scene.rootNode.hitTestWithSegment(from: SCNVector3(p.x, 3000, p.y), to: SCNVector3(p.x, -300, p.y),
                                                     options: [SCNHitTestOption.searchMode.rawValue: SCNHitTestSearchMode.closest.rawValue,
                                                               SCNHitTestOption.ignoreHiddenNodes.rawValue: true])
        let y = hits.first.map { Float($0.worldCoordinates.y) } ?? 0
        groundSeen = (p, y)
        return y
    }

    /// An eye kept a little above whatever is under it.
    private func clear(_ eye: SIMD3<Float>, by lift: Float = 12) -> SIMD3<Float> {
        var e = eye
        e.y = max(e.y, ground(under: SIMD2(e.x, e.z)) + lift)
        return e
    }

    /// The engine's last place, for the way it is going.
    private var lastLoco: SIMD2<Float>?

    /// The pad's four view buttons, each with its own views. A button pressed
    /// again goes on to the next of its views; coming from another button's, it
    /// starts at its first, but for Y, which returns to the one last used.
    private static let viewButtons: [String: [String]] = [
        "rear": ["Caboose"],
        "engineer": ["Engineer", "Engineer, looking back"],
        "fireman": ["Fireman", "Fireman, looking back"],
        "other": ["Engine", "Whole train", "Lineside", "Overhead", "Switch"],
    ]
    private var lastOther = "Engine"

    private func chooseView(_ button: String) {
        guard let names = GameViewController.viewButtons[button] else { return }
        let now = cameras[cameraIndex].name
        let want = names.firstIndex(of: now).map { names[($0 + 1) % names.count] } ?? (button == "other" ? lastOther : names[0])
        if let i = cameras.firstIndex(where: { $0.name == want }) { show(camera: i) }
    }

    private func switchCamera(by d: Int) {
        show(camera: (cameraIndex + d + cameras.count) % cameras.count)
    }

    private func show(camera i: Int) {
        cameraIndex = i
        if GameViewController.viewButtons["other"]?.contains(cameras[i].name) == true { lastOther = cameras[i].name }
        scnView.pointOfView = cameras[cameraIndex].node
        let node = cameras[cameraIndex].node
        // A new view starts as it is set; the swing belongs to the view it was made in.
        yaw = 0
        zoom = 1
        linesideAt = nil
        flash(node === switchCam
              ? (ahead == nil ? "Switch view: no switch ahead" : "Switch view: the next switch ahead")
              : node === linesideCam
              ? "Lineside view"
              : "\(cameras[cameraIndex].name) view · hold LB and use the right stick to swing it")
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
        dayCard.font = .systemFont(ofSize: 54, weight: .semibold)
        dayCard.textColor = .white
        dayCard.backgroundColor = .black
        dayCard.textAlignment = .center
        dayCard.alpha = 0
        dayCard.frame = view.bounds
        dayCard.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(dayCard)
        for (label, size) in [(note, CGFloat(34)), (help, 24)] {
            label.font = .monospacedDigitSystemFont(ofSize: size, weight: .semibold)
            label.textColor = .white
            label.shadowColor = UIColor(white: 0, alpha: 0.7)
            label.shadowOffset = CGSize(width: 2, height: 2)
            label.numberOfLines = 0
            label.translatesAutoresizingMaskIntoConstraints = false
            view.addSubview(label)
        }
        // The controls are listed in the Controls document, not across the view.
        help.text = ""
        help.isHidden = true
        help.textColor = UIColor(white: 1, alpha: 0.85)
        // Two small badges in the top corners: the speed, direction, throttle
        // and brake on the left; the trip score and the branch clock on the right.
        for b in [hud, badge] {
            b.font = .monospacedDigitSystemFont(ofSize: 40, weight: .bold)
            b.textColor = UIColor(red: 0.13, green: 0.10, blue: 0.06, alpha: 1)
            b.backgroundColor = UIColor(red: 0.96, green: 0.90, blue: 0.74, alpha: 0.92)
            b.textAlignment = .center
            b.numberOfLines = 2
            b.adjustsFontSizeToFitWidth = true
            b.minimumScaleFactor = 0.7
            b.layer.cornerRadius = 18
            b.layer.borderWidth = 4
            b.layer.borderColor = UIColor(red: 0.45, green: 0.12, blue: 0.08, alpha: 1).cgColor
            b.clipsToBounds = true
            b.translatesAutoresizingMaskIntoConstraints = false
            view.addSubview(b)
        }
        work.numberOfLines = 0
        work.preferredMaxLayoutWidth = 536
        work.backgroundColor = UIColor(red: 0.96, green: 0.90, blue: 0.74, alpha: 0.92)
        work.layer.cornerRadius = 14
        work.layer.borderWidth = 3
        work.layer.borderColor = UIColor(red: 0.45, green: 0.12, blue: 0.08, alpha: 1).cgColor
        work.clipsToBounds = true
        work.isHidden = true
        work.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(work)
        switchCard.numberOfLines = 0
        switchCard.backgroundColor = UIColor(red: 0.96, green: 0.90, blue: 0.74, alpha: 0.92)
        switchCard.layer.cornerRadius = 14
        switchCard.layer.borderWidth = 3
        switchCard.layer.borderColor = UIColor(red: 0.45, green: 0.12, blue: 0.08, alpha: 1).cgColor
        switchCard.clipsToBounds = true
        switchCard.isHidden = true
        switchCard.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(switchCard)
        extraCard.numberOfLines = 0
        extraCard.font = UIFont.systemFont(ofSize: 26, weight: .semibold)
        extraCard.textColor = UIColor(red: 1.0, green: 0.86, blue: 0.55, alpha: 1)
        extraCard.backgroundColor = UIColor(white: 0, alpha: 0.78)
        extraCard.layer.cornerRadius = 12
        extraCard.clipsToBounds = true
        extraCard.isHidden = true
        extraCard.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(extraCard)
        let pt = NSMutableAttributedString(string: "PAUSED\n", attributes: [.font: UIFont.systemFont(ofSize: 64, weight: .heavy), .foregroundColor: UIColor(red: 0.45, green: 0.12, blue: 0.08, alpha: 1)])
        pt.append(NSAttributedString(string: "The train, the clock and the other train are all held.\nClick the centre (or Play/Pause, A, Return) to carry on.\nMenu again goes to the Apple TV home screen; the run waits here.",
                                     attributes: [.font: UIFont.systemFont(ofSize: 28, weight: .medium), .foregroundColor: UIColor(red: 0.13, green: 0.10, blue: 0.06, alpha: 1)]))
        pauseCard.attributedText = pt
        pauseCard.numberOfLines = 0
        pauseCard.textAlignment = .center
        pauseCard.backgroundColor = UIColor(red: 0.96, green: 0.90, blue: 0.74, alpha: 0.95)
        pauseCard.layer.cornerRadius = 22
        pauseCard.layer.borderWidth = 5
        pauseCard.layer.borderColor = UIColor(red: 0.45, green: 0.12, blue: 0.08, alpha: 1).cgColor
        pauseCard.clipsToBounds = true
        pauseCard.isHidden = true
        pauseCard.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(strip)
        NSLayoutConstraint.activate([
            work.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 24),
            work.topAnchor.constraint(equalTo: view.topAnchor, constant: 174),
            work.widthAnchor.constraint(lessThanOrEqualToConstant: 580),
            switchCard.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -24),
            switchCard.bottomAnchor.constraint(equalTo: view.bottomAnchor, constant: -200),
            switchCard.widthAnchor.constraint(lessThanOrEqualToConstant: 620),
            extraCard.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 24),
            extraCard.bottomAnchor.constraint(equalTo: view.bottomAnchor, constant: -200),
            extraCard.widthAnchor.constraint(lessThanOrEqualToConstant: 820),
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
            badge.widthAnchor.constraint(equalToConstant: 400),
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

    /// The crew has put the job list away (LB); and whether there is one to show.
    private var jobsAway = false
    private var workEmpty = true

    private func showWork(_ n: (station: String, industry: String, lines: [String])) {
        workEmpty = n.station.isEmpty
        guard !workEmpty else { work.isHidden = true; return }
        let ink = UIColor(red: 0.13, green: 0.10, blue: 0.06, alpha: 1)
        let t = NSMutableAttributedString()
        func add(_ s: String, _ font: UIFont, _ color: UIColor = ink) {
            t.append(NSAttributedString(string: s, attributes: [.font: font, .foregroundColor: color]))
        }
        add(n.industry.isEmpty ? "\(n.station)\n" : "\(n.station) · \(n.industry)\n", .systemFont(ofSize: 24, weight: .bold))
        if n.lines.isEmpty {
            add("No work on the waybills here.", .systemFont(ofSize: 22))
        } else {
            add(n.lines.joined(separator: "\n"), .systemFont(ofSize: 22, weight: .medium))
        }
        work.attributedText = t
        work.isHidden = jobsAway
    }

    /// The last points of a trip stay up this long before the logbook opens over them.
    private static let finalHold: TimeInterval = 8.5

    /// One point event: a burst that holds a moment, then fades. The `last` ones
    /// of a trip are all shown, and for longer.
    private func burst(_ points: Int, _ label: String, last: Bool = false) {
        let good = points >= 0
        let b = PaddedLabel()
        b.text = "\(good ? "+" : "")\(points)  \(label)"
        b.font = .systemFont(ofSize: 50, weight: .heavy)
        b.textColor = .white
        b.backgroundColor = good ? UIColor(red: 0.12, green: 0.50, blue: 0.20, alpha: 0.92)
                                 : UIColor(red: 0.70, green: 0.13, blue: 0.10, alpha: 0.92)
        b.layer.cornerRadius = 14
        b.clipsToBounds = true
        b.alpha = 0
        b.transform = CGAffineTransform(scaleX: 0.6, y: 0.6)
        b.adjustsFontSizeToFitWidth = true
        b.minimumScaleFactor = 0.5
        bursts.addArrangedSubview(b)
        b.widthAnchor.constraint(lessThanOrEqualTo: view.widthAnchor, constant: -180).isActive = true
        while bursts.arrangedSubviews.count > (last ? 9 : 4) { bursts.arrangedSubviews.first?.removeFromSuperview() }
        UIView.animate(withDuration: 0.25, delay: 0, usingSpringWithDamping: 0.55, initialSpringVelocity: 0.8) {
            b.alpha = 1
            b.transform = .identity
        }
        UIView.animate(withDuration: 0.8, delay: last ? 7.7 : 6.0) { b.alpha = 0 } completion: { _ in b.removeFromSuperview() }
    }

    func renderer(_ renderer: SCNSceneRenderer, updateAtTime time: TimeInterval) {
        let dt = last == 0 ? 0 : min(0.1, time - last)
        last = time
        let (throttle, brake) = input.poll(dt: paused ? 0 : Float(dt))
        if laying { finishLaying() }
        if laying { return }
        if newDay {
            newDay = false
            dressForDay()
            if laying { return }
        }

        if let how = pendingLine {
            pendingLine = nil
            // Switches are worked only from the cab and the caboose, and the one
            // worked is the one in view, whichever way the train is going.
            if let look = switchLook, look != "travel" {
                let done = how == "throw" ? core.throwAhead(look: look, reverser: input.reverser)
                                          : core.lineAhead(look: look, reverser: input.reverser, hand: how)
                if let t = done, t.lined == "fouled" {
                    flash("Equipment is standing on the points: back clear before throwing it")
                } else if let t = done {
                    line?.show(core.turnouts())
                    workTick = -1
                    switchShown = ""
                    flash("Switch thrown: lined for \(t.lined == "siding" ? "the turnout" : "the straight track")")
                } else {
                    flash(look == "front" ? "No switch ahead of the engine" : "No switch in view behind")
                }
            } else {
                flash("Switches are worked from the Engineer, Fireman or Caboose views")
            }
        }

        // The run stands still while the paperwork is up.
        let held = (paperwork.isOpen && paperwork.page != .logbook) || paused
        let p = core.step(dt: held ? 0 : dt, throttle: Double(throttle) * 100, brake: Double(brake) * 100, reverser: input.reverser)
        if p.tripDone && !logbookShown {
            logbookShown = true
            let report = core.tripReport()
            // The next game opens running the other way.
            UserDefaults.standard.set((report["dir"] as? String) == "west" ? "east" : "west", forKey: Core.nextLegKey)
            let hold = p.events.isEmpty ? 0 : GameViewController.finalHold
            DispatchQueue.main.async {
                // Kept at once, so nothing is lost if the app is closed meanwhile.
                self.paperwork.postLogbook(report)
                let page = DispatchWorkItem { [weak self] in
                    guard let self else { return }
                    self.logbookWaiting = nil
                    self.paperwork.openLogbook(report)
                    // Not a point lost all trip: the Perfect Game card goes up over the logbook.
                    if (report["perfect"] as? Bool) == true {
                        self.showTitle(perfect: true, score: (report["score"] as? NSNumber)?.intValue ?? 0)
                    }
                }
                self.logbookWaiting = page
                DispatchQueue.main.asyncAfter(deadline: .now() + hold, execute: page)
            }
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
        // A train order taken off the hook is opened at once.
        if p.openOrders {
            DispatchQueue.main.async {
                if !self.paperwork.isOpen && !self.paused { self.paperwork.open(.orders) }
            }
        }
        // The work extra heard as it comes by: its whistle, and its engine louder
        // the nearer it is, a murmur while it stands.
        for _ in p.extraSounds { sound.extraWhistle(volume: 0.9) }
        var extraLoud: Float = 0
        if !paused, p.extraNear >= 0, p.extraNear < 1500 {
            let v = Float(pow((1500 - p.extraNear) / 1500, 2) * 0.9)
            extraLoud = abs(p.extraMph) > 1 ? v : 0
        }
        sound.extraRumble(volume: extraLoud)
        let extraText = p.extra
        syncModels()
        // The strip stays up under the papers too, so the crew can read a
        // waybill with the train in front of them.
        let paperUp = paperwork.isOpen && paperwork.page != .logbook && paperwork.page != .signIn
        let stripOut = crewOpen || paperUp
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
        // The dispatcher's box, told where the train stands several times a second.
        if time - boxAt >= 0.2, box.isUp, let state = core.boxState(paused: held) {
            boxAt = time
            box.send(state)
        }
        var workNote: (station: String, industry: String, lines: [String])?
        if workTick % 15 == 0 || !p.happened.isEmpty {
            showSpots(core.spots())
            let n = core.stationNote()
            let sig = ([n.station] + n.lines).joined(separator: "|")
            if sig != workShown { workShown = sig; workNote = n }
        }
        // The next switch ahead, looked at several times a second.
        var switchText: NSAttributedString??
        if workTick % 5 == 0 {
            ahead = switchLook.flatMap { core.switchAhead(look: $0, reverser: input.reverser) }
            let near = ahead.flatMap { $0.feet <= SwitchCard.showWithin ? $0 : nil }
            let sig = near.map { "\($0.id)|\($0.lined)|\($0.passage)|\($0.on)|\($0.fouled)|\(SwitchCard.feetText($0.feet))" } ?? ""
            if sig != switchShown { switchShown = sig; switchText = .some(near.map(SwitchCard.text)) }
        }
        let engineOn = p.moving && !paused
        let inYard = p.inYard
        let mph = p.mph, rate = p.timeScale
        let clacks = p.clacks
        let open = throttle
        let score = p.score
        let tripDone = p.tripDone
        // Smoke from the stack: a lazy wisp standing, harder working with speed
        // and throttle. The exported engine's stack, or the stand-in's.
        let stackAt = pieces.isEmpty ? SCNVector3(21.5, 15.4, 0) : SCNVector3(8.7, 16.2, 0)
        smoke.update(at: loco.presentation.convertPosition(stackAt, to: nil), mph: abs(mph), throttle: Double(open), paused: paused)
        // The milepost the engine stands at; the rate shows for itself.
        let clock = p.clockText + String(format: " · MP %.2f", p.mp)

        if pieces.isEmpty {
            loco.position = SCNVector3(Float(p.x), 0.62, Float(p.z))
            loco.eulerAngles.y = Float(atan2(-p.hz, p.hx))
        } else {
            let at = core.poses(pieces.map { ($0.unit, $0.piece.offset, $0.piece.half) })
            for (entry, pose) in zip(pieces, at) {
                entry.model.place(entry.piece, x: pose.x, z: pose.z, yaw: pose.yaw)
            }
        }
        if var f = fly, f.path.count > 2 {
            f.at += f.speed * Float(dt) / 20
            if f.at >= Float(f.path.count - 2) { f.at = 0 }
            fly = f
            let i = Int(f.at)
            let a = f.path[i], b = f.path[min(i + 10, f.path.count - 1)]
            f.cam.position = SCNVector3(a.x, 14, a.y)
            f.cam.look(at: SCNVector3(b.x, 8, b.y))
            if scnView.pointOfView !== f.cam { scnView.pointOfView = f.cam }
        }
        // The hills keep their distance round whichever camera is looking.
        if let eye = scnView.pointOfView?.presentation.worldPosition {
            hills.position = SCNVector3(eye.x, 0, eye.z)
            flakes?.position = eye
            line?.update(eye: SIMD2(eye.x, eye.z))
            // shadows centred a little ahead of the camera, round the train
            if let sun { Paint.follow(sun, to: simd_mix(SIMD3(eye.x, 0, eye.z), loco.presentation.simdWorldPosition, SIMD3(repeating: 0.7))) }
        }
        // The swing: the right stick turns the view round what it looks at and
        // draws it in or out.
        let l = input.look()
        yaw += l.x * Float(dt) * 1.4
        zoom = min(4, max(0.25, zoom * exp(-l.y * Float(dt) * 1.2)))
        let pov = scnView.pointOfView
        let here = SIMD2(Float(p.x), Float(p.z))
        let engine = SIMD3(here.x, 0, here.y)
        // The way the train is going, for the lineside camera.
        if abs(p.mph) > 0.3, let last = lastLoco, simd_length(here - last) > 0.01 {
            travel = simd_normalize(here - last)
        } else if abs(p.mph) <= 0.3 {
            let m = loco.presentation.simdWorldTransform
            let f = SIMD2(m.columns.0.x, m.columns.0.z)
            if simd_length(f) > 0.1 { travel = simd_normalize(f) * Float(input.reverser >= 0 ? 1 : -1) }
        }
        lastLoco = here
        if let pov, let base = rigBase[ObjectIdentifier(pov)] {
            pov.simdPosition = swung(base.eye, round: base.at)
        }
        // Shoving: the Engineer and Fireman views ride the front of the foremost
        // car, on their own sides, looking on down the rails ahead of it.
        let chosen = cameras.indices.contains(cameraIndex) ? cameras[cameraIndex] : nil
        let cabSide: Float? = chosen?.name == "Engineer" ? 1 : chosen?.name == "Fireman" ? -1 : nil
        if fly == nil, let cabSide, let chosen, let point = core.pointView() {
            let side = SIMD2(-point.facing.y, point.facing.x) * cabSide
            let eye = point.at - point.facing * 4 + side * 4.5
            let at = point.at + point.facing * 120 + side * 1.5
            let look = SIMD3(at.x, 6.5, at.y)
            pointCam.simdPosition = swung(SIMD3(eye.x, 12.5, eye.y), round: look)
            pointCam.simdLook(at: look, up: SIMD3(0, 1, 0), localFront: SIMD3(0, 0, -1))
            if scnView.pointOfView !== pointCam {
                pointCam.camera = chosen.node.camera
                scnView.pointOfView = pointCam
            }
        } else if scnView.pointOfView === pointCam, let chosen {
            scnView.pointOfView = chosen.node
        }
        let overheadEye = SIMD3(here.x - 180, 520, here.y + 260)
        overhead.simdPosition = pov === overhead ? clear(swung(overheadEye, round: engine), by: 40) : overheadEye
        if pov === wholeCam, let t = core.trainSpan() {
            // Off to the engineer's side, far enough back to take in the whole train.
            let m = loco.presentation.simdWorldTransform
            var side = SIMD2(m.columns.2.x, m.columns.2.z)
            side = simd_length(side) > 0.1 ? simd_normalize(side) : SIMD2(0, 1)
            let back = max(120, t.span * 1.03)
            let at = SIMD3(t.mid.x, 6, t.mid.y)
            let eye = SIMD3(t.mid.x + side.x * back, max(55, back * 0.3), t.mid.y + side.y * back)
            wholeCam.simdPosition = clear(swung(eye, round: at), by: 25)
            wholeCam.simdLook(at: at, up: SIMD3(0, 1, 0), localFront: SIMD3(0, 0, -1))
        }
        if pov === cabooseCam, let t = core.trainSpan() {
            // On the far end of the train, looking back down the rails away from it.
            let at = SIMD3(t.end.x + t.away.x * 220, 6, t.end.y + t.away.y * 220)
            let eye = SIMD3(t.end.x + t.away.x * 8, 11, t.end.y + t.away.y * 8)
            cabooseCam.simdPosition = clear(swung(eye, round: at), by: 4)
            cabooseCam.simdLook(at: at, up: SIMD3(0, 1, 0), localFront: SIMD3(0, 0, -1))
        }
        if pov === linesideCam {
            // A spot beside the line ahead; once the train is well past, a new one.
            let side = SIMD2(travel.y, -travel.x)
            if let at = linesideAt, simd_dot(at - here, travel) > -260, simd_length(at - here) < 900 {
            } else {
                linesideAt = here + travel * 320 + side * 32
            }
            if let at = linesideAt {
                linesideCam.simdPosition = clear(SIMD3(at.x, 7, at.y), by: 6)
                linesideCam.simdLook(at: SIMD3(here.x, 8, here.y), up: SIMD3(0, 1, 0), localFront: SIMD3(0, 0, -1))
            }
        }
        if scnView.pointOfView === switchCam, let a = ahead {
            // Past the points and a little out beyond the stand, at eye height,
            // looking back along the rails the train is coming on.
            var away = a.stand - a.rails
            if simd_length(away) < 0.1 { away = SIMD2(-a.back.y, a.back.x) }
            away = simd_normalize(away)
            let eye = a.stand + away * 12 - a.back * 38
            let at = a.rails + a.back * 25
            let look = SIMD3(at.x, 4.0, at.y)
            switchCam.simdPosition = swung(SIMD3(eye.x, 7.5, eye.y), round: look)
            switchCam.simdLook(at: look, up: SIMD3(0, 1, 0), localFront: SIMD3(0, 0, -1))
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
            events.forEach { self.burst($0.points, $0.label, last: tripDone) }
            self.sound.engine(on: engineOn, inYard: inYard, mph: mph, throttle: open, timeScale: rate)
            if engineOn { clacks.forEach { self.sound.clack(gap: $0.gap, gain: Float($0.gain)) } }
            self.strip.isHidden = !stripOut
            self.strip.showsHint = !paperUp
            if let crew { self.strip.show(crew) }
            if let workNote { self.showWork(workNote) }
            if let switchText {
                self.switchCard.attributedText = switchText
                self.switchCard.isHidden = switchText == nil
            }
            if self.extraCard.text != extraText {
                self.extraCard.text = extraText
                self.extraCard.isHidden = extraText.isEmpty
            }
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

/// The words on the switch card: which switch is next, how far, how it is lined,
/// and the hand the siding leaves on.
enum SwitchCard {
    /// The card comes up a quarter mile out.
    static let showWithin = 1320.0

    static func feetText(_ ft: Double) -> String {
        ft < 100 ? "\(Int((ft / 10).rounded()) * 10) ft" : "\(Int((ft / 25).rounded()) * 25) ft"
    }

    static func text(_ a: Core.SwitchAhead) -> NSAttributedString {
        let ink = UIColor(red: 0.13, green: 0.10, blue: 0.06, alpha: 1)
        let green = UIColor(red: 0.18, green: 0.55, blue: 0.24, alpha: 1)
        let red = UIColor(red: 0.75, green: 0.16, blue: 0.13, alpha: 1)
        let t = NSMutableAttributedString()
        func add(_ s: String, _ font: UIFont, _ color: UIColor = ink) {
            t.append(NSAttributedString(string: s, attributes: [.font: font, .foregroundColor: color]))
        }
        add("SWITCH IN VIEW  ·  \(feetText(a.feet))\n", .systemFont(ofSize: 24, weight: .heavy), UIColor(white: 0.3, alpha: 1))
        add("\(a.name)\n", .systemFont(ofSize: 30, weight: .bold))
        let bold = UIFont.systemFont(ofSize: 30, weight: .bold)
        let blue = UIColor(red: 0.12, green: 0.30, blue: 0.62, alpha: 1)
        // What the points will do with the train as they are lined now, from the
        // track it is on: the card never says "main" to a train standing on the siding.
        switch a.passage {
        case "against":
            add("● SET AGAINST YOU\n", bold, red)
            add("Throw it before you reach it, or you'll bump to a stop\n", .systemFont(ofSize: 24, weight: .medium), red)
        case "diverge":
            add("● Lined for the \(a.to.uppercased()): you'll turn off\n", bold, blue)
        case "out":
            add("● Lined for you: out onto the \(a.to.uppercased())\n", bold, green)
        default:
            add("● Lined straight: you stay on the \(a.on.uppercased())\n", bold, green)
        }
        add("You're on the \(a.on)  ·  ", .systemFont(ofSize: 24, weight: .medium))
        add(a.side == "left" ? "◀︎ \(a.other.capitalized) leaves on the left" : "\(a.other.capitalized) leaves on the right ▶︎", .systemFont(ofSize: 24, weight: .medium))
        if a.fouled {
            add("\nEquipment on the points: can't be thrown", UIFont(name: "Georgia-Italic", size: 22) ?? .italicSystemFont(ofSize: 22), red)
        } else {
            add("\nD-pad left / right lines it (remote: hold the centre)", UIFont(name: "Georgia-Italic", size: 22) ?? .italicSystemFont(ofSize: 22), UIColor(white: 0.3, alpha: 1))
        }
        return t
    }
}
