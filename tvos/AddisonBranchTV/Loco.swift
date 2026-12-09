import SceneKit

// An original toon steam engine and tender, built along +x (forward), +y up and
// +z to the engineer's (right) side. About 62 ft over all, centred on the engine.
enum Loco {
    static let black = UIColor(white: 0.12, alpha: 1)
    static let iron = UIColor(white: 0.22, alpha: 1)
    static let green = UIColor(red: 0.12, green: 0.27, blue: 0.18, alpha: 1)
    static let red = UIColor(red: 0.62, green: 0.13, blue: 0.10, alpha: 1)
    static let brass = UIColor(red: 0.85, green: 0.68, blue: 0.28, alpha: 1)

    private static func part(_ g: SCNGeometry, _ c: UIColor, _ x: Float, _ y: Float, _ z: Float, along: Character = "y") -> SCNNode {
        g.materials = [flat(c)]
        let n = SCNNode(geometry: g)
        n.position = SCNVector3(x, y, z)
        if along == "x" { n.eulerAngles.z = .pi / 2 }
        if along == "z" { n.eulerAngles.x = .pi / 2 }
        return n
    }

    private static func box(_ w: Float, _ h: Float, _ d: Float, _ c: UIColor, _ x: Float, _ y: Float, _ z: Float) -> SCNNode {
        part(SCNBox(width: CGFloat(w), height: CGFloat(h), length: CGFloat(d), chamferRadius: 0.15), c, x, y, z)
    }

    private static func cyl(_ r: Float, _ len: Float, _ c: UIColor, _ x: Float, _ y: Float, _ z: Float, along: Character) -> SCNNode {
        let g = SCNCylinder(radius: CGFloat(r), height: CGFloat(len))
        g.radialSegmentCount = 18
        return part(g, c, x, y, z, along: along)
    }

    static func make() -> SCNNode {
        let n = SCNNode()
        // Engine: frame, boiler, smokebox, stack, domes, cab.
        n.addChildNode(box(30, 1.2, 8.6, iron, 6, 4.4, 0))
        n.addChildNode(cyl(3.0, 22, black, 9, 8.2, 0, along: "x"))
        n.addChildNode(cyl(3.15, 5, iron, 21.5, 8.2, 0, along: "x"))
        n.addChildNode(cyl(2.2, 0.4, iron, 24.1, 8.2, 0, along: "x"))
        n.addChildNode(cyl(0.9, 3.4, black, 21.5, 12.6, 0, along: "y"))
        n.addChildNode(cyl(1.3, 1.0, black, 21.5, 14.6, 0, along: "y"))
        n.addChildNode(cyl(1.3, 2.2, brass, 13, 11.6, 0, along: "y"))
        n.addChildNode(cyl(1.2, 2.0, black, 6, 11.4, 0, along: "y"))
        n.addChildNode(cyl(0.8, 1.0, brass, 24.6, 11.6, 0, along: "x"))       // headlight
        n.addChildNode(box(8, 9, 10, green, -5, 9.5, 0))                       // cab
        n.addChildNode(box(9.4, 0.5, 11.2, black, -5, 14.3, 0))                // roof
        n.addChildNode(box(2.6, 2.4, 10.2, Palette.sky.withAlphaComponent(0.6), -3, 11, 0)) // windows
        n.addChildNode(box(3, 2.2, 8, red, 25, 2.6, 0))                        // pilot
        // Drivers and cylinders on both sides.
        for z in [Float(4.2), -4.2] {
            for x in [Float(2), 8.5, 15] {
                n.addChildNode(cyl(2.6, 0.5, red, x, 2.6, z, along: "z"))
            }
            n.addChildNode(cyl(1.0, 0.6, red, 20.5, 1.6, z, along: "z"))
            n.addChildNode(cyl(1.4, 4.5, iron, 19.5, 4.6, z * 1.08, along: "x"))
            n.addChildNode(box(14, 0.35, 0.35, iron, 8.5, 2.6, z * 1.12))      // side rod
        }
        // Tender.
        n.addChildNode(box(20, 8, 9.4, green, -21, 8, 0))
        n.addChildNode(box(14, 1.8, 8, black, -19, 12.6, 0))                    // coal
        n.addChildNode(box(21, 1.0, 8.4, iron, -21, 3.6, 0))
        for x in [Float(-28), -25, -17, -14] {
            for z in [Float(3.4), -3.4] {
                n.addChildNode(cyl(1.4, 0.5, iron, x, 1.6, z, along: "z"))
            }
        }
        return n
    }
}
