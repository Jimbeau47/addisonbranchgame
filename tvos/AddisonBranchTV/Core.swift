import JavaScriptCore

// The web game's own rules, run in JavaScriptCore. core.js is bundled from the
// repo's src/ by tvos/core (npm run tvos:core), so the physics, the switches and
// the route here are exactly the web game's.
struct Pose {
    var mp = 0.0, mph = 0.0
    var x = 0.0, z = 0.0, hx = 1.0, hz = 0.0
    var track = "main", station = "", yard = ""
    var bang = false, moving = false
    var score = 100, clock = 480.0, timeScale = 1.0
    var clockText = "8:00 AM", leg = "west", tripDone = false
    /// Point events paid this frame: points and what for.
    var events: [(points: Int, label: String)] = []
}

final class Core {
    private let context: JSContext
    private let ab: JSValue

    init() {
        context = JSContext()!
        context.exceptionHandler = { _, error in
            print("core.js error:", error?.toString() ?? "unknown")
        }
        let url = Bundle.main.url(forResource: "core", withExtension: "js")!
        let source = try! String(contentsOf: url, encoding: .utf8)
        context.evaluateScript(source)
        ab = context.objectForKeyedSubscript("AB")
        // A test run can start further down the line: AB_START_MP=5.9
        let startMp = Double(ProcessInfo.processInfo.environment["AB_START_MP"] ?? "") ?? 0
        ab.invokeMethod("init", withArguments: [startMp])
    }

    func step(dt: Double, throttle: Double, brake: Double, reverser: Int) -> Pose {
        guard let r = ab.invokeMethod("step", withArguments: [dt, throttle, brake, reverser]) else { return Pose() }
        func num(_ k: String) -> Double { r.forProperty(k).toDouble() }
        return Pose(
            mp: num("mp"), mph: num("mph"),
            x: num("x"), z: num("z"), hx: num("hx"), hz: num("hz"),
            track: r.forProperty("track").toString(),
            station: r.forProperty("station").toString(),
            yard: r.forProperty("yard").toString(),
            bang: r.forProperty("bang").toBool(),
            moving: r.forProperty("moving").toBool(),
            score: Int(r.forProperty("score").toInt32()),
            clock: num("clock"),
            timeScale: num("timeScale"),
            clockText: r.forProperty("clockText").toString(),
            leg: r.forProperty("leg").toString(),
            tripDone: r.forProperty("tripDone").toBool(),
            events: (r.forProperty("events").toArray() ?? []).compactMap { e in
                guard let e = e as? [String: Any], let pts = e["points"] as? NSNumber else { return nil }
                return (pts.intValue, e["label"] as? String ?? "")
            }
        )
    }

    private func object(_ name: String, _ args: [Any] = []) -> [String: Any] {
        (ab.invokeMethod(name, withArguments: args)?.toDictionary() as? [String: Any]) ?? [:]
    }

    // The paperwork, as the web game has it.
    func timetable() -> [String: Any] { object("timetable") }
    func rulebook() -> [String: Any] { object("rulebook") }
    func scorecard() -> [String: Any] { object("scorecard") }
    func orderSheet() -> [String: Any] { object("orderSheet") }
    func orderBook() -> [[String: Any]] {
        (ab.invokeMethod("orderBook", withArguments: [])?.toArray() as? [[String: Any]]) ?? []
    }
    /// Takes the order on the sheet into the book; returns how many are in it.
    func takeOrder() -> Int { Int(ab.invokeMethod("takeOrder", withArguments: [])?.toInt32() ?? 0) }
    func tripReport() -> [String: Any] { object("tripReport") }
    /// Closes the finished trip and opens the next leg; returns "west" or "east".
    func nextLeg() -> String { ab.invokeMethod("nextLeg", withArguments: [])?.toString() ?? "west" }

    /// The crew pulls the whistle cord; the score's watch reads where.
    func blowWhistle() { ab.invokeMethod("blowWhistle", withArguments: []) }

    /// The run's sound clips by name, as the web game has them.
    func sounds() -> [String: String] {
        (ab.invokeMethod("sounds", withArguments: [])?.toDictionary() as? [String: String]) ?? [:]
    }

    /// Where each piece stands: `list` is (unit index, offset, half) per piece, in
    /// feet; the answer is (x, z, yaw) per piece.
    func poses(_ list: [(unit: Int, offset: Float, half: Float)]) -> [(x: Float, z: Float, yaw: Float)] {
        let flat = list.flatMap { [Double($0.unit), Double($0.offset), Double($0.half)] }
        let out = (ab.invokeMethod("poses", withArguments: [flat])?.toArray() ?? []).compactMap { ($0 as? NSNumber)?.floatValue }
        return stride(from: 0, to: out.count - 2, by: 3).map { (out[$0], out[$0 + 1], out[$0 + 2]) }
    }

    /// How every switch is lined: id to "main" or "siding".
    func turnouts() -> [String: String] {
        (ab.invokeMethod("turnoutStates", withArguments: [])?.toDictionary() as? [String: String]) ?? [:]
    }

    /// Throws the next switch ahead; returns its id and how it is now lined.
    func throwAhead(reverser: Int) -> (id: String, lined: String)? {
        guard let r = ab.invokeMethod("throwAhead", withArguments: [reverser]), r.isObject else { return nil }
        return (r.forProperty("id").toString(), r.forProperty("lined").toString())
    }

    private static func points(_ v: JSValue?) -> [SIMD2<Float>] {
        let flat = (v?.toArray() ?? []).compactMap { ($0 as? NSNumber)?.floatValue }
        return stride(from: 0, to: flat.count - 1, by: 2).map { SIMD2(flat[$0], flat[$0 + 1]) }
    }

    func mainLine(stepFt: Double) -> [SIMD2<Float>] {
        Core.points(ab.invokeMethod("mainLine", withArguments: [stepFt]))
    }

    func sideLines() -> [[SIMD2<Float>]] {
        let lines = ab.invokeMethod("sideLines", withArguments: [])
        let count = Int(lines?.forProperty("length").toInt32() ?? 0)
        return (0..<count).map { Core.points(lines?.atIndex($0)) }
    }

    func stations() -> [(name: String, at: SIMD2<Float>)] {
        let list = ab.invokeMethod("stations", withArguments: [])
        let count = Int(list?.forProperty("length").toInt32() ?? 0)
        return (0..<count).compactMap { i in
            guard let s = list?.atIndex(i) else { return nil }
            return (s.forProperty("name").toString(),
                    SIMD2(Float(s.forProperty("x").toDouble()), Float(s.forProperty("z").toDouble())))
        }
    }
}
