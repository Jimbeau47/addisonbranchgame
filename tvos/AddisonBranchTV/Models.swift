import SceneKit
import ImageIO
import simd

// The browser game's own 3D, exported by tvos/export: a .json manifest of toon
// materials, meshes and moving parts, and a .bin of raw float arrays (positions,
// normals, texture coordinates, and the placements of repeated shapes).
private struct Manifest: Decodable {
    struct Material: Decodable {
        let kind: String
        let color: String
        let side: Int
        let transparent: Bool
        let depthWrite: Bool
        let fog: Bool?
        let map: String?
        let repeat_: [Float]?
        let alphaTest: Float?
        let rough: Float?
        let metal: Float?
        let sway: [Float]?
        let weather: Bool?
        let baked: Bool?
        /// Snow on its upward faces (the winter line): [lo, hi, amount, above].
        let snow: [Float]?
        enum CodingKeys: String, CodingKey {
            case kind, color, side, transparent, depthWrite, fog, map, alphaTest, rough, metal, sway, weather, baked, snow
            case repeat_ = "repeat"
        }
    }
    struct Mesh: Decodable {
        let m: Int
        let count: Int
        let at: Int
        let nAt: Int
        let tAt: Int
        let instances: Int?
        let iAt: Int?
        let cAt: Int?
        /// An indexed mesh (the hills): how many indices, and where.
        let idx: Int?
        let idxAt: Int?
        /// Grown only near the camera (grass, full trees, ties), or the card
        /// that stands for a tree beyond that.
        let near: Bool?
        let far: Bool?
        let noShadow: Bool?
    }
    struct Rod: Decodable { let s: Int; let part: String }
    struct Mover: Decodable {
        let parent: [Float]
        let pos: [Float]
        let rot: [Float]
        let scale: [Float]
        let meshes: [Mesh]
        let spin: Float?
        let rod: Rod?
        let stand: String?
        /// A station's train order hook: the white square hangs from it while an
        /// order waits there.
        let hook: String?
    }
    struct Piece: Decodable { let offset: Float; let half: Float; let engine: Bool; let meshes: [Mesh]; let movers: [Mover]; let lamps: [LampMark]? }
    struct Node: Decodable { let matrix: [Float]; let meshes: [Mesh]; let movers: [Mover]; let centre: [Float]? }
    let look: String?
    /// Where this item's own buffer begins, when it shares the summer line's: a
    /// place before it is in line.bin.
    let shared: Int?
    let type: String?
    let materials: [Material]
    let pieces: [Piece]?
    let nodes: [Node]?
    /// The lamps along the line, in world feet.
    let lamps: [LampMark]?
}

private func matrix(_ e: [Float]) -> SCNMatrix4 {
    // three.js stores matrices column by column, translation in 12...14.
    SCNMatrix4(m11: e[0], m12: e[1], m13: e[2], m14: e[3], m21: e[4], m22: e[5], m23: e[6], m24: e[7],
               m31: e[8], m32: e[9], m33: e[10], m34: e[11], m41: e[12], m42: e[13], m43: e[14], m44: e[15])
}

/// One exported item: its manifest, its buffer and its materials.
private final class Asset {
    let manifest: Manifest
    let bin: Data
    /// The summer line's buffer, which the autumn line is drawn from too.
    private let base: Data?
    let materials: [SCNMaterial]
    var painterly: Bool { manifest.look == "painterly" }

    init?(_ name: String) {
        guard let j = Bundle.main.url(forResource: name, withExtension: "json"),
              let b = Bundle.main.url(forResource: name, withExtension: "bin"),
              let jd = try? Data(contentsOf: j),
              let bd = try? Data(contentsOf: b, options: .alwaysMapped),
              let m = try? JSONDecoder().decode(Manifest.self, from: jd) else {
            print("Could not load \(name)")
            return nil
        }
        manifest = m
        bin = bd
        if let n = m.shared {
            guard let u = Bundle.main.url(forResource: "line", withExtension: "bin"),
                  let d = try? Data(contentsOf: u, options: .alwaysMapped), d.count == n else {
                print("\(name) does not match the line it shares")
                return nil
            }
            base = d
        } else {
            base = nil
        }
        Asset.paintedBasics = m.look == "painterly" || m.materials.contains { $0.kind == "paint" }
        materials = m.materials.map(Asset.material)
    }

    /// Whether the units were exported painted: they say so by their materials.
    static func isPainted(_ f: Manifest.Material) -> Bool { f.kind == "paint" }

    private static var images: [String: UIImage] = [:]
    /// Let go of the pictures of the line that was, before another is loaded.
    static func forgetLine() {
        images = images.filter { !($0.key.hasPrefix("tex") || $0.key.hasPrefix("line-") || $0.key.hasPrefix("winter-") || $0.key.hasPrefix("autumn-")) }
    }

    /// The longest side a picture is kept at. The scenery's pictures come at up
    /// to 1024 by 1317; held at full size they took close to half a gigabyte,
    /// twice over on the Apple TV (once read, once for drawing), and with the
    /// rest of the scene ran it out of memory on a long trip. At 640 they take
    /// well under half that, and on the TV across the room look the same.
    static let maxSide = 640

    /// A picture read straight to its kept size, never decoded at full size.
    private static func loadImage(_ url: URL) -> UIImage? {
        guard let src = CGImageSourceCreateWithURL(url as CFURL, nil) else { return nil }
        let opts: [CFString: Any] = [
            kCGImageSourceCreateThumbnailFromImageAlways: true,
            kCGImageSourceCreateThumbnailWithTransform: true,
            kCGImageSourceShouldCacheImmediately: true,
            kCGImageSourceThumbnailMaxPixelSize: maxSide,
        ]
        guard let cg = CGImageSourceCreateThumbnailAtIndex(src, 0, opts as CFDictionary) else { return nil }
        return UIImage(cgImage: cg)
    }
    /// Set while loading a painterly item, so its unlit materials take the haze too.
    static var paintedBasics = false

    private static func material(_ f: Manifest.Material) -> SCNMaterial {
        let image = f.map.flatMap { name -> UIImage? in
            if let i = images[name] { return i }
            guard let url = Bundle.main.url(forResource: name, withExtension: nil),
                  let i = Asset.loadImage(url) else { return nil }
            images[name] = i
            return i
        }
        let m: SCNMaterial
        if f.kind == "paint" || f.baked == true || (f.kind == "basic" && Asset.paintedBasics) {
            m = Paint.material(Toon.hex(f.color), image: image, lit: f.kind == "paint", rough: f.rough ?? 0.9,
                               metal: f.metal ?? 0, cutoff: f.alphaTest ?? 0, sway: f.sway, weather: f.weather ?? false,
                               fog: f.fog ?? true, baked: f.baked ?? false, snowy: f.snow)
        } else {
            m = Toon.material(Toon.hex(f.color), image: image, lit: f.kind == "toon", fog: f.fog ?? true)
        }
        if image != nil {
            m.diffuse.wrapS = .repeat
            m.diffuse.wrapT = .repeat
            m.diffuse.mipFilter = .linear
            m.diffuse.maxAnisotropy = 8
            if let r = f.repeat_, r.count == 2 { m.diffuse.contentsTransform = SCNMatrix4MakeScale(r[0], r[1], 1) }
        }
        switch f.side {
        case 1: m.cullMode = .front
        case 2: m.isDoubleSided = true
        default: break
        }
        if f.transparent && (f.alphaTest ?? 0) == 0 {
            m.blendMode = .alpha
            m.transparencyMode = .aOne
            m.writesToDepthBuffer = f.depthWrite
        }
        return m
    }

    private func bytes(_ at: Int, _ n: Int) -> Data {
        guard let base else { return bin.subdata(in: at..<(at + n)) }
        return at < base.count ? base.subdata(in: at..<(at + n)) : bin.subdata(in: (at - base.count)..<(at - base.count + n))
    }

    private func floats(_ at: Int, _ n: Int) -> [Float] {
        bytes(at, n * 4).withUnsafeBytes { Array($0.bindMemory(to: Float.self)) }
    }

    private static func geometry(_ p: Data, _ n: Data, _ t: Data, _ c: Data? = nil, _ w: Data? = nil, index: Data? = nil,
                                 indices: Int = 0, count: Int, material: SCNMaterial) -> SCNGeometry {
        func src(_ d: Data, _ s: SCNGeometrySource.Semantic, _ c: Int) -> SCNGeometrySource {
            SCNGeometrySource(data: d, semantic: s, vectorCount: count, usesFloatComponents: true,
                              componentsPerVector: c, bytesPerComponent: 4, dataOffset: 0, dataStride: c * 4)
        }
        let el: SCNGeometryElement
        if let index {
            el = SCNGeometryElement(data: index, primitiveType: .triangles, primitiveCount: indices / 3, bytesPerIndex: 4)
        } else {
            let idx = Array(0..<UInt32(count)).withUnsafeBufferPointer { Data(buffer: $0) }
            el = SCNGeometryElement(data: idx, primitiveType: .triangles, primitiveCount: count / 3, bytesPerIndex: 4)
        }
        var sources = [src(p, .vertex, 3), src(n, .normal, 3), src(t, .texcoord, 2)]
        // the second texture channel: each vertex's height above its plant's root, and the plant's phase
        if let w { sources.append(src(w, .texcoord, 2)) }
        if let c { sources.append(src(c, .color, 3)) }
        let g = SCNGeometry(sources: sources, elements: [el])
        g.materials = [material]
        return g
    }

    /// One mesh as a geometry: repeated shapes expanded in place.
    func geometry(_ mesh: Manifest.Mesh) -> SCNGeometry {
        let mat = materials[mesh.m]
        let swaying = manifest.materials[mesh.m].sway != nil
        guard let copies = mesh.instances, let iAt = mesh.iAt else {
            let slice = { (at: Int, n: Int) in self.bytes(at, n) }
            return Asset.geometry(slice(mesh.at, mesh.count * 12), slice(mesh.nAt, mesh.count * 12), slice(mesh.tAt, mesh.count * 8),
                                  mesh.cAt.map { slice($0, mesh.count * 12) }, nil,
                                  index: mesh.idxAt.map { slice($0, (mesh.idx ?? 0) * 4) }, indices: mesh.idx ?? 0,
                                  count: mesh.count, material: mat)
        }
        let p = floats(mesh.at, mesh.count * 3), n = floats(mesh.nAt, mesh.count * 3)
        let t = floats(mesh.tAt, mesh.count * 2), mats = floats(iAt, copies * 16)
        let total = mesh.count * copies
        var P = [Float](repeating: 0, count: total * 3)
        var N = [Float](repeating: 0, count: total * 3)
        var T = [Float](repeating: 0, count: total * 2)
        var W = [Float](repeating: 0, count: swaying ? total * 2 : 0)
        let tints = mesh.cAt.map { floats($0, copies * 3) }
        var C = [Float](repeating: 1, count: tints == nil ? 0 : total * 3)
        if let tints {
            for c in 0..<copies {
                for v in 0..<mesh.count {
                    let k = (c * mesh.count + v) * 3
                    C[k] = tints[c * 3]; C[k + 1] = tints[c * 3 + 1]; C[k + 2] = tints[c * 3 + 2]
                }
            }
        }
        P.withUnsafeMutableBufferPointer { P in
            N.withUnsafeMutableBufferPointer { N in
                T.withUnsafeMutableBufferPointer { T in
                    W.withUnsafeMutableBufferPointer { W in
                        for c in 0..<copies {
                            let b = c * 16
                            let M = simd_float4x4(SIMD4(mats[b], mats[b + 1], mats[b + 2], mats[b + 3]),
                                                  SIMD4(mats[b + 4], mats[b + 5], mats[b + 6], mats[b + 7]),
                                                  SIMD4(mats[b + 8], mats[b + 9], mats[b + 10], mats[b + 11]),
                                                  SIMD4(mats[b + 12], mats[b + 13], mats[b + 14], mats[b + 15]))
                            let NM = simd_float3x3(SIMD3(M.columns.0.x, M.columns.0.y, M.columns.0.z),
                                                   SIMD3(M.columns.1.x, M.columns.1.y, M.columns.1.z),
                                                   SIMD3(M.columns.2.x, M.columns.2.y, M.columns.2.z)).inverse.transpose
                            let root = M.columns.3
                            let phase = root.x * 0.031 + root.z * 0.027
                            let o = c * mesh.count
                            for v in 0..<mesh.count {
                                let q = M * SIMD4(p[v * 3], p[v * 3 + 1], p[v * 3 + 2], 1)
                                let r = simd_normalize(NM * SIMD3(n[v * 3], n[v * 3 + 1], n[v * 3 + 2]))
                                let k = (o + v) * 3
                                P[k] = q.x; P[k + 1] = q.y; P[k + 2] = q.z
                                N[k] = r.x; N[k + 1] = r.y; N[k + 2] = r.z
                                T[(o + v) * 2] = t[v * 2]; T[(o + v) * 2 + 1] = t[v * 2 + 1]
                                if swaying {
                                    W[(o + v) * 2] = q.y - root.y
                                    W[(o + v) * 2 + 1] = phase
                                }
                            }
                        }
                    }
                }
            }
        }
        func data(_ a: [Float]) -> Data { a.withUnsafeBufferPointer { Data(buffer: $0) } }
        return Asset.geometry(data(P), data(N), data(T), tints == nil ? nil : data(C), swaying ? data(W) : nil,
                              count: total, material: mat)
    }

    /// A child node for one mesh.
    func child(_ mesh: Manifest.Mesh) -> SCNNode {
        let child = SCNNode(geometry: geometry(mesh))
        // Lettering is laid on the paint beneath it, so it draws after.
        if materials[mesh.m].blendMode == .alpha { child.renderingOrder = 10 }
        if mesh.noShadow == true { child.castsShadow = false }
        return child
    }

    /// A node holding the meshes, repeated shapes expanded in place (all of
    /// them: the near-only ones too, unless `skipNear`).
    func node(_ meshes: [Manifest.Mesh], skipNear: Bool = false) -> SCNNode {
        let node = SCNNode()
        for mesh in meshes where !(skipNear && mesh.near == true) {
            node.addChildNode(child(mesh))
        }
        return node
    }

    /// A moving part inside the frame it hangs from: (holder, the part).
    func mover(_ m: Manifest.Mover) -> (SCNNode, SCNNode) {
        let holder = SCNNode()
        holder.transform = matrix(m.parent)
        let part = node(m.meshes)
        part.position = SCNVector3(m.pos[0], m.pos[1], m.pos[2])
        part.eulerAngles = SCNVector3(m.rot[0], m.rot[1], m.rot[2])
        part.scale = SCNVector3(m.scale[0], m.scale[1], m.scale[2])
        holder.addChildNode(part)
        return (holder, part)
    }
}

/// A unit of equipment: the engine and tender are two pieces, a car is one.
final class UnitModel {
    final class Piece {
        let node: SCNNode
        let offset: Float
        let half: Float
        let engine: Bool
        var spinners: [(node: SCNNode, r: Float)] = []
        var rods: [(node: SCNNode, s: Int, part: String)] = []
        var last: SIMD2<Float>?
        /// Its lamps, for a night trip.
        var lamps: [LampMark] = []
        init(node: SCNNode, offset: Float, half: Float, engine: Bool) {
            self.node = node
            self.offset = offset
            self.half = half
            self.engine = engine
        }

        /// A copy that shares the template's geometry and materials: only the
        /// nodes are new, so a car coming back into view costs no new meshes.
        func copy() -> Piece {
            let n = node.clone()
            let c = Piece(node: n, offset: offset, half: half, engine: engine)
            c.lamps = lamps
            c.spinners = spinners.map { (Piece.follow(Piece.path(to: $0.node, in: node), in: n), $0.r) }
            c.rods = rods.map { (Piece.follow(Piece.path(to: $0.node, in: node), in: n), $0.s, $0.part) }
            return c
        }

        /// The child indices leading from `root` down to `target`.
        private static func path(to target: SCNNode, in root: SCNNode) -> [Int] {
            var out: [Int] = []
            var n = target
            while n !== root, let parent = n.parent, let i = parent.childNodes.firstIndex(of: n) {
                out.insert(i, at: 0)
                n = parent
            }
            return out
        }

        private static func follow(_ path: [Int], in root: SCNNode) -> SCNNode {
            path.reduce(root) { $0.childNodes[$1] }
        }
    }
    let pieces: [Piece]
    /// The drivers' turn, in radians, as the browser keeps it.
    var rot: Float = 0

    /// Each kind of unit is built once from its file; every unit of that kind on
    /// the rails is a copy of it. Building afresh each time a car came into view
    /// (a Rutland freight passing, a station's cars) made new meshes and
    /// materials every time, and the Apple TV ran out of memory over a long run.
    private static var templates: [String: UnitModel] = [:]

    init?(_ name: String) {
        if UnitModel.templates[name] == nil, let t = UnitModel(building: name) { UnitModel.templates[name] = t }
        guard let t = UnitModel.templates[name] else { return nil }
        pieces = t.pieces.map { $0.copy() }
    }

    private init?(building name: String) {
        guard let a = Asset(name), let ps = a.manifest.pieces else { return nil }
        // A car's roof is white in winter; a warm engine's never is.
        if a.manifest.type != "loco" { a.materials.forEach(Paint.outdoors) }
        pieces = ps.map { p in
            let piece = Piece(node: a.node(p.meshes), offset: p.offset, half: p.half, engine: p.engine)
            piece.lamps = p.lamps ?? []
            for m in p.movers {
                let (holder, part) = a.mover(m)
                piece.node.addChildNode(holder)
                if let r = m.spin { piece.spinners.append((part, r)) }
                if let rod = m.rod { piece.rods.append((part, rod.s, rod.part)) }
            }
            return piece
        }
    }

    static let driverR: Float = 2.35

    /// Set a piece down and roll its wheels the distance it moved, as the browser does.
    func place(_ piece: Piece, x: Float, z: Float, yaw: Float) {
        piece.node.position = SCNVector3(x, 0, z)
        piece.node.eulerAngles.y = yaw
        let now = SIMD2(x, z)
        var moved: Float = 0
        if let was = piece.last {
            moved = (now.x - was.x) * cos(yaw) - (now.y - was.y) * sin(yaw)
            if abs(moved) > 30 { moved = 0 }
        } else if piece.engine {
            // standing for the first time, before a wheel has turned
            workRods(piece)
        }
        piece.last = now
        guard moved != 0 else { return }
        for w in piece.spinners { w.node.eulerAngles.z -= moved / w.r }
        if piece.engine {
            rot -= moved / UnitModel.driverR
            workRods(piece)
        }
    }

    // The browser's workRods: crank pins on a 1.0 ft throw, the main rod 9.4 ft
    // to the crosshead on the 3.0 ft guide line, the right side a quarter ahead.
    private func workRods(_ piece: Piece) {
        for r in piece.rods {
            let a = rot + (r.s == 1 ? 0 : .pi / 2)
            let px = 1.0 * cos(a)
            let py = UnitModel.driverR + 1.0 * sin(a)
            let xh = px + sqrt(9.4 * 9.4 - (3.0 - py) * (3.0 - py))
            let n = r.node
            switch r.part {
            case "side": n.position = SCNVector3(px, py, n.position.z)
            case "xh": n.position.x = xh
            case "main":
                n.position = SCNVector3((px + xh) / 2, (py + 3.0) / 2, n.position.z)
                n.eulerAngles.z = atan2(3.0 - py, xh - px)
            case "pr":
                let len = max(0.2, 11.3 - xh)
                n.scale.y = len
                n.position.x = xh + len / 2
            default: break
            }
        }
    }
}

/// The whole line as the browser draws it, in world feet.
final class LineScene {
    let root = SCNNode()
    let painterly: Bool
    private var targets: [String: SCNNode] = [:]
    private var hooks: [String: SCNNode] = [:]
    /// The lamps on the switch stands: green for the main, red for the turnout.
    private var standLamps: [String: (green: SCNNode, red: SCNNode)] = [:]

    /// Light the line's lamps for a night trip.
    func light(_ lamps: Lamps) {
        lamps.hang(asset.manifest.lamps ?? [], on: root)
        for (id, target) in targets {
            let pair = ["green", "red"].map { kind -> SCNNode in
                let n = SCNNode()
                let c = target.boundingSphere.center
                n.position = target.convertPosition(c, to: root)
                // the lamp sits on top of the target
                n.position.y += 2.1
                root.addChildNode(n)
                lamps.hang([LampMark(kind: kind, at: [0, 0, 0], dir: [1, 0, 0], down: 0, size: nil)], on: n)
                return n
            }
            standLamps[id] = (pair[0], pair[1])
        }
    }
    func putOut() {
        standLamps.values.forEach { $0.green.removeFromParentNode(); $0.red.removeFromParentNode() }
        standLamps = [:]
    }
    private let green: SCNMaterial
    private let red: SCNMaterial

    /// A half-mile stretch's grass, full trees, ties and plates, grown while the
    /// camera is near it; its trees' far cards stand in while it is not.
    private final class Stretch {
        let centre: SIMD2<Float>
        let meshes: [Manifest.Mesh]
        let far: [SCNNode]
        var grown: SCNNode?
        weak var grownParent: SCNNode?
        var growing = false
        init(centre: SIMD2<Float>, meshes: [Manifest.Mesh], far: [SCNNode]) {
            self.centre = centre
            self.meshes = meshes
            self.far = far
        }
    }
    private let asset: Asset
    private var stretches: [Stretch] = []
    private let grower = DispatchQueue(label: "line.grow", qos: .userInitiated)
    private let lock = NSLock()
    private var ready: [(Stretch, SCNNode)] = []
    static let growWithin: Float = 2400
    static let dropBeyond: Float = 3600

    /// Let go of what the last line was painted with.
    static func forget() { Asset.forgetLine() }

    init?() {
        guard let a = Asset(Paint.lineName) ?? Asset("line"), let nodes = a.manifest.nodes else { return nil }
        asset = a
        painterly = a.painterly
        green = painterly ? Paint.material(0x3d9a4a, rough: 0.6) : Toon.material(0x3d9a4a)
        red = painterly ? Paint.material(0xc9302c, rough: 0.6) : Toon.material(0xc9302c)
        for n in nodes {
            let near = n.meshes.filter { $0.near == true }
            let node: SCNNode
            if let c = n.centre, !near.isEmpty {
                node = SCNNode()
                var far: [SCNNode] = []
                for mesh in n.meshes where mesh.near != true {
                    let child = a.child(mesh)
                    node.addChildNode(child)
                    if mesh.far == true { far.append(child) }
                }
                stretches.append(Stretch(centre: SIMD2(c[0], c[1]), meshes: near, far: far))
                // the stretch keeps its node, so what it grows goes in beside the rest
                stretches.last?.grownParent = node
            } else {
                node = a.node(n.meshes)
            }
            node.transform = matrix(n.matrix)
            root.addChildNode(node)
            for m in n.movers {
                let (holder, part) = a.mover(m)
                root.addChildNode(holder)
                if let id = m.stand { targets[id] = part }
                if let key = m.hook {
                    hooks[key] = part
                    part.isHidden = true
                }
            }
        }
    }

    /// Grow the stretches the camera is near, one at a time off the render
    /// thread, and put away those it has left.
    func update(eye: SIMD2<Float>) {
        if trimSoon {
            trimSoon = false
            trim(eye: eye)
        }
        lock.lock()
        let done = ready
        ready.removeAll()
        lock.unlock()
        for (s, node) in done {
            s.growing = false
            guard simd_distance(s.centre, eye) < LineScene.dropBeyond else { continue }
            s.grownParent?.addChildNode(node)
            s.grown = node
            s.far.forEach { $0.isHidden = true }
        }
        var busy = stretches.contains { $0.growing }
        for s in stretches.sorted(by: { simd_distance($0.centre, eye) < simd_distance($1.centre, eye) }) {
            let d = simd_distance(s.centre, eye)
            if d < LineScene.growWithin, s.grown == nil, !busy {
                busy = true
                s.growing = true
                grower.async { [asset, weak self] in
                    let node = SCNNode()
                    for mesh in s.meshes { node.addChildNode(asset.child(mesh)) }
                    self?.lock.lock()
                    self?.ready.append((s, node))
                    self?.lock.unlock()
                }
            } else if d > LineScene.dropBeyond, let g = s.grown {
                g.removeFromParentNode()
                s.grown = nil
                s.far.forEach { $0.isHidden = false }
            }
        }
    }

    /// Low on memory: put away every grown stretch but those right about the
    /// camera, now rather than when it has gone a long way past them.
    /// Set from the main thread on a memory warning; done at the next frame.
    var trimSoon = false
    private func trim(eye: SIMD2<Float>) {
        for s in stretches where s.grown != nil && simd_distance(s.centre, eye) > LineScene.growWithin {
            s.grown?.removeFromParentNode()
            s.grown = nil
            s.far.forEach { $0.isHidden = false }
        }
    }

    /// Hang the white square on the hooks of the stations holding an order.
    func showHooks(_ keys: [String]) {
        for (key, node) in hooks { node.isHidden = !keys.contains(key) }
    }

    /// Show each stand's target green for the main, red for the siding.
    func show(_ turnouts: [String: String]) {
        for (id, node) in targets {
            let lined = (turnouts[id] ?? "main") == "main"
            let mat = lined ? green : red
            standLamps[id]?.green.isHidden = !lined
            standLamps[id]?.red.isHidden = lined
            node.enumerateHierarchy { n, _ in n.geometry?.materials = [mat] }
        }
    }
}

/// The browser's distant hills: the Adirondacks across the lake to the west,
/// the Green Mountains to the east, kept at their distance round the camera.
func hillsNode() -> SCNNode {
    let hills = SCNNode()
    var seed: Int64 = 7
    func rr() -> Float {
        seed = (seed * 16807) % 2147483647
        return Float(seed) / 2147483647
    }
    let ranges: [(from: Float, to: Float, peaks: Int, tall: (Float, Float), cols: [UInt32])] = [
        (.pi * 0.62, .pi * 1.38, 16, (700, 1300), [0x8ea3ad, 0x98abb3, 0x869ca7]),
        (-.pi * 0.38, .pi * 0.38, 14, (500, 950), [0x9fb3b2, 0xa7b9b7, 0x96aaa9])
    ]
    for r in ranges {
        for i in 0..<r.peaks {
            let a = r.from + (r.to - r.from) * (Float(i) + rr() * 0.8) / Float(r.peaks)
            let h = r.tall.0 + rr() * (r.tall.1 - r.tall.0)
            let cone = SCNCone(topRadius: 0, bottomRadius: CGFloat(h * (1.6 + rr())), height: CGFloat(h))
            cone.radialSegmentCount = 7
            cone.materials = [Toon.material(r.cols[i % 3], fog: false)]
            let m = SCNNode(geometry: cone)
            let dist = 9500 + rr() * 1500
            m.position = SCNVector3(cos(a) * dist, h / 2 - 60, -sin(a) * dist)
            m.eulerAngles.y = rr() * 3
            hills.addChildNode(m)
        }
    }
    return hills
}
