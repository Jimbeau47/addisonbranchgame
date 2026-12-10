import AVFoundation

// The run's sounds: the same recordings the web game plays, fetched from the same
// addresses when the app starts. A clip is never layered on itself: the whistle
// starts over on every pull of the cord, the bell is not rung twice within a
// moment, and the engine's working loop runs only while the wheels turn in a yard.
final class Sound {
    private var players: [String: AVAudioPlayer] = [:]
    private var lastRung: [String: Date] = [:]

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
                if name == "working" { p.numberOfLoops = -1 }
                DispatchQueue.main.async { self?.players[name] = p }
            }.resume()
        }
    }

    /// The whistle, from the top, at the rate the branch is being walked.
    func whistle(rate: Float) {
        guard let p = players["whistle"] else { return }
        p.stop()
        p.currentTime = 0
        p.rate = rate
        p.play()
    }

    /// One clip from the top, unless it has just rung.
    func ring(_ name: String, gap: TimeInterval = 0.3) {
        let now = Date()
        if let t = lastRung[name], now.timeIntervalSince(t) < gap { return }
        lastRung[name] = now
        guard let p = players[name] else { return }
        p.stop()
        p.currentTime = 0
        p.play()
    }

    /// The engine's working loop: on while the train moves in a yard, off otherwise.
    func working(_ on: Bool) {
        guard let p = players["working"] else { return }
        if on && !p.isPlaying {
            p.currentTime = 0
            p.play()
        } else if !on && p.isPlaying {
            p.stop()
        }
    }
}
