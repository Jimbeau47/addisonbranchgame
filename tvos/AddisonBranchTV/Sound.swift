import AVFoundation

// The run's sounds: the same recordings the web game plays, fetched from the same
// addresses when the app starts. A clip is never layered on itself: the whistle
// starts over on every pull of the cord, the bell is not rung twice within a
// moment, and the engine's working loop runs only while the wheels turn in a yard.
// Every player is touched on a queue of its own: starting a clip can wait on the
// audio system, and that wait must never hold up the screen.
final class Sound {
    private let queue = DispatchQueue(label: "sound")
    private var players: [String: AVAudioPlayer] = [:]
    private var lastRung: [String: Date] = [:]
    private var workingOn = false

    init(urls: [String: String]) {
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
        try? AVAudioSession.sharedInstance().setActive(true)
        for (name, address) in urls {
            guard let url = URL(string: address) else { continue }
            URLSession.shared.dataTask(with: url) { [weak self] data, _, _ in
                guard let data, let p = try? AVAudioPlayer(data: data) else {
                    NSLog("Sound %@ could not be loaded", name)
                    return
                }
                p.enableRate = true
                p.prepareToPlay()
                if name == "working" || name == "extraWorking" { p.numberOfLoops = -1 }
                self?.queue.async { self?.players[name] = p }
            }.resume()
        }
    }

    /// The whistle, from the top, at the rate the branch is being walked.
    func whistle(rate: Float) {
        queue.async { [self] in
            guard let p = players["whistle"] else { return }
            p.stop()
            p.currentTime = 0
            p.rate = rate
            p.play()
        }
    }

    /// One clip from the top, unless it has just rung.
    func ring(_ name: String, gap: TimeInterval = 0.3) {
        queue.async { [self] in
            let now = Date()
            if let t = lastRung[name], now.timeIntervalSince(t) < gap { return }
            lastRung[name] = now
            guard let p = players[name] else { return }
            p.stop()
            p.currentTime = 0
            p.play()
        }
    }

    /// The work extra's whistle, a touch lower than our own, quieter far off.
    func extraWhistle(volume: Float) {
        queue.async { [self] in
            guard let p = players["extraWhistle"] else { return }
            p.stop()
            p.currentTime = 0
            p.rate = 0.92
            p.volume = volume
            p.play()
        }
    }

    /// The work extra's engine going by: louder the nearer it is, silent at 0.
    func extraRumble(volume: Float) {
        queue.async { [self] in
            guard let p = players["extraWorking"] else { return }
            if volume < 0.02 {
                if p.isPlaying { p.stop() }
                return
            }
            p.volume = min(1, volume)
            if !p.isPlaying { p.play() }
        }
    }

    /// The engine's working loop: on while the train moves in a yard, off otherwise.
    func working(_ on: Bool) {
        queue.async { [self] in
            guard let p = players["working"], on != workingOn else { return }
            workingOn = on
            if on {
                p.currentTime = 0
                p.play()
            } else {
                p.stop()
            }
        }
    }
}
