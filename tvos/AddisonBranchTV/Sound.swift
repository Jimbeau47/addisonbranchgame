import AVFoundation
import UIKit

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
    /// Every recording as it was fetched, so the players can be made afresh.
    private var recordings: [String: Data] = [:]
    private var lastRevive = Date.distantPast
    private var observers: [NSObjectProtocol] = []

    init(urls: [String: String]) {
        Sound.activate()
        for (name, address) in urls {
            // A sound the app carries itself ("/sounds/x.wav", as the website
            // serves it) is read from the bundle.
            if address.hasPrefix("/sounds/") {
                let file = (address as NSString).lastPathComponent
                let base = (file as NSString).deletingPathExtension, ext = (file as NSString).pathExtension
                if let url = Bundle.main.url(forResource: base, withExtension: ext), let data = try? Data(contentsOf: url) {
                    queue.async { [weak self] in
                        self?.recordings[name] = data
                        self?.make(name, from: data)
                    }
                } else {
                    NSLog("Sound %@ is not in the bundle", name)
                }
                continue
            }
            guard let url = URL(string: address) else { continue }
            URLSession.shared.dataTask(with: url) { [weak self] data, _, _ in
                guard let data else {
                    NSLog("Sound %@ could not be loaded", name)
                    return
                }
                self?.queue.async {
                    self?.recordings[name] = data
                    self?.make(name, from: data)
                }
            }.resume()
        }
        // The Apple TV can take the sound away from the app: the TV going to
        // sleep, another app or Siri taking the speakers, a long while idle, or
        // the system's audio service starting over. Each time, the sound is
        // brought back, and the players made afresh when the old ones are dead.
        let nc = NotificationCenter.default
        let session = AVAudioSession.sharedInstance()
        observers = [
            nc.addObserver(forName: AVAudioSession.interruptionNotification, object: session, queue: nil) { [weak self] n in
                let ended = (n.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt) == AVAudioSession.InterruptionType.ended.rawValue
                if ended { self?.revive(rebuild: false) }
            },
            nc.addObserver(forName: AVAudioSession.mediaServicesWereResetNotification, object: session, queue: nil) { [weak self] _ in
                self?.revive(rebuild: true)
            },
            nc.addObserver(forName: AVAudioSession.routeChangeNotification, object: session, queue: nil) { [weak self] _ in
                self?.revive(rebuild: false)
            },
            nc.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: nil) { [weak self] _ in
                self?.revive(rebuild: false)
            },
        ]
    }

    deinit { observers.forEach(NotificationCenter.default.removeObserver) }

    private static func activate() {
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
        try? AVAudioSession.sharedInstance().setActive(true)
    }

    /// One player from its recording (on the sound queue).
    private func make(_ name: String, from data: Data) {
        if name == "working" {
            startEngineAudio(recording: data)
            return
        }
        guard let p = try? AVAudioPlayer(data: data) else {
            NSLog("Sound %@ could not be loaded", name)
            return
        }
        p.enableRate = true
        p.prepareToPlay()
        if name == "extraWorking" { p.numberOfLoops = -1 }
        players[name] = p
    }

    /// Brings the sound back: the audio session made active again, and with
    /// `rebuild` every player made afresh from its recording.
    func revive(rebuild: Bool) {
        queue.async { [self] in
            Sound.activate()
            guard rebuild else { return }
            lastRevive = Date()
            ticker?.cancel()
            ticker = nil
            yardPlayer = nil
            beatPlayers = []
            clackPlayers = []
            beatStarted = [:]
            players = [:]
            for (name, data) in recordings { make(name, from: data) }
        }
    }

    /// A player that will not start means the sound was taken away: bring it
    /// back, making the players afresh, at most once every few seconds.
    private func started(_ ok: Bool) {
        guard !ok, Date().timeIntervalSince(lastRevive) > 5 else { return }
        lastRevive = Date()
        revive(rebuild: true)
    }

    /// The whistle, from the top, at the rate the branch is being walked.
    func whistle(rate: Float) {
        queue.async { [self] in
            guard let p = players["whistle"] else { return }
            p.stop()
            p.currentTime = 0
            p.rate = rate
            started(p.play())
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
            started(p.play())
        }
    }

    /// The work extra's whistle, a touch lower than our own, quieter far off.
    func extraWhistle(volume: Float) {
        queue.async { [self] in
            guard let p = players["extraWhistle"] else { return }
            p.stop()
            p.currentTime = 0
            p.rate = 1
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
    /// Both are played through ordinary audio players, made from sound files the
    /// app writes for itself, as every other sound in the run is.
    private var yardPlayer: AVAudioPlayer?
    private var beatPlayers: [AVAudioPlayer] = []
    private var clackPlayers: [AVAudioPlayer] = []
    private var clackNext = 0
    /// When each beat player started, to cut a beat short as the next comes at speed.
    private var beatStarted: [Int: (at: Double, cut: Double)] = [:]
    private var engineClock = 0.0
    /// The eight beats in chuffs.wav: where each starts, and how long it rings.
    private static let chuffOffsets = [0.0, 0.305, 0.6, 0.9, 1.18, 1.48, 1.785, 2.08]
    private static let chuffLengths = [0.305, 0.295, 0.3, 0.28, 0.3, 0.305, 0.295, 0.27]
    private var engineMode = "off"
    private var engineState = (mph: 0.0, throttle: Float(0), timeScale: 1.0)
    private var yardLevel: Float = 0, beatLevel: Float = 0
    private var beatPhase = 0.0
    private var beatCount = 0
    private var ticker: DispatchSourceTimer?
    private static let driverFt = Double.pi * 63 / 12   // a 63 in driving wheel, once round
    private static let fadeS: Float = 1.2

    private func startEngineAudio(recording: Data) {
        let dir = FileManager.default.temporaryDirectory
        let rawURL = dir.appendingPathComponent("working.wav")
        guard (try? recording.write(to: rawURL)) != nil,
              let file = try? AVAudioFile(forReading: rawURL),
              let raw = AVAudioPCMBuffer(pcmFormat: file.processingFormat, frameCapacity: AVAudioFrameCount(file.length)),
              (try? file.read(into: raw)) != nil,
              let loop = Sound.seamless(raw),
              let loopURL = Sound.write(loop, to: dir.appendingPathComponent("working-loop.caf")),
              let chuffs = Sound.bundled("chuffs"),
              let clacks = Sound.bundled("clacks"),
              let yard = try? AVAudioPlayer(contentsOf: loopURL) else {
            NSLog("Engine sound could not be prepared")
            return
        }
        yard.numberOfLoops = -1
        yard.volume = 0
        yard.prepareToPlay()
        yardPlayer = yard
        // Eight recorded exhaust beats, two turns of the drivers, each with a
        // player of its own and played in turn (the same beats as the website's).
        beatPlayers = zip(Sound.chuffOffsets, Sound.chuffLengths).enumerated().compactMap { k, piece in
            guard let beat = Sound.slice(chuffs, from: piece.0, length: piece.1, fadeOut: 0.05),
                  let url = Sound.write(beat, to: dir.appendingPathComponent("chuff-\(k).caf")) else { return nil }
            let p = try? AVAudioPlayer(contentsOf: url)
            p?.enableRate = true
            p?.prepareToPlay()
            return p
        }
        // Four wheel clacks, two players each, so a truck's two axles can overlap.
        clackPlayers = (0..<8).compactMap { i in
            let k = i % 4
            guard let clack = Sound.slice(clacks, from: 0.16 * Double(k), length: 0.16, fadeOut: 0.09),
                  let url = Sound.write(clack, to: dir.appendingPathComponent("clack-\(k).caf")) else { return nil }
            let p = try? AVAudioPlayer(contentsOf: url)
            p?.enableRate = true
            p?.prepareToPlay()
            return p
        }
        let t = DispatchSource.makeTimerSource(queue: queue)
        t.schedule(deadline: .now(), repeating: .milliseconds(20))
        t.setEventHandler { [weak self] in self?.engineTick(dt: 0.02) }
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
        guard let yard = yardPlayer else { return }
        // The levels walk toward where they should be: slowly at a yard limit
        // sign, quickly when the train stops.
        let wantYard: Float = engineMode == "yard" ? 0.9 : 0
        let wantBeat: Float = engineMode == "line" ? 0.55 : 0
        let step = dt / (engineMode == "off" ? 0.25 : Sound.fadeS)
        func walk(_ v: Float, _ to: Float) -> Float { v < to ? min(to, v + step) : max(to, v - step) }
        yardLevel = walk(yardLevel, wantYard)
        beatLevel = walk(beatLevel, wantBeat)
        if yardLevel > 0 {
            yard.volume = yardLevel
            if !yard.isPlaying {
                yard.currentTime = 0
                started(yard.play())
            }
        } else if yard.isPlaying {
            yard.stop()
        }
        // The exhaust: a beat each time the drivers have turned a quarter round.
        // The beats follow the train's own speed, not the rate of time.
        let ftS = abs(engineState.mph) * 1.4667
        let perSec = 4 * ftS / Sound.driverFt
        let open = max(0, min(1, engineState.throttle))
        engineClock += Double(dt)
        // At speed a beat is cut short as the next comes, so they roll together.
        for (k, s) in beatStarted where engineClock - s.at > s.cut {
            let p = beatPlayers[k]
            p.volume *= 0.3
            if p.volume < 0.01 { p.stop(); beatStarted[k] = nil }
        }
        guard beatLevel > 0, perSec >= 0.2, !beatPlayers.isEmpty else { beatPhase = 0; return }
        beatPhase += Double(dt) * perSec
        guard beatPhase >= 1 else { return }
        beatPhase = beatPhase.truncatingRemainder(dividingBy: 1)
        let level = 0.2 + 0.8 * open
        let k = beatCount % beatPlayers.count
        let p = beatPlayers[k]
        beatCount += 1
        p.stop()
        p.currentTime = 0
        p.rate = Float.random(in: 0.97...1.03)
        beatStarted[k] = (engineClock, min(Sound.chuffLengths[k % Sound.chuffLengths.count], 1.15 / perSec + 0.02))
        p.volume = beatLevel * level
        p.play()
    }

    /// A truck over the points: its two axles clack `gap` seconds apart.
    func clack(gap: Double, gain: Float) {
        queue.async { [self] in
            guard clackPlayers.count >= 2 else { return }
            for (i, delay) in [0, gap].enumerated() {
                let p = clackPlayers[(clackNext + Int.random(in: 0..<4) * 2) % clackPlayers.count]
                clackNext += 1
                p.volume = 0.7 * gain * (i == 0 ? 1 : 0.85)
                p.rate = Float.random(in: 0.95...1.05)
                p.currentTime = 0
                p.play(atTime: p.deviceCurrentTime + delay)
            }
        }
    }

    /// A buffer written out as a sound file the players can open.
    private static func write(_ buffer: AVAudioPCMBuffer, to url: URL) -> URL? {
        try? FileManager.default.removeItem(at: url)
        guard let f = try? AVAudioFile(forWriting: url, settings: buffer.format.settings,
                                       commonFormat: buffer.format.commonFormat, interleaved: buffer.format.isInterleaved),
              (try? f.write(from: buffer)) != nil else { return nil }
        return url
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

    /// A piece of a recording, `from` seconds in and `length` long, faded at both ends.
    private static func slice(_ src: AVAudioPCMBuffer, from: Double, length: Double, fadeOut: Double = 0.02) -> AVAudioPCMBuffer? {
        let sr = src.format.sampleRate
        let start = Int(from * sr), n = min(Int(length * sr), Int(src.frameLength) - start)
        guard n > 0, let data = src.floatChannelData?[0],
              let fmt = AVAudioFormat(standardFormatWithSampleRate: sr, channels: 1),
              let out = AVAudioPCMBuffer(pcmFormat: fmt, frameCapacity: AVAudioFrameCount(n)),
              let d = out.floatChannelData?[0] else { return nil }
        out.frameLength = AVAudioFrameCount(n)
        let fi = Int(0.003 * sr), fo = Int(fadeOut * sr)
        for i in 0..<n {
            var g: Float = 1
            if i < fi { g = Float(i) / Float(fi) }
            if i > n - fo { g *= Float(n - i) / Float(fo) }
            d[i] = data[start + i] * g
        }
        return out
    }

    /// A sound file shipped with the app, read whole.
    private static func bundled(_ name: String) -> AVAudioPCMBuffer? {
        guard let url = Bundle.main.url(forResource: name, withExtension: "wav"),
              let file = try? AVAudioFile(forReading: url),
              let buf = AVAudioPCMBuffer(pcmFormat: file.processingFormat, frameCapacity: AVAudioFrameCount(file.length)),
              (try? file.read(into: buf)) != nil else { return nil }
        return buf
    }

}
