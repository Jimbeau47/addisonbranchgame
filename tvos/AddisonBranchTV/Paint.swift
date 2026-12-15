import SceneKit
import UIKit

// The browser's painterly look in SceneKit: physically lit paint under a warm sun
// that casts soft shadows and a sky that lights from above, the same filmic tone
// curve three.js uses (ACES, exposure 1.05), blue haze from 500 to 6500 ft, a
// graded sky, and ridges round the horizon. Grass and trees bend in the wind;
// trains and buildings carry dirt low down.
enum Paint {
    static let skyTop: UInt32 = 0x6e9ccc
    static let skyHorizon: UInt32 = 0xe4e6de
    static let haze: UInt32 = 0xc3d2db

    private static func v(_ x: SCNVector3) -> NSValue { NSValue(scnVector3: x) }

    // Sway: the height above the root in the second texture channel, with the
    // phase each plant keeps; the same bend and flutter as the browser's.
    private static let sway = """
    #pragma arguments
    float bend;
    float flutter;
    #pragma body
    float2 w = _geometry.texcoords[1];
    float t = scn_frame.time;
    float ph = t * 1.6 + w.y;
    float gust = 0.55 + 0.45 * sin(t * 0.35 + w.y * 0.1);
    float k = max(w.x, 0.0) * bend * gust;
    float3 p = _geometry.position.xyz;
    _geometry.position.x += sin(ph) * k;
    _geometry.position.z += sin(ph * 1.3 + 1.1) * k * 0.6;
    _geometry.position.xyz += flutter * gust * float3(sin(t * 7.0 + p.y * 2.1 + p.z),
                                                      sin(t * 6.0 + p.x * 1.7) * 0.5,
                                                      sin(t * 8.0 + p.x * 2.3));
    """

    // Colour, cut-out leaves and blades, and weathering.
    private static let surface = """
    #pragma arguments
    float3 tint;
    float cutoff;
    float weather;
    #pragma body
    _surface.diffuse.rgb *= tint;
    if (cutoff > 0.0) {
        if (_surface.diffuse.a < cutoff) discard_fragment();
        _surface.diffuse.a = 1.0;
    }
    if (weather > 0.5) {
        float4 world = scn_frame.inverseViewTransform * float4(_surface.position, 1.0);
        float3 own = (scn_node.inverseModelViewTransform * float4(_surface.position, 1.0)).xyz;
        float3 c = floor(own * 0.7);
        float n = fract(sin(dot(c, float3(12.9898, 78.233, 37.719))) * 43758.5453);
        float low = 1.0 - smoothstep(-1.2, 6.5, world.y);
        float col = fract(sin(dot(floor(own.xz * 1.4), float2(41.3, 17.9))) * 9631.7);
        float streak = smoothstep(0.55, 1.0, col) * (0.6 + 0.4 * sin(own.y * 0.8 + col * 6.0)) * 0.16;
        float g = clamp(low * 0.45 + 0.08 + n * 0.06 + streak, 0.0, 0.62);
        float grey = dot(_surface.diffuse.rgb, float3(0.3, 0.59, 0.11));
        _surface.diffuse.rgb = mix(_surface.diffuse.rgb, float3(grey), 0.22);
        _surface.diffuse.rgb = mix(_surface.diffuse.rgb, float3(0.29, 0.24, 0.19), g);
    }
    """

    // The tone curve, then the haze.
    private static let fragment = """
    #pragma arguments
    float3 fogColor;
    float fogOn;
    float tone;
    #pragma body
    float3 c = _output.color.rgb;
    if (tone > 0.5) {
        c *= 1.05 / 0.6;
        float3x3 inM = float3x3(float3(0.59719, 0.07600, 0.02840), float3(0.35458, 0.90834, 0.13383), float3(0.04823, 0.01566, 0.83777));
        float3x3 outM = float3x3(float3(1.60475, -0.10208, -0.00327), float3(-0.53108, 1.10813, -0.07276), float3(-0.07367, -0.00605, 1.07602));
        c = inM * c;
        float3 a = c * (c + 0.0245786) - 0.000090537;
        float3 b = c * (0.983729 * c + 0.4329510) + 0.238081;
        c = clamp(outM * (a / b), 0.0, 1.0);
    }
    if (fogOn > 0.5) {
        float depth = -_surface.position.z;
        c = mix(c, fogColor, clamp((depth - 500.0) / 6000.0, 0.0, 1.0));
    }
    _output.color.rgb = c;
    """

    /// A painted surface. `lit: false` is three's unlit MeshBasicMaterial;
    /// `baked` is a picture already lit and toned (the far tree cards).
    static func material(_ color: UInt32, image: UIImage? = nil, lit: Bool = true, rough: Float = 0.9, metal: Float = 0,
                         cutoff: Float = 0, sway bend: [Float]? = nil, weather: Bool = false, fog: Bool = true,
                         baked: Bool = false) -> SCNMaterial {
        let m = SCNMaterial()
        m.lightingModel = lit ? .physicallyBased : .constant
        m.diffuse.contents = image ?? UIColor.white
        // Ground, ballast and ties seen low and far stay sharp, as the browser's do.
        if image != nil { m.diffuse.maxAnisotropy = 8; m.diffuse.mipFilter = .linear }
        m.roughness.contents = NSNumber(value: rough)
        m.metalness.contents = NSNumber(value: metal)
        var mods: [SCNShaderModifierEntryPoint: String] = [.surface: surface, .fragment: fragment]
        if let bend { mods[.geometry] = sway; m.setValue(NSNumber(value: bend[0]), forKey: "bend"); m.setValue(NSNumber(value: bend.count > 1 ? bend[1] : 0), forKey: "flutter") }
        m.shaderModifiers = mods
        m.setValue(v(Toon.linear(color)), forKey: "tint")
        m.setValue(NSNumber(value: cutoff), forKey: "cutoff")
        m.setValue(NSNumber(value: weather ? 1 : 0), forKey: "weather")
        m.setValue(v(Toon.linear(haze)), forKey: "fogColor")
        m.setValue(NSNumber(value: fog ? 1 : 0), forKey: "fogOn")
        m.setValue(NSNumber(value: baked ? 0 : 1), forKey: "tone")
        if cutoff > 0 { m.blendMode = .replace }
        return m
    }

    /// The sky as a latitude-longitude picture: haze at the horizon to clear blue
    /// overhead, the sun's glow, and below the horizon `below`.
    static func skyImage(below: UInt32, sun: Bool) -> UIImage {
        let W = 1024, H = 512
        let top = Toon.linear(skyTop), hor = Toon.linear(skyHorizon), low = Toon.linear(below)
        func enc(_ x: Float) -> UInt8 {
            let c = max(0, min(1, x))
            let s = c <= 0.0031308 ? c * 12.92 : 1.055 * pow(c, 1 / 2.4) - 0.055
            return UInt8(s * 255)
        }
        var px = [UInt8](repeating: 255, count: W * H * 4)
        let L = Toon.sun
        for y in 0..<H {
            let lat = Float.pi / 2 - Float(y) / Float(H - 1) * .pi
            for x in 0..<W {
                let lon = Float(x) / Float(W) * 2 * .pi
                // SceneKit's sphere: x along -z at the picture's middle
                let d = SIMD3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon))
                var c: SIMD3<Float>
                if d.y >= 0 {
                    let t = pow(min(1, max(0, d.y / 0.32)) * min(1, max(0, d.y / 0.32)) * (3 - 2 * min(1, max(0, d.y / 0.32))), 0.6)
                    c = SIMD3(hor.x, hor.y, hor.z) + (SIMD3(top.x, top.y, top.z) - SIMD3(hor.x, hor.y, hor.z)) * t
                    if sun {
                        let s = max(0, simd_dot(d, SIMD3(L.x, L.y, L.z)))
                        c += SIMD3(1, 0.92, 0.75) * (pow(s, 8) * 0.18 + pow(s, 300) * 0.6)
                    }
                } else {
                    let t = min(1, -d.y / 0.05)
                    c = SIMD3(hor.x, hor.y, hor.z) + (SIMD3(low.x, low.y, low.z) - SIMD3(hor.x, hor.y, hor.z)) * t
                }
                let k = (y * W + x) * 4
                px[k] = enc(c.x); px[k + 1] = enc(c.y); px[k + 2] = enc(c.z)
            }
        }
        let cs = CGColorSpace(name: CGColorSpace.sRGB)!
        let ctx = CGContext(data: &px, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W * 4, space: cs,
                            bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
        return UIImage(cgImage: ctx.makeImage()!)
    }

    /// Keep the sun's shadow round the point the camera looks at.
    /// It moves only in whole steps of one shadow-map pixel: carried along by
    /// fractions, the shadows' edges would crawl and the trees flicker.
    static func follow(_ sun: SCNNode, to p: SIMD3<Float>) {
        let right = sun.simdWorldRight, up = sun.simdWorldUp
        var step: Float = 0.1
        if let l = sun.light, l.shadowMapSize.width > 0 {
            step = Float(l.orthographicScale) * 2 / Float(l.shadowMapSize.width)
        }
        let x = (simd_dot(p, right) / step).rounded() * step
        let y = (simd_dot(p, up) / step).rounded() * step
        let snapped = p + right * (x - simd_dot(p, right)) + up * (y - simd_dot(p, up))
        sun.simdPosition = snapped + SIMD3(Toon.sun.x, Toon.sun.y, Toon.sun.z) * 2000
    }

    /// The sun, with soft shadows near the camera, and the sky's light.
    static func light(_ scene: SCNScene) -> SCNNode {
        scene.background.contents = skyImage(below: haze, sun: true)
        // The browser's sky-and-ground light, as a soft light from everywhere and
        // a weaker one from below the colour of the grass; no mirrored sky.
        let sky = SCNLight()
        sky.type = .ambient
        sky.color = Toon.srgb(0xc4d8ec)
        sky.intensity = 1.1 * 1000 * 0.45
        let skyNode = SCNNode()
        skyNode.light = sky
        scene.rootNode.addChildNode(skyNode)
        let bounce = SCNLight()
        bounce.type = .directional
        bounce.color = Toon.srgb(0x7d8a52)
        bounce.intensity = 1.1 * 1000 * 0.2
        let bounceNode = SCNNode()
        bounceNode.light = bounce
        bounceNode.simdLook(at: SIMD3(0, 1, 0), up: SIMD3(1, 0, 0), localFront: SIMD3(0, 0, -1))
        scene.rootNode.addChildNode(bounceNode)

        let sun = SCNLight()
        sun.type = .directional
        sun.color = Toon.srgb(0xfff0da)
        sun.intensity = 3.2 * 1000 / .pi
        sun.castsShadow = true
        // One shadow map, a few hundred feet across, carried along with the camera.
        sun.shadowMapSize = CGSize(width: 4096, height: 4096)
        sun.automaticallyAdjustsShadowProjection = false
        sun.orthographicScale = 220
        sun.zNear = 10
        sun.zFar = 4000
        sun.shadowMode = .forward
        sun.shadowSampleCount = 8
        sun.shadowRadius = 1.5
        sun.shadowColor = UIColor(white: 0, alpha: 1)
        let node = SCNNode()
        node.light = sun
        // Toward the sun is (140, 260, 200); the light shines down its -z.
        node.simdLook(at: -SIMD3(Toon.sun.x, Toon.sun.y, Toon.sun.z), up: SIMD3(0, 1, 0), localFront: SIMD3(0, 0, -1))
        scene.rootNode.addChildNode(node)
        return node
    }

    /// The browser's three ridges, farther ones paler and bluer, kept round the camera.
    static func ridges() -> SCNNode {
        let root = SCNNode()
        var seed: Int64 = 11
        func rr() -> Float {
            seed = (seed * 16807) % 2147483647
            return Float(seed) / 2147483647
        }
        let layers: [(dist: Float, tall: Float, col: UInt32, rough: Float)] = [
            (11000, 560, 0xa9b6c6, 0.55), (9000, 340, 0x93a7b3, 0.7), (7000, 170, 0x7f9a78, 1)
        ]
        for (li, l) in layers.enumerated() {
            let N = 360
            let phase = [rr() * 6, rr() * 6, rr() * 6, rr() * 6]
            var pos: [SCNVector3] = []
            var idx: [UInt32] = []
            for i in 0...N {
                let a = Float(i) / Float(N) * 2 * .pi
                let ew = 0.35 + 0.65 * abs(cos(a))
                let n = 0.55 * sin(a * 3 + phase[0]) + 0.3 * sin(a * 7 + phase[1])
                    + 0.18 * l.rough * sin(a * 17 + phase[2]) + 0.1 * l.rough * sin(a * 41 + phase[3])
                let h = max(0.05, (0.55 + 0.45 * n) * ew) * l.tall
                let x = cos(a) * l.dist, z = -sin(a) * l.dist
                pos += [SCNVector3(x, -80, z), SCNVector3(x, h, z)]
            }
            for i in 0..<UInt32(N) {
                let a = i * 2
                idx += [a, a + 2, a + 1, a + 1, a + 2, a + 3]
            }
            let g = SCNGeometry(sources: [SCNGeometrySource(vertices: pos)],
                                elements: [SCNGeometryElement(indices: idx, primitiveType: .triangles)])
            let m = material(l.col, lit: false, fog: false)
            m.isDoubleSided = true
            m.writesToDepthBuffer = false
            g.materials = [m]
            let node = SCNNode(geometry: g)
            node.renderingOrder = -5 + li
            node.castsShadow = false
            root.addChildNode(node)
        }
        return root
    }
}
