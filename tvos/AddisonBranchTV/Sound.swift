import AVFoundation

// The run's sounds: the same recordings the web game plays, fetched from the same
// addresses when the app starts. A clip is never layered on itself: the whistle
// starts over on every pull of the cord, a clip is not rung twice within a moment,
// and the engine is heard only while its wheels turn: with its bell in yard
// limits, as its exhaust alone out on the line.
// Every player is touched on a queue of its own: starting a clip can wait on the
// audio system, and that wait must never hold up the screen.
final class Sound {
    private let queue = DispatchQueue(label: "sound")
    private var players: [String: AVAudioPlayer] = [:]
    private var lastRung: [String: Date] = [:]

    init(urls: [String: String]) {
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
        try? AVAudioSession.sharedInstance().setActive(true)
        for (name, address) in urls {
            guard let url = URL(string: address) else { continue }
            URLSession.shared.dataTask(with: url) { [weak self] data, _, _ in
                if name == "working", let data {
                    self?.queue.async { self?.startEngineAudio(recording: data) }
                    return
                }
                guard let data, let p = try? AVAudioPlayer(data: data) else {
                    NSLog("Sound %@ could not be loaded", name)
                    return
                }
                p.enableRate = true
                p.prepareToPlay()
                if name == "extraWorking" { p.numberOfLoops = -1 }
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

    // MARK: the engine

    /// The engine's own sound, as the web game plays it. Inside yard limits the
    /// crew's chuff-and-bell recording runs on a seamless loop (its quiet lead-in
    /// cut away and its tail blended into its head, so it never drops out and
    /// starts over); out on the line only the exhaust is heard, four beats to a
    /// turn of the drivers, quickening with the speed and louder as the throttle
    /// opens. At a yard limit sign one fades into the other.
    private let engineAudio = AVAudioEngine()
    private let yardNode = AVAudioPlayerNode()
    private let beatNode = AVAudioPlayerNode()
    private var yardLoop: AVAudioPCMBuffer?
    private var beatBuf: AVAudioPCMBuffer?
    private var engineReady = false
    private var engineMode = "off"
    private var engineState = (mph: 0.0, throttle: Float(0), timeScale: 1.0)
    private var yardLevel: Float = 0, beatLevel: Float = 0
    private var nextBeat: AVAudioFramePosition = -1
    private var beatCount = 0
    private var ticker: DispatchSourceTimer?
    private static let driverFt = Double.pi * 63 / 12   // a 63 in driving wheel, once round
    private static let fadeS: Float = 1.2

    private func startEngineAudio(recording: Data) {
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("working.wav")
        guard (try? recording.write(to: url)) != nil,
              let file = try? AVAudioFile(forReading: url),
              let raw = AVAudioPCMBuffer(pcmFormat: file.processingFormat, frameCapacity: AVAudioFrameCount(file.length)),
              (try? file.read(into: raw)) != nil,
              let loop = Sound.seamless(raw) else {
            NSLog("Engine sound could not be prepared")
            return
        }
        let fmt = loop.format
        engineAudio.attach(yardNode)
        engineAudio.attach(beatNode)
        engineAudio.connect(yardNode, to: engineAudio.mainMixerNode, format: fmt)
        let beat = Sound.exhaustBeat(sampleRate: fmt.sampleRate)
        engineAudio.connect(beatNode, to: engineAudio.mainMixerNode, format: beat?.format)
        yardNode.volume = 0
        beatNode.volume = 0
        do { try engineAudio.start() } catch {
            NSLog("Engine sound could not start: %@", "\(error)")
            return
        }
        yardNode.scheduleBuffer(loop, at: nil, options: .loops)
        yardNode.play()
        beatNode.play()
        yardLoop = loop
        beatBuf = beat
        engineReady = true
        let t = DispatchSource.makeTimerSource(queue: queue)
        t.schedule(deadline: .now(), repeating: .milliseconds(25))
        t.setEventHandler { [weak self] in self?.engineTick(dt: 0.025) }
        t.resume()
        ticker = t
    }

    /// How the train is running, every frame.
    func engine(on: Bool, inYard: Bool, mph: Double, throttle: Float, timeScale: Double) {
        queue.async { [self] in
            engineState = (mph, throttle, timeScale)
            engineMode = !on ? "off" : inYard ? "yard" : "line"
        }
    }

    private func engineTick(dt: Float) {
        guard engineReady else { return }
        // The levels walk toward where they should be: slowly at a yard limit
        // sign, quickly when the train stops.
        let wantYard: Float = engineMode == "yard" ? 0.9 : 0
        let wantBeat: Float = engineMode == "line" ? 0.55 : 0
        let step = dt / (engineMode == "off" ? 0.25 : Sound.fadeS)
        func walk(_ v: Float, _ to: Float) -> Float { v < to ? min(to, v + step) : max(to, v - step) }
        yardLevel = walk(yardLevel, wantYard)
        beatLevel = walk(beatLevel, wantBeat)
        yardNode.volume = yardLevel
        beatNode.volume = beatLevel
        // The yard loop starts from its top each time it is heard again.
        if yardLevel == 0, wantYard == 0, let loop = yardLoop, yardNode.isPlaying, engineMode != "yard" {
            yardNode.stop()
            yardNode.scheduleBuffer(loop, at: nil, options: .loops)
            yardNode.play()
        }
        scheduleBeats()
    }

    /// Lay the exhaust beats down a little ahead of what is being heard.
    private func scheduleBeats() {
        guard engineMode == "line", let beat = beatBuf,
              let nodeTime = beatNode.lastRenderTime,
              let now = beatNode.playerTime(forNodeTime: nodeTime) else { nextBeat = -1; return }
        let sr = beat.format.sampleRate
        let ftS = abs(engineState.mph) * 1.4667 * engineState.timeScale
        let perSec = 4 * ftS / Sound.driverFt
        guard perSec >= 0.2 else { nextBeat = -1; return }
        let gap = AVAudioFramePosition(sr / perSec)
        if nextBeat < now.sampleTime { nextBeat = now.sampleTime + AVAudioFramePosition(sr * 0.02) }
        let ahead = now.sampleTime + AVAudioFramePosition(sr * 0.12)
        let open = max(0, min(1, engineState.throttle))
        while nextBeat < ahead {
            // the first beat of each four a touch heavier, as an engine sounds
            let level = (0.12 + 0.88 * open) * (beatCount % 4 == 0 ? 1 : 0.82)
            if let b = Sound.scaled(beat, by: level) {
                beatNode.scheduleBuffer(b, at: AVAudioTime(sampleTime: nextBeat, atRate: sr))
            }
            nextBeat += gap
            beatCount += 1
        }
    }

    /// A copy of `buffer` that loops without a seam: the quiet lead-in and tail
    /// cut off, and the last moment mixed into the first with an equal-power fade.
    private static func seamless(_ buffer: AVAudioPCMBuffer, blend: Double = 0.15) -> AVAudioPCMBuffer? {
        guard let data = buffer.floatChannelData else { return nil }
        let n = Int(buffer.frameLength), sr = buffer.format.sampleRate
        let channels = Int(buffer.format.channelCount)
        let win = max(1, Int(sr * 0.05))
        var rms: [Float] = []
        var i = 0
        while i < n {
            let end = min(n, i + win)
            var s: Float = 0
            for j in i..<end { s += data[0][j] * data[0][j] }
            rms.append((s / Float(end - i)).squareRoot())
            i += win
        }
        let peak = max(rms.max() ?? 1, 1e-6)
        let loud = { (r: Float) in r / peak > 0.056 }   // within 25 dB of the loudest
        let first = rms.firstIndex(where: loud) ?? 0
        let last = rms.lastIndex(where: loud) ?? (rms.count - 1)
        let start = first * win, stop = min(n, (last + 1) * win)
        let fade = min(Int(blend * sr), (stop - start) / 3)
        let len = stop - start - fade
        guard len > 0, let out = AVAudioPCMBuffer(pcmFormat: buffer.format, frameCapacity: AVAudioFrameCount(len)),
              let dst = out.floatChannelData else { return nil }
        out.frameLength = AVAudioFrameCount(len)
        for c in 0..<channels {
            for k in 0..<len {
                if k < fade {
                    let t = Float(k) / Float(fade)
                    dst[c][k] = data[c][start + k] * sin(t * .pi / 2) + data[c][start + len + k] * cos(t * .pi / 2)
                } else {
                    dst[c][k] = data[c][start + k]
                }
            }
        }
        return out
    }

    /// One beat of the exhaust: a burst of steam, a soft thump under it.
    private static func exhaustBeat(sampleRate sr: Double) -> AVAudioPCMBuffer? {
        let n = Int(sr * 0.24)
        guard let fmt = AVAudioFormat(standardFormatWithSampleRate: sr, channels: 1),
              let out = AVAudioPCMBuffer(pcmFormat: fmt, frameCapacity: AVAudioFrameCount(n)),
              let d = out.floatChannelData?[0] else { return nil }
        out.frameLength = AVAudioFrameCount(n)
        var seed: UInt32 = 12345
        let a1 = Float(exp(-2 * Double.pi * 1600 / sr)), a2 = Float(exp(-2 * Double.pi * 180 / sr))
        var lo: Float = 0, lo2: Float = 0, peak: Float = 0
        for i in 0..<n {
            let t = Float(Double(i) / sr)
            let env = min(1, t / 0.004) * exp(-t / 0.05)
            seed = seed &* 1103515245 &+ 12345
            let x = Float(seed & 0x7fffffff) / Float(0x7fffffff) - 0.5
            lo = (1 - a1) * x + a1 * lo
            lo2 = (1 - a2) * x + a2 * lo2
            let thump = sin(2 * .pi * 70 * t) * exp(-t / 0.03) * 0.35
            d[i] = ((lo - lo2) * 3.2 + thump) * env
            peak = max(peak, abs(d[i]))
        }
        for i in 0..<n { d[i] /= max(peak, 1e-6) }
        return out
    }

    private static func scaled(_ b: AVAudioPCMBuffer, by level: Float) -> AVAudioPCMBuffer? {
        guard let out = AVAudioPCMBuffer(pcmFormat: b.format, frameCapacity: b.frameLength),
              let s = b.floatChannelData?[0], let d = out.floatChannelData?[0] else { return nil }
        out.frameLength = b.frameLength
        for i in 0..<Int(b.frameLength) { d[i] = s[i] * level }
        return out
    }
}
