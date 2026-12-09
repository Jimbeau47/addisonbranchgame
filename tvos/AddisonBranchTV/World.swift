import SceneKit

// The branch drawn in SceneKit: the same traced route the web game's 3D view lays
// out, in feet, x east, z south, y up. Plain toon colours, built from code.
enum Palette {
    static let grass = UIColor(red: 0.42, green: 0.58, blue: 0.30, alpha: 1)
    static let ballast = UIColor(red: 0.55, green: 0.50, blue: 0.44, alpha: 1)
    static let tie = UIColor(red: 0.33, green: 0.24, blue: 0.17, alpha: 1)
    static let rail = UIColor(red: 0.30, green: 0.29, blue: 0.29, alpha: 1)
    static let sky = UIColor(red: 0xcf / 255.0, green: 0xe0 / 255.0, blue: 0xe6 / 255.0, alpha: 1)
    static let pine = UIColor(red: 0.18, green: 0.38, blue: 0.22, alpha: 1)
    static let maple = UIColor(red: 0.33, green: 0.50, blue: 0.24, alpha: 1)
    static let trunk = UIColor(red: 0.36, green: 0.26, blue: 0.18, alpha: 1)
    static let depot = UIColor(red: 0.80, green: 0.70, blue: 0.47, alpha: 1)
    static let trim = UIColor(red: 0.42, green: 0.20, blue: 0.16, alpha: 1)
}

func flat(_ color: UIColor) -> SCNMaterial {
    var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
    color.getRed(&r, green: &g, blue: &b, alpha: &a)
    let hex = UInt32(r * 255) << 16 | UInt32(g * 255) << 8 | UInt32(b * 255)
    let m = Toon.material(hex)
    m.isDoubleSided = true
    return m
}

private func vec(_ p: SIMD2<Float>, _ y: Float) -> SCNVector3 { SCNVector3(p.x, y, p.y) }

/// Quads as one geometry: each quad is four corners in order.
private func quads(_ corners: [SCNVector3], _ color: UIColor) -> SCNGeometry {
    var idx: [UInt32] = []
    idx.reserveCapacity(corners.count / 4 * 6)
    for q in stride(from: 0, to: corners.count, by: 4) {
        let k = UInt32(q)
        idx += [k, k + 1, k + 2, k, k + 2, k + 3]
    }
    let normals = [SCNVector3](repeating: SCNVector3(0, 1, 0), count: corners.count)
    let g = SCNGeometry(sources: [SCNGeometrySource(vertices: corners), SCNGeometrySource(normals: normals)],
                        elements: [SCNGeometryElement(indices: idx, primitiveType: .triangles)])
    g.materials = [flat(color)]
    return g
}

/// The unit direction along a polyline at each point.
private func tangents(_ pts: [SIMD2<Float>]) -> [SIMD2<Float>] {
    pts.indices.map { i in
        let d = pts[min(pts.count - 1, i + 1)] - pts[max(0, i - 1)]
        let l = simd_length(d)
        return l > 0 ? d / l : SIMD2(1, 0)
    }
}

/// A flat strip following a polyline, `offset` feet to its side.
private func strip(_ pts: [SIMD2<Float>], offset: Float, width: Float, y: Float, into c: inout [SCNVector3]) {
    let t = tangents(pts)
    for i in 1..<pts.count {
        let n0 = SIMD2(-t[i - 1].y, t[i - 1].x), n1 = SIMD2(-t[i].y, t[i].x)
        let a = pts[i - 1] + n0 * offset, b = pts[i] + n1 * offset
        c += [vec(a + n0 * width / 2, y), vec(b + n1 * width / 2, y), vec(b - n1 * width / 2, y), vec(a - n0 * width / 2, y)]
    }
}

/// Ties every `spacing` feet along a polyline.
private func ties(_ pts: [SIMD2<Float>], spacing: Float, into c: inout [SCNVector3]) {
    var carry: Float = 0
    for i in 1..<pts.count {
        let a = pts[i - 1], b = pts[i]
        let len = simd_length(b - a)
        guard len > 0 else { continue }
        let t = (b - a) / len, n = SIMD2(-t.y, t.x)
        var s = carry
        while s < len {
            let p = a + t * s
            let h = t * 0.4, w = n * 4.25
            c += [vec(p - h + w, 0.32), vec(p + h + w, 0.32), vec(p + h - w, 0.32), vec(p - h - w, 0.32)]
            s += spacing
        }
        carry = s - len
    }
}

/// A run of track: ballast, ties and the two rails.
func trackNode(_ lines: [[SIMD2<Float>]]) -> SCNNode {
    var ballast: [SCNVector3] = [], tie: [SCNVector3] = [], rail: [SCNVector3] = []
    for pts in lines where pts.count > 1 {
        strip(pts, offset: 0, width: 11, y: 0.05, into: &ballast)
        ties(pts, spacing: 2.6, into: &tie)
        strip(pts, offset: 2.35, width: 0.35, y: 0.62, into: &rail)
        strip(pts, offset: -2.35, width: 0.35, y: 0.62, into: &rail)
    }
    let node = SCNNode()
    [quads(ballast, Palette.ballast), quads(tie, Palette.tie), quads(rail, Palette.rail)].forEach {
        node.addChildNode(SCNNode(geometry: $0))
    }
    return node
}

/// Lineside timber, placed the same way every time so it never shifts.
func treesNode(along main: [SIMD2<Float>], clearOf stations: [SIMD2<Float>]) -> SCNNode {
    var seed: UInt32 = 1949
    func rand() -> Float {
        seed = seed &* 1664525 &+ 1013904223
        return Float(seed) / Float(UInt32.max)
    }
    let root = SCNNode()
    let pine = SCNCone(topRadius: 0, bottomRadius: 9, height: 34)
    pine.radialSegmentCount = 7
    pine.materials = [flat(Palette.pine)]
    let maple = SCNSphere(radius: 11)
    maple.segmentCount = 8
    maple.materials = [flat(Palette.maple)]
    let trunk = SCNCylinder(radius: 1.4, height: 12)
    trunk.radialSegmentCount = 5
    trunk.materials = [flat(Palette.trunk)]
    let t = tangents(main)
    for i in stride(from: 0, to: main.count, by: 6) {
        for side in [Float(1), -1] where rand() < 0.75 {
            let n = SIMD2(-t[i].y, t[i].x)
            let p = main[i] + n * side * (40 + rand() * rand() * 420)
            if stations.contains(where: { simd_distance($0, p) < 450 }) { continue }
            let scale = 0.7 + rand() * 0.7
            let tree = SCNNode()
            let stem = SCNNode(geometry: trunk)
            stem.position = SCNVector3(0, 6, 0)
            tree.addChildNode(stem)
            let crown = SCNNode(geometry: rand() < 0.55 ? pine : maple)
            crown.position = SCNVector3(0, 24, 0)
            tree.addChildNode(crown)
            tree.position = vec(p, 0)
            tree.scale = SCNVector3(scale, scale, scale)
            root.addChildNode(tree)
        }
    }
    return root.flattenedClone()
}

/// A depot at each station with its name board.
func stationNode(name: String, at p: SIMD2<Float>, facing t: SIMD2<Float>) -> SCNNode {
    let node = SCNNode()
    let body = SCNBox(width: 44, height: 15, length: 20, chamferRadius: 0)
    body.materials = [flat(Palette.depot)]
    let b = SCNNode(geometry: body)
    b.position = SCNVector3(0, 7.5, 0)
    node.addChildNode(b)
    let roof = SCNPyramid(width: 52, height: 9, length: 28)
    roof.materials = [flat(Palette.trim)]
    let r = SCNNode(geometry: roof)
    r.position = SCNVector3(0, 15, 0)
    node.addChildNode(r)

    let text = SCNText(string: name.uppercased(), extrusionDepth: 0.6)
    text.font = UIFont.systemFont(ofSize: 8, weight: .heavy)
    text.flatness = 0.2
    text.materials = [flat(.white)]
    let label = SCNNode(geometry: text)
    let (lo, hi) = label.boundingBox
    label.pivot = SCNMatrix4MakeTranslation((hi.x - lo.x) / 2 + lo.x, 0, 0)
    label.position = SCNVector3(0, 34, 0)
    label.constraints = [SCNBillboardConstraint()]
    node.addChildNode(label)

    node.position = vec(p, 0)
    node.eulerAngles.y = atan2(-t.y, t.x)
    return node
}
