import Foundation
import Network
import UIKit

/// The link to the dispatcher's box: a small screen and signal light beside the
/// television that follow the train. The box announces itself on the home network
/// as `_addisonbranch._tcp`; the game finds it there, connects, and sends it one
/// line of JSON at a time (see lib/dispatcherBox.js). Nothing else is sent, and
/// nothing leaves the home network. With no box to be found the game plays just
/// the same, and one that is unplugged is taken up again when it comes back.
final class BoxLink {
    static let service = "_addisonbranch._tcp"

    private let queue = DispatchQueue(label: "box")
    private var browser: NWBrowser?
    private var link: NWConnection?
    private var found: [NWEndpoint] = []
    private var retry: DispatchWorkItem?
    private var running = false
    /// The line last sent, and when; and when the one still on its way was sent.
    private var last = Data()
    private var lastAt = Date.distantPast
    private var sending: Date?

    private let lock = NSLock()
    private var up = false
    /// Is a box connected? Read from the frame loop, so the state is only worked
    /// out when there is a box to show it.
    var isUp: Bool { lock.withLock { up } }
    private func setUp(_ on: Bool) { lock.withLock { up = on } }

    init() {
        let nc = NotificationCenter.default
        nc.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in
            self?.queue.async { self?.start() }
        }
        nc.addObserver(forName: UIApplication.didEnterBackgroundNotification, object: nil, queue: .main) { [weak self] _ in
            self?.queue.async { self?.stop() }
        }
        queue.async { [weak self] in self?.start() }
    }

    /// Send the box a state. One the same as the last is sent again only once a
    /// second, to show the game is still there; one line is on its way at a time.
    func send(_ line: Data) {
        queue.async { [weak self] in
            guard let self, let link = self.link, self.isUp else { return }
            let now = Date()
            if let since = self.sending {
                // Nothing heard for five seconds: the box has gone.
                if now.timeIntervalSince(since) > 5 { self.drop() }
                return
            }
            if line == self.last && now.timeIntervalSince(self.lastAt) < 1 { return }
            self.last = line
            self.lastAt = now
            self.sending = now
            link.send(content: line, completion: .contentProcessed { [weak self, weak link] error in
                guard let self, let link, link === self.link else { return }
                self.sending = nil
                if error != nil { self.drop() }
            })
        }
    }

    // Everything below runs on `queue`.

    private func start() {
        if running { return }
        running = true
        browse()
    }

    private func stop() {
        running = false
        retry?.cancel()
        retry = nil
        browser?.cancel()
        browser = nil
        found = []
        close()
    }

    private func browse() {
        browser?.cancel()
        let b = NWBrowser(for: .bonjour(type: BoxLink.service, domain: nil), using: .tcp)
        b.browseResultsChangedHandler = { [weak self, weak b] results, _ in
            guard let self, let b, b === self.browser else { return }
            self.found = results.map(\.endpoint)
            self.connect()
        }
        b.stateUpdateHandler = { [weak self, weak b] state in
            guard let self, let b, b === self.browser else { return }
            // Refused or failed: looked for again later, quietly.
            if case .failed = state { self.browser = nil; b.cancel(); self.again() }
        }
        browser = b
        b.start(queue: queue)
    }

    private func connect() {
        guard running, link == nil, let to = found.first else { return }
        let tcp = NWProtocolTCP.Options()
        tcp.noDelay = true
        tcp.connectionTimeout = 5
        tcp.enableKeepalive = true
        tcp.keepaliveIdle = 5
        tcp.keepaliveInterval = 2
        tcp.keepaliveCount = 3
        let c = NWConnection(to: to, using: NWParameters(tls: nil, tcp: tcp))
        link = c
        c.stateUpdateHandler = { [weak self, weak c] state in
            guard let self, let c, c === self.link else { return }
            switch state {
            case .ready:
                self.last = Data()
                self.sending = nil
                self.setUp(true)
                NSLog("Dispatcher's box connected")
                self.listen(c)
            case .failed, .waiting: self.drop()
            default: break
            }
        }
        c.start(queue: queue)
    }

    /// The box has nothing to say yet; listening tells when it hangs up.
    private func listen(_ c: NWConnection) {
        c.receive(minimumIncompleteLength: 1, maximumLength: 1024) { [weak self, weak c] _, _, done, error in
            guard let self, let c, c === self.link else { return }
            if done || error != nil { self.drop() } else { self.listen(c) }
        }
    }

    private func close() {
        let c = link
        link = nil
        sending = nil
        setUp(false)
        c?.cancel()
    }

    private func drop() {
        if isUp { NSLog("Dispatcher's box lost") }
        close()
        again()
    }

    private func again() {
        guard running, retry == nil else { return }
        let work = DispatchWorkItem { [weak self] in
            guard let self else { return }
            self.retry = nil
            if self.browser == nil { self.browse() } else { self.connect() }
        }
        retry = work
        queue.asyncAfter(deadline: .now() + 3, execute: work)
    }
}
