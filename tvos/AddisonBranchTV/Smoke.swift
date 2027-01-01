import SceneKit
import UIKit

// The engine's smoke, as the browser draws it: grey puffs from the stack that
// rise, spread and fade behind the train. The puffs are left in the world where
// they were made, so a running train draws its trail out behind it.
final class Smoke {
    let node = SCNNode()
    private let system = SCNParticleSystem()

    init() {
        system.particleImage = Smoke.puff()
        system.particleColor = UIColor(red: 0.40, green: 0.40, blue: 0.41, alpha: 0.9)
        system.particleColorVariation = SCNVector4(0, 0, 0.08, 0.1)
        system.particleSize = 2.2
        system.particleSizeVariation = 0.8
        system.particleLifeSpan = 4.5
        system.particleLifeSpanVariation = 1.0
        system.emittingDirection = SCNVector3(0, 1, 0)
        system.spreadingAngle = 18
        system.particleVelocity = 6
        system.particleVelocityVariation = 3
        system.acceleration = SCNVector3(1.6, 0.2, 0.9)
        system.dampingFactor = 0.6
        system.particleAngularVelocityVariation = 40
        system.blendMode = .alpha
        system.sortingMode = .distance
        system.isLightingEnabled = false
        system.isLocal = false
        system.birthRate = 1.5
        // Each puff swells and thins out as it goes.
        let grow = CAKeyframeAnimation()
        grow.values = [1.0, 2.8, 6.0]
        grow.keyTimes = [0, 0.35, 1]
        system.propertyControllers = [
            .size: SCNParticlePropertyController(animation: grow),
            .opacity: SCNParticlePropertyController(animation: {
                let a = CAKeyframeAnimation()
                a.values = [0.75, 0.7, 0.4, 0.0]
                a.keyTimes = [0, 0.15, 0.55, 1]
                return a
            }())
        ]
        node.addParticleSystem(system)
    }

    /// `at` the top of the stack in the world, the engine's speed and throttle.
    func update(at: SCNVector3, mph: Double, throttle: Double, paused: Bool) {
        node.position = at
        if paused {
            system.birthRate = 0
            return
        }
        let open = max(0, min(1, throttle))
        // Standing with the throttle shut the stack only wisps: a thick plume
        // with nothing to carry it away piles up into a cloud over the engine.
        let idle = mph < 1 && open < 0.05
        system.birthRate = idle ? 0.6 : CGFloat(2.5 + mph * (0.4 + 0.9 * open))
        system.particleVelocity = CGFloat(3 + 4 * open + mph * 0.1)
        // In the cold it is mostly steam, and hangs white behind the train.
        system.particleColor = UIColor(white: Paint.night ? (Paint.isWinter ? 0.12 : 0.06) + 0.10 * CGFloat(Paint.moon) : Paint.isWinter ? 0.80 : 0.40, alpha: idle ? 0.45 : 0.9)
        system.particleLifeSpan = Paint.isWinter ? 6 : 4.5
    }

    /// A soft round puff, white so the system's colour tints it.
    private static func puff() -> UIImage {
        let size = CGSize(width: 64, height: 64)
        return UIGraphicsImageRenderer(size: size).image { ctx in
            let cs = CGColorSpaceCreateDeviceRGB()
            let colors = [UIColor(white: 1, alpha: 1).cgColor, UIColor(white: 1, alpha: 0.9).cgColor, UIColor(white: 1, alpha: 0).cgColor] as CFArray
            let g = CGGradient(colorsSpace: cs, colors: colors, locations: [0, 0.6, 1])!
            ctx.cgContext.drawRadialGradient(g, startCenter: CGPoint(x: 32, y: 32), startRadius: 0, endCenter: CGPoint(x: 32, y: 32), endRadius: 32, options: [])
        }
    }
}
