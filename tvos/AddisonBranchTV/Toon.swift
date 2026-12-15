import SceneKit

// The browser game's look: three.js MeshToonMaterial with a four-step light ramp
// (60, 120, 190, 255), lit by the same sun (warm, 2.6) and the same sky/ground
// hemisphere (1.5), no tone mapping, and three's linear fog (900 to 5200 ft, the
// sky's colour). Done in one shader so the bands are hard and match exactly.
enum Toon {
    static func linear(_ hex: UInt32) -> SCNVector3 {
        func ch(_ v: UInt32) -> Float {
            let c = Float(v & 0xff) / 255
            return c <= 0.04045 ? c / 12.92 : pow((c + 0.055) / 1.055, 2.4)
        }
        return SCNVector3(ch(hex >> 16), ch(hex >> 8), ch(hex))
    }

    static func hex(_ s: String) -> UInt32 { UInt32(s, radix: 16) ?? 0xffffff }

    static func srgb(_ hex: UInt32) -> UIColor {
        UIColor(red: CGFloat((hex >> 16) & 0xff) / 255, green: CGFloat((hex >> 8) & 0xff) / 255,
                blue: CGFloat(hex & 0xff) / 255, alpha: 1)
    }

    static let skyHex: UInt32 = 0xcfe0e6

    // Toward the sun, as the browser sets it: target + (140, 260, 200).
    static let sun: SCNVector3 = {
        let l = sqrt(Float(140 * 140 + 260 * 260 + 200 * 200))
        return SCNVector3(140 / l, 260 / l, 200 / l)
    }()

    private static let shader = """
    #pragma arguments
    float3 tint;
    float3 sunDir;
    float3 sunColor;
    float3 skyColor;
    float3 groundColor;
    float3 fogColor;
    float lit;
    float fogOn;
    #pragma body
    float3 n = normalize(_surface.normal);
    float3 light = float3(1.0);
    if (lit > 0.5) {
        float3 L = normalize((scn_frame.viewTransform * float4(sunDir, 0.0)).xyz);
        float3 up = normalize((scn_frame.viewTransform * float4(0.0, 1.0, 0.0, 0.0)).xyz);
        float d = dot(n, L) * 0.5 + 0.5;
        float g = d < 0.25 ? 0.2353 : (d < 0.5 ? 0.4706 : (d < 0.75 ? 0.7451 : 1.0));
        float3 hemi = mix(groundColor, skyColor, dot(n, up) * 0.5 + 0.5);
        light = (sunColor * g + hemi) * 0.31830989;
    }
    float4 base = _surface.diffuse;
    float3 c = base.rgb * tint * light;
    if (fogOn > 0.5) {
        float depth = -_surface.position.z;
        c = mix(c, fogColor, smoothstep(900.0, 5200.0, depth));
    }
    _output.color = float4(c, base.a);
    """

    /// A toon surface of the given colour (sRGB hex), with an optional painted
    /// texture; `lit: false` is three's unlit MeshBasicMaterial.
    static func material(_ color: UInt32, image: UIImage? = nil, lit: Bool = true, fog: Bool = true) -> SCNMaterial {
        let m = SCNMaterial()
        m.lightingModel = .constant
        m.diffuse.contents = image ?? UIColor.white
        if image != nil { m.diffuse.maxAnisotropy = 8; m.diffuse.mipFilter = .linear }
        m.shaderModifiers = [.fragment: shader]
        let sunC = linear(0xfff0d8), sky = linear(0xe2f0ff), ground = linear(0x5f6b40)
        func v(_ x: SCNVector3, _ k: Float = 1) -> NSValue { NSValue(scnVector3: SCNVector3(x.x * k, x.y * k, x.z * k)) }
        m.setValue(v(linear(color)), forKey: "tint")
        m.setValue(v(sun), forKey: "sunDir")
        m.setValue(v(sunC, 2.6), forKey: "sunColor")
        m.setValue(v(sky, 1.5), forKey: "skyColor")
        m.setValue(v(ground, 1.5), forKey: "groundColor")
        m.setValue(v(linear(skyHex)), forKey: "fogColor")
        m.setValue(NSNumber(value: lit ? 1 : 0), forKey: "lit")
        m.setValue(NSNumber(value: fog ? 1 : 0), forKey: "fogOn")
        return m
    }
}
