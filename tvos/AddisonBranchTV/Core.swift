import JavaScriptCore

// The web game's own rules, run in JavaScriptCore. core.js is bundled from the
// repo's src/ by tvos/core (npm run tvos:core), so the physics, the switches and
// the route here are exactly the web game's.
struct Pose {
    var mp = 0.0, mph = 0.0
    var x = 0.0, z = 0.0, hx = 1.0, hz = 0.0
    var track = "main", station = "", yard = ""
    var bang = false, moving = false, inYard = false
    var score = 100, clock = 480.0, timeScale = 1.0
    var clockText = "8:00 AM", leg = "west", tripDone = false
    /// Point events paid this frame: points and what for.
    var events: [(points: Int, label: String)] = []
    /// What the train did this frame: "couple", "cut", "impact", "setOut".
    var happened: [String] = []
    /// Word of the extras: coming up to a station, standing, clear of it.
    var notes: [String] = []
    /// The stations whose train order hooks hold an order for the train.
    var hooks: [String] = []
    /// Once the order is in the book: where the work extra is (empty otherwise),
    /// how far it is from the engine in feet (-1 when it is not on the rails),
    /// its speed, and its whistle this frame ("whistle-far", "whistle-near").
    var extra = ""
    var extraNear = -1.0
    var extraMph = 0.0
    var extraSounds: [String] = []
    /// The train was set back at the meeting station for running against its order.
    var setBack = false
    var openOrders = false
    /// Trucks over the points this frame: seconds between their two axles, and how loud.
    var clacks: [(gap: Double, gain: Double)] = []
}

/// The engine's train as the crew strip shows it, and the coupler picked.
struct Crew {
    var units: [(id: String, label: String, engine: Bool)] = []
    /// Each drawbar: its key and the two units it joins.
    var drawbars: [(key: String, a: String, b: String)] = []
    var picked: String?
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
        // Games run end to end in turn: the leg after the last trip finished.
        let leg = ProcessInfo.processInfo.environment["AB_LEG"] ?? UserDefaults.standard.string(forKey: Core.nextLegKey) ?? "west"
        // ...on days of the seasons named, trip by trip: AB_SEASON=winter,summer
        if let names = ProcessInfo.processInfo.environment["AB_SEASON"] { ab.invokeMethod("askSeasons", withArguments: [names]) }
        ab.invokeMethod("init", withArguments: [startMp, leg])
        // ...and with the work extra drawn from a fixed seed, under way at once: AB_EXTRA=4
        if let seed = Int(ProcessInfo.processInfo.environment["AB_EXTRA"] ?? "") {
            print("work extra:", ab.invokeMethod("testWork", withArguments: [seed])?.toString() ?? "")
        }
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
            inYard: r.forProperty("inYard").toBool(),
            score: Int(r.forProperty("score").toInt32()),
            clock: num("clock"),
            timeScale: num("timeScale"),
            clockText: r.forProperty("clockText").toString(),
            leg: r.forProperty("leg").toString(),
            tripDone: r.forProperty("tripDone").toBool(),
            events: (r.forProperty("events").toArray() ?? []).compactMap { e in
                guard let e = e as? [String: Any], let pts = e["points"] as? NSNumber else { return nil }
                return (pts.intValue, e["label"] as? String ?? "")
            },
            happened: (r.forProperty("happened").toArray() as? [String]) ?? [],
            notes: (r.forProperty("notes").toArray() as? [String]) ?? [],
            hooks: (r.forProperty("hooks").toArray() as? [String]) ?? [],
            extra: r.forProperty("extra").toString(),
            extraNear: num("extraNear"),
            extraMph: num("extraMph"),
            extraSounds: (r.forProperty("extraSounds").toArray() as? [String]) ?? [],
            setBack: r.forProperty("setBack").toBool(),
            openOrders: r.forProperty("openOrders").toBool(),
            clacks: (r.forProperty("clacks").toArray() ?? []).compactMap { c in
                guard let c = c as? [String: Any], let g = c["gap"] as? NSNumber, let v = c["gain"] as? NSNumber else { return nil }
                return (g.doubleValue, v.doubleValue)
            }
        )
    }

    private func object(_ name: String, _ args: [Any] = []) -> [String: Any] {
        (ab.invokeMethod(name, withArguments: args)?.toDictionary() as? [String: Any]) ?? [:]
    }

    /// What the dispatcher's box shows now, as one line of JSON.
    func boxState(paused: Bool) -> Data? {
        guard let v = ab.invokeMethod("boxState", withArguments: [paused]),
              let json = context.objectForKeyedSubscript("JSON")?.invokeMethod("stringify", withArguments: [v])?.toString()
        else { return nil }
        return Data((json + "\n").utf8)
    }

    // The paperwork, as the web game has it.
    func timetable() -> [String: Any] { object("timetable") }
    func rulebook() -> [String: Any] { object("rulebook") }
    func stationMaps() -> [String: Any] { object("stationMaps") }
    /// A finished scorecard's station pictures, from the places kept with it.
    func endMaps(_ ends: Any?) -> [String: Any] { object("endMaps", [ends ?? NSNull()]) }
    func scorecard() -> [String: Any] { object("scorecard") }
    func orderSheet() -> [String: Any] { object("orderSheet") }
    func orderBook() -> [[String: Any]] {
        (ab.invokeMethod("orderBook", withArguments: [])?.toArray() as? [[String: Any]]) ?? []
    }
    /// Takes the order on the sheet into the book; returns how many are in it.
    /// Set the rate of time, 1× or 3×; answers the rate set.
    @discardableResult func setRate(_ r: Int) -> Int { Int(ab.invokeMethod("setRate", withArguments: [r])?.toInt32() ?? 1) }
    func tripReport() -> [String: Any] { object("tripReport") }
    /// The position a crew member signs in at, by the pages already carrying their name.
    func rank(trips: [[String: Any]]) -> String {
        ab.invokeMethod("rank", withArguments: [trips])?.toString() ?? "Section Hand"
    }
    /// The waybills, one per car on this leg, in the order they will be worked.
    func waybills() -> [[String: Any]] {
        (ab.invokeMethod("waybills", withArguments: [])?.toArray() as? [[String: Any]]) ?? []
    }
    /// The work the waybills call for in the yard the train is in.
    func stationNote() -> (station: String, industry: String, lines: [String]) {
        let n = object("stationNote")
        return (n["station"] as? String ?? "", n["industry"] as? String ?? "", n["lines"] as? [String] ?? [])
    }
    /// Closes the finished trip and opens the next leg; returns "west" or "east".
    static let nextLegKey = "nextLeg"
    func currentLeg() -> String { ab.invokeMethod("currentLeg", withArguments: [])?.toString() ?? "west" }
    func nextLeg() -> String { ab.invokeMethod("nextLeg", withArguments: [])?.toString() ?? "west" }
    /// Gives up the run unrecorded and makes the same leg up afresh; returns "west" or "east".
    func abandon() -> String { ab.invokeMethod("abandon", withArguments: [])?.toString() ?? "west" }

    /// The trip's day: summer, or a January day with snow lying, perhaps falling;
    /// `words` is the January date, empty in summer.
    func tripDay() -> (season: Paint.Season, words: String) {
        let d = object("tripDay")
        let winter = d["winter"] as? Bool ?? false, snowing = d["snowing"] as? Bool ?? false
        return (snowing ? .snowing : winter ? .winter : .summer, d["words"] as? String ?? "")
    }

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

    /// Everything on the rails to draw, in poses() order: unit id and model name.
    func drawList() -> [(id: String, model: String)] {
        let list = (ab.invokeMethod("drawList", withArguments: [])?.toArray() as? [[String: Any]]) ?? []
        return list.map { ($0["id"] as? String ?? "", $0["model"] as? String ?? "") }
    }

    func crew() -> Crew {
        let d = object("crew")
        let units = (d["units"] as? [[String: Any]] ?? []).map {
            ($0["id"] as? String ?? "", $0["label"] as? String ?? "", ($0["engine"] as? Bool) ?? false)
        }
        let bars = (d["drawbars"] as? [[String: Any]] ?? []).map {
            ($0["key"] as? String ?? "", $0["a"] as? String ?? "", $0["b"] as? String ?? "")
        }
        return Crew(units: units, drawbars: bars, picked: d["picked"] as? String)
    }

    /// Walks the picked coupler along the train: -1 to the front, +1 to the rear.
    func pickCoupler(_ step: Int) { ab.invokeMethod("pickCoupler", withArguments: [step]) }

    /// Pulls the pin at the picked coupler; false if none is picked.
    func cutPicked() -> Bool { ab.invokeMethod("cutPicked", withArguments: [])?.toBool() ?? false }

    /// Where the picked coupler stands in the world.
    func pickedAt() -> SIMD2<Float>? {
        guard let r = ab.invokeMethod("pickedAt", withArguments: []), r.isObject else { return nil }
        return SIMD2(Float(r.forProperty("x").toDouble()), Float(r.forProperty("z").toDouble()))
    }

    /// The engine's own train: its middle and length, its far end, and the way on
    /// beyond that end, away from the engine.
    /// Shoving: the front end of the foremost car ahead of the engine and the way
    /// it faces; nil when nothing is coupled ahead of the engine's nose.
    func pointView() -> (at: SIMD2<Float>, facing: SIMD2<Float>)? {
        guard let r = ab.invokeMethod("pointView", withArguments: []), r.isObject else { return nil }
        func f(_ k: String) -> Float { Float(r.forProperty(k).toDouble()) }
        return (SIMD2(f("x"), f("z")), SIMD2(f("hx"), f("hz")))
    }

    func trainSpan() -> (mid: SIMD2<Float>, span: Float, end: SIMD2<Float>, away: SIMD2<Float>)? {
        guard let r = ab.invokeMethod("trainSpan", withArguments: []), r.isObject else { return nil }
        func f(_ k: String) -> Float { Float(r.forProperty(k).toDouble()) }
        return (SIMD2(f("mx"), f("mz")), f("span"), SIMD2(f("ex"), f("ez")), SIMD2(f("ax"), f("az")))
    }

    /// A spot still to be worked: a car's door, or a depot for the combine.
    struct Spot {
        let key: String
        let depot: Bool
        let label: String
        let at: SIMD2<Float>
        let along: SIMD2<Float>
        let on: Bool
    }

    func spots() -> [Spot] {
        let list = ab.invokeMethod("spots", withArguments: [])
        let count = Int(list?.forProperty("length").toInt32() ?? 0)
        return (0..<count).compactMap { i in
            guard let s = list?.atIndex(i) else { return nil }
            func f(_ k: String) -> Float { Float(s.forProperty(k).toDouble()) }
            return Spot(key: s.forProperty("key").toString(), depot: s.forProperty("kind").toString() == "depot",
                        label: s.forProperty("label").toString(), at: SIMD2(f("x"), f("z")),
                        along: SIMD2(f("tx"), f("tz")), on: s.forProperty("on").toBool())
        }
    }

    /// How every switch is lined: id to "main" or "siding".
    func turnouts() -> [String: String] {
        (ab.invokeMethod("turnoutStates", withArguments: [])?.toDictionary() as? [String: String]) ?? [:]
    }

    /// The next switch ahead of the engine: its name, how far off, how it is
    /// lined, the hand the siding leaves on, and where its stand is.
    struct SwitchAhead {
        let id: String
        let name: String
        let feet: Double
        let lined: String
        let side: String
        /// What it will do with the train as lined: straight, diverge, out, against.
        let passage: String
        /// The track the train is on, and the one it will be on past the points.
        let on: String
        let to: String
        let other: String
        let fouled: Bool
        let stand: SIMD2<Float>
        /// The rails at the points, and the way back along them toward the train.
        let rails: SIMD2<Float>
        let back: SIMD2<Float>
    }

    /// The switch in view: `look` is front, back, tail (the caboose) or travel.
    func switchAhead(look: String, reverser: Int) -> SwitchAhead? {
        guard let r = ab.invokeMethod("switchAhead", withArguments: [look, reverser]), r.isObject else { return nil }
        func f(_ k: String) -> Float { Float(r.forProperty(k).toDouble()) }
        func s(_ k: String) -> String { r.forProperty(k).toString() }
        return SwitchAhead(id: s("id"), name: s("name"),
                           feet: r.forProperty("ft").toDouble(), lined: s("lined"),
                           side: s("side"), passage: s("passage"), on: s("on"), to: s("to"), other: s("other"),
                           fouled: r.forProperty("fouled").toBool(), stand: SIMD2(f("x"), f("z")),
                           rails: SIMD2(f("cx"), f("cz")), back: SIMD2(f("bx"), f("bz")))
    }

    /// Throws the switch in view; returns its id and how it is now lined, or
    /// lined "fouled" when equipment stands on its points.
    func throwAhead(look: String, reverser: Int) -> (id: String, lined: String)? {
        guard let r = ab.invokeMethod("throwAhead", withArguments: [look, reverser]), r.isObject else { return nil }
        if r.forProperty("fouled").toBool() { return (r.forProperty("id").toString(), "fouled") }
        return (r.forProperty("id").toString(), r.forProperty("lined").toString())
    }

    /// Lines the switch in view for the crew's "left" or "right" hand.
    func lineAhead(look: String, reverser: Int, hand: String) -> (id: String, lined: String)? {
        guard let r = ab.invokeMethod("lineAhead", withArguments: [look, reverser, hand]), r.isObject else { return nil }
        if r.forProperty("fouled").toBool() { return (r.forProperty("id").toString(), "fouled") }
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
