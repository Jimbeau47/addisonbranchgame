import SceneKit
import UIKit

// Lamplight for the trips that run at night, as the browser does it
// (src/lib/three3d/night.js): every lamp the export marked gets its glow, the
// lamps' and the car windows' light lies on the ground, and a few real lights are
// handed round to whichever lamps are nearest what the camera looks at.

/// A lamp as the export writes it.
struct LampMark: Decodable {
    let kind: String
    let at: [Float]
    let dir: [Float]
    /// How far below the lamp its light lies on the ground.
    let down: Float
    /// The strip of ground a car's windows light: along it, and across.
    let size: [Float]?
}

final class Lamps {
    private struct Spec {
        let color: UInt32
        var size: Float = 0
        var front = false
        var beam: Float = 0
        var pool: Float = 0
        var near: Float = 0
    }
    private static let specs: [String: Spec] = [
        "headlight": Spec(color: 0xffedc4, size: 8, front: true, beam: 1),
        "backup": Spec(color: 0xffe6b0, size: 4, front: true, beam: 0.6),
        "auto": Spec(color: 0xffe2a0, size: 3, front: true, beam: 0.35),
        "marker": Spec(color: 0xff2a18, size: 2.6, front: true),
        "tail": Spec(color: 0xff3020, size: 1.3, front: true),
        "lantern": Spec(color: 0xff3a22, size: 2.6, near: 0.5),
        "white": Spec(color: 0xffdc98, size: 2.4, near: 0.7),
        "lamp": Spec(color: 0xffc572, size: 3.6, pool: 34, near: 1.6),
        "platform": Spec(color: 0xffbe6a, size: 1.6, pool: 14, near: 0.6),
        "cab": Spec(color: 0xff8a3a, size: 6),
        "coach": Spec(color: 0xffbd68),
        "green": Spec(color: 0x38ff7a, size: 2.4),
        "red": Spec(color: 0xff2a18, size: 2.4),
    ]

    private final class Lamp {
        let spec: Spec
        let kind: String
        weak var parent: SCNNode?
        let at: SIMD3<Float>
        let dir: SIMD3<Float>
        let glow: SCNNode?
        let pool: SCNNode?
        init(_ kind: String, _ spec: Spec, on parent: SCNNode, at: SIMD3<Float>, dir: SIMD3<Float>, glow: SCNNode?, pool: SCNNode?) {
            self.kind = kind; self.spec = spec; self.parent = parent; self.at = at; self.dir = dir; self.glow = glow; self.pool = pool
        }
    }

    private var lamps: [ObjectIdentifier: [Lamp]] = [:]
    private let rig = SCNNode()
    private let near: [SCNNode]
    private let beams: [SCNNode]
    private let lantern = SCNNode()

    /// Two beams and two lamps: with the moon and the sky's light, as many as
    /// SceneKit will let fall on one thing.
    init(in scene: SCNScene) {
        near = (0..<2).map { _ in
            let l = SCNLight()
            l.type = .omni
            l.intensity = 0
            l.attenuationStartDistance = 0
            l.attenuationEndDistance = 75
            l.attenuationFalloffExponent = 2
            let n = SCNNode()
            n.light = l
            return n
        }
        beams = (0..<2).map { _ in
            let l = SCNLight()
            l.type = .spot
            l.intensity = 0
            l.spotInnerAngle = 4
            l.spotOuterAngle = 25
            l.attenuationStartDistance = 20
            l.attenuationEndDistance = 1100
            l.attenuationFalloffExponent = 4
            let n = SCNNode()
            n.light = l
            return n
        }
        (near + beams).forEach(rig.addChildNode)
        rig.addChildNode(lantern)
        lantern.isHidden = true
        scene.rootNode.addChildNode(rig)
        hang([LampMark(kind: "white", at: [0, 0, 0], dir: [1, 0, 0], down: 6, size: nil)], on: lantern)
    }

    private static func soft(_ stops: [(CGFloat, CGFloat)]) -> UIImage {
        let f = UIGraphicsImageRendererFormat()
        f.scale = 1
        return UIGraphicsImageRenderer(size: CGSize(width: 128, height: 128), format: f).image { ctx in
            let colors = stops.map { UIColor(white: $0.1, alpha: 1).cgColor } as CFArray
            let g = CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(), colors: colors, locations: stops.map(\.0))!
            UIColor.black.setFill()
            ctx.fill(CGRect(x: 0, y: 0, width: 128, height: 128))
            ctx.cgContext.drawRadialGradient(g, startCenter: CGPoint(x: 64, y: 64), startRadius: 0, endCenter: CGPoint(x: 64, y: 64), endRadius: 64, options: [])
        }
    }
    private static let glowImage = soft([(0, 1), (0.06, 0.97), (0.14, 0.68), (0.3, 0.4), (0.6, 0.18), (1, 0)])
    private static let poolImage = soft([(0, 0.52), (0.35, 0.42), (0.7, 0.2), (1, 0)])
    private static var shapes: [String: SCNGeometry] = [:]

    /// A square of light, added to whatever is behind it.
    private static func light(_ image: UIImage, _ color: UInt32, _ key: String) -> SCNGeometry {
        if let g = shapes[key] { return g }
        let g = SCNPlane(width: 1, height: 1)
        let m = SCNMaterial()
        m.lightingModel = .constant
        m.diffuse.contents = image
        m.multiply.contents = Toon.srgb(color)
        m.blendMode = .add
        m.writesToDepthBuffer = false
        m.isDoubleSided = true
        g.materials = [m]
        shapes[key] = g
        return g
    }

    /// Light the lamps marked on a thing.
    func hang(_ marks: [LampMark], on node: SCNNode) {
        let id = ObjectIdentifier(node)
        guard lamps[id] == nil else { return }
        lamps[id] = marks.compactMap { mark in
            guard let spec = Lamps.specs[mark.kind] else { return nil }
            let at = SIMD3(mark.at[0], mark.at[1], mark.at[2])
            var glow: SCNNode?
            if spec.size > 0 {
                let n = SCNNode(geometry: Lamps.light(Lamps.glowImage, spec.color, mark.kind))
                n.simdPosition = at
                n.simdScale = SIMD3(repeating: spec.size)
                let face = SCNBillboardConstraint()
                face.freeAxes = .all
                n.constraints = [face]
                n.renderingOrder = 30
                n.castsShadow = false
                n.categoryBitMask = Paint.lightOnly
                node.addChildNode(n)
                glow = n
            }
            var pool: SCNNode?
            let across: [Float]? = mark.size ?? (spec.pool > 0 ? [spec.pool, spec.pool] : nil)
            if let across {
                let n = SCNNode(geometry: Lamps.light(Lamps.poolImage, spec.color, "pool-\(mark.kind)"))
                n.simdPosition = at - SIMD3(0, mark.down, 0)
                n.eulerAngles.x = -.pi / 2
                n.simdScale = SIMD3(across[0], across[1], 1)
                n.renderingOrder = 20
                n.castsShadow = false
                n.categoryBitMask = Paint.lightOnly
                node.addChildNode(n)
                pool = n
            }
            return Lamp(mark.kind, spec, on: node, at: at, dir: SIMD3(mark.dir[0], mark.dir[1], mark.dir[2]), glow: glow, pool: pool)
        }
    }

    /// Forget a thing taken off the rails, or put its lamps out.
    func drop(_ node: SCNNode) {
        lamps.removeValue(forKey: ObjectIdentifier(node))?.forEach {
            $0.glow?.removeFromParentNode()
            $0.pool?.removeFromParentNode()
        }
    }

    func putOut() {
        lamps.values.joined().forEach {
            $0.glow?.removeFromParentNode()
            $0.pool?.removeFromParentNode()
        }
        lamps = [:]
        rig.removeFromParentNode()
    }

    /// Each frame: `eye` the camera, `at` what it looks at, `engine` the player's
    /// engine and tender, whose headlight (or, `backing`, whose tender's lamp) is
    /// always lit, and `shoving` the far end of the cars ahead of the engine, where
    /// the brakeman rides with his lantern.
    func update(eye: SIMD3<Float>, at: SIMD3<Float>, engine: [SCNNode], backing: Bool, shoving: SIMD3<Float>?) {
        lantern.isHidden = shoving == nil
        if let shoving { lantern.simdPosition = shoving }
        var close: [(Float, SIMD3<Float>, Spec)] = []
        var ahead: [(Float, SIMD3<Float>, SIMD3<Float>, Spec)] = []
        let own = Set(engine.map(ObjectIdentifier.init))
        for (id, list) in lamps {
            guard let node = list.first?.parent, !node.isHidden else { continue }
            let world = node.simdWorldTransform
            for l in list {
                let p4 = world * SIMD4(l.at, 1)
                let p = SIMD3(p4.x, p4.y, p4.z)
                let d4 = world * SIMD4(l.dir, 0)
                let d = simd_normalize(SIMD3(d4.x, d4.y, d4.z))
                let far = simd_distance(p, eye)
                let face = l.spec.front ? simd_dot(simd_normalize(eye - p), d) : 1
                if let g = l.glow, !(l.kind == "green" || l.kind == "red") || !g.isHidden {
                    if l.spec.front { g.isHidden = face < 0.02 }
                    let k = max(0, face)
                    // a lamp a long way off still shows as a point of light
                    let s = max(l.spec.size, far * 0.0055) * (l.spec.beam > 0 ? 0.35 + 1.1 * pow(k, 6) : 0.5 + 0.5 * k)
                    g.simdScale = SIMD3(repeating: s)
                }
                let off = simd_distance(p, at)
                if l.spec.near > 0, off < 900 { close.append((off, p, l.spec)) }
                if l.spec.beam > 0, off < 3000 {
                    let main = own.contains(id) && l.kind == (backing ? "backup" : "headlight")
                    ahead.append((main ? -1 : off / (l.spec.beam * l.spec.beam), p, d, l.spec))
                }
            }
        }
        close.sort { $0.0 < $1.0 }
        for (i, n) in near.enumerated() {
            guard i < close.count else { n.light?.intensity = 0; continue }
            n.simdPosition = close[i].1
            n.light?.color = Toon.srgb(close[i].2.color)
            n.light?.intensity = CGFloat(close[i].2.near) * 620
        }
        ahead.sort { $0.0 < $1.0 }
        for (i, n) in beams.enumerated() {
            guard i < ahead.count else { n.light?.intensity = 0; continue }
            let (_, p, d, spec) = ahead[i]
            n.simdPosition = p + d
            n.simdLook(at: p + d * 100 - SIMD3(0, 6, 0), up: SIMD3(0, 1, 0), localFront: SIMD3(0, 0, -1))
            n.light?.color = Toon.srgb(spec.color)
            n.light?.intensity = CGFloat(spec.beam) * 32000
        }
    }
}

extension Paint {
    /// The mark of things that are only light: the glows, the stars and the moon.
    static let lightOnly = 2

    /// The stars, fewer to be seen the brighter the moon, and the moon itself,
    /// kept round the camera with the hills.
    static func heavens() -> SCNNode {
        let root = SCNNode()
        guard season != .snowing else { return root }
        var seed: UInt64 = 4711
        func r() -> Float {
            seed = (seed &* 6364136223846793005) &+ 1442695040888963407
            return Float(seed >> 40) / Float(1 << 24)
        }
        func plain(_ image: UIImage?, _ color: UIColor, add: Bool) -> SCNMaterial {
            let m = SCNMaterial()
            m.lightingModel = .constant
            m.diffuse.contents = image ?? color
            if image != nil { m.multiply.contents = color }
            m.blendMode = add ? .add : .alpha
            m.writesToDepthBuffer = false
            m.isDoubleSided = true
            return m
        }
        // three brightnesses, brighter ones drawn larger
        for (count, light, size) in [(900, CGFloat(0.55), CGFloat(2.6)), (300, 0.8, 3.8), (60, 1.0, 5.5)] {
            let at = (0..<Int(Float(count) * (1 - 0.45 * moon))).map { _ -> SCNVector3 in
                let y = 0.04 + 0.96 * r(), a = r() * 2 * .pi, w = sqrt(max(0, 1 - y * y))
                return SCNVector3(cos(a) * w * 9500, y * 9500, sin(a) * w * 9500)
            }
            let e = SCNGeometryElement(indices: (0..<UInt32(at.count)).map { $0 }, primitiveType: .point)
            e.pointSize = 20
            e.minimumPointScreenSpaceRadius = size
            e.maximumPointScreenSpaceRadius = size
            let g = SCNGeometry(sources: [SCNGeometrySource(vertices: at)], elements: [e])
            g.materials = [plain(nil, UIColor(red: 0.88 * light, green: 0.93 * light, blue: light, alpha: 1), add: true)]
            let n = SCNNode(geometry: g)
            n.renderingOrder = -7
            n.castsShadow = false
            n.categoryBitMask = lightOnly
            root.addChildNode(n)
        }
        if moon > 0 {
            func disc(_ width: CGFloat, _ m: SCNMaterial, _ order: Int) {
                let g = SCNPlane(width: width, height: width)
                g.materials = [m]
                let n = SCNNode(geometry: g)
                n.simdPosition = sun * 9400
                n.simdLook(at: .zero, up: SIMD3(0, 1, 0), localFront: SIMD3(0, 0, 1))
                n.renderingOrder = order
                n.castsShadow = false
                n.categoryBitMask = lightOnly
                root.addChildNode(n)
            }
            let f = UIGraphicsImageRendererFormat()
            f.scale = 1
            let size = CGSize(width: 256, height: 256)
            let halo = UIGraphicsImageRenderer(size: size, format: f).image { ctx in
                let g = CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(), colors: [0.5, 0.25, 0.09, 0].map { UIColor(white: $0, alpha: 1).cgColor } as CFArray, locations: [0, 0.12, 0.45, 1])!
                UIColor.black.setFill()
                ctx.fill(CGRect(origin: .zero, size: size))
                ctx.cgContext.drawRadialGradient(g, startCenter: CGPoint(x: 128, y: 128), startRadius: 0, endCenter: CGPoint(x: 128, y: 128), endRadius: 128, options: [])
            }
            let face = UIGraphicsImageRenderer(size: size, format: f).image { ctx in
                UIColor(red: 0.96, green: 0.96, blue: 0.92, alpha: 1).setFill()
                ctx.cgContext.fillEllipse(in: CGRect(x: 4, y: 4, width: 248, height: 248))
                // the seas, as soft grey patches
                UIColor(red: 0.74, green: 0.76, blue: 0.77, alpha: 0.55).setFill()
                for (x, y, w, h) in [(60, 60, 70, 56), (120, 48, 60, 48), (48, 112, 56, 76), (150, 92, 48, 60), (110, 160, 44, 34)] {
                    ctx.cgContext.fillEllipse(in: CGRect(x: x, y: y, width: w, height: h))
                }
            }
            disc(2600, plain(halo, UIColor(red: 0.55 * CGFloat(moon), green: 0.66 * CGFloat(moon), blue: 0.9 * CGFloat(moon), alpha: 1), add: true), -7)
            disc(250, plain(face, .white, add: false), -6)
        }
        return root
    }
}
