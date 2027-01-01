import UIKit

// The crew's paperwork, on a sheet of paper over the run: the time table, the
// dispatcher's train orders and the order book, the running scorecard, the
// rulebook, the station track maps, and the logbook page posted when a trip is
// complete. Everything on it comes from the web game's own data through the
// core, so both print alike.
//
// Siri Remote: up/down picks a document or scrolls the page, a click of the
// centre opens it (on an order, takes it into the book), Play/Pause turns from
// the order sheet to the book and back, Menu goes back and then closes.
final class Paperwork: UIView {
    enum Page { case signIn, menu, timetable, orders, book, waybills, scorecard, pastCards, rulebook, maps, controls, logbook, abandon }

    private(set) var page: Page = .menu
    var isOpen: Bool { !isHidden }
    /// The crew closed the logbook: the next leg begins.
    var onLogbookClosed: (() -> Void)?
    /// The crew has chosen to give up the run, unrecorded.
    var onAbandon: (() -> Void)?
    /// The crew signed the page at Leicester Junction: the run may begin.
    var onSigned: (() -> Void)?
    /// The crew chose a new page: the game asks for their name.
    var onNewName: (() -> Void)?

    private let core: Core
    private let card = UIView()
    private let heading = UILabel()
    private let scroll = UIScrollView()
    private let body = UILabel()
    private let hint = UILabel()
    private var menuIndex = 0
    private let menuItems: [(String, Page)] = [
        ("Timetable", .timetable), ("Train orders", .orders), ("Waybills", .waybills), ("Scorecard", .scorecard), ("Past scorecards", .pastCards), ("Rulebook", .rulebook), ("Station maps", .maps), ("Controls", .controls), ("Abandon this run", .abandon)
    ]
    private var trip: [String: Any] = [:]
    /// The name picked on the sign-in page; one past the names is a new page.
    private var signIndex = 0
    private var signNames: [String] = []
    /// The bill on top of the stack.
    private var billIndex = 0
    /// The station map showing: 0 is the page on reading them, then LJ to LP.
    private var mapIndex = 0
    /// The saved scorecard showing, newest first.
    private var cardIndex = 0

    private static let paper = UIColor(red: 0.93, green: 0.89, blue: 0.80, alpha: 1)
    private static let ink = UIColor(red: 0.18, green: 0.15, blue: 0.12, alpha: 1)
    private static let blue = UIColor(red: 0.10, green: 0.24, blue: 0.36, alpha: 1)
    private static let green = UIColor(red: 0.12, green: 0.30, blue: 0.17, alpha: 1)
    private static let red = UIColor(red: 0.54, green: 0.11, blue: 0.11, alpha: 1)

    private static func serif(_ size: CGFloat, bold: Bool = false, italic: Bool = false) -> UIFont {
        var name = "Georgia"
        if bold && italic { name = "Georgia-BoldItalic" } else if bold { name = "Georgia-Bold" } else if italic { name = "Georgia-Italic" }
        return UIFont(name: name, size: size) ?? .systemFont(ofSize: size, weight: bold ? .bold : .regular)
    }

    init(core: Core) {
        self.core = core
        super.init(frame: .zero)
        backgroundColor = UIColor(white: 0, alpha: 0.55)
        isHidden = true
        translatesAutoresizingMaskIntoConstraints = false
        // Display only: the remote's presses go to the game, which hands them here.
        // A focusable scroll view would take them for itself.
        isUserInteractionEnabled = false

        card.backgroundColor = Paperwork.paper
        card.layer.cornerRadius = 6
        card.layer.borderWidth = 3
        card.layer.borderColor = UIColor(red: 0.45, green: 0.12, blue: 0.08, alpha: 1).cgColor
        card.translatesAutoresizingMaskIntoConstraints = false
        addSubview(card)

        heading.font = Paperwork.serif(34, bold: true)
        heading.textColor = Paperwork.blue
        heading.textAlignment = .center
        heading.numberOfLines = 2
        body.numberOfLines = 0
        hint.font = Paperwork.serif(22, italic: true)
        hint.textColor = Paperwork.ink.withAlphaComponent(0.75)
        hint.textAlignment = .center
        scroll.addSubview(body)
        for v in [heading, scroll, hint] {
            v.translatesAutoresizingMaskIntoConstraints = false
            card.addSubview(v)
        }
        body.translatesAutoresizingMaskIntoConstraints = false

        NSLayoutConstraint.activate([
            card.centerXAnchor.constraint(equalTo: centerXAnchor),
            // Shorter than the screen and high on it, so the crew strip stays
            // in view beneath the papers.
            card.topAnchor.constraint(equalTo: topAnchor, constant: 40),
            card.widthAnchor.constraint(equalToConstant: 1500),
            card.heightAnchor.constraint(equalToConstant: 800),
            heading.topAnchor.constraint(equalTo: card.topAnchor, constant: 36),
            heading.leadingAnchor.constraint(equalTo: card.leadingAnchor, constant: 60),
            heading.trailingAnchor.constraint(equalTo: card.trailingAnchor, constant: -60),
            scroll.topAnchor.constraint(equalTo: heading.bottomAnchor, constant: 24),
            scroll.leadingAnchor.constraint(equalTo: card.leadingAnchor, constant: 70),
            scroll.trailingAnchor.constraint(equalTo: card.trailingAnchor, constant: -70),
            scroll.bottomAnchor.constraint(equalTo: hint.topAnchor, constant: -18),
            hint.leadingAnchor.constraint(equalTo: card.leadingAnchor, constant: 40),
            hint.trailingAnchor.constraint(equalTo: card.trailingAnchor, constant: -40),
            hint.bottomAnchor.constraint(equalTo: card.bottomAnchor, constant: -28),
            body.topAnchor.constraint(equalTo: scroll.contentLayoutGuide.topAnchor),
            body.leadingAnchor.constraint(equalTo: scroll.contentLayoutGuide.leadingAnchor),
            body.trailingAnchor.constraint(equalTo: scroll.contentLayoutGuide.trailingAnchor),
            body.bottomAnchor.constraint(equalTo: scroll.contentLayoutGuide.bottomAnchor),
            body.widthAnchor.constraint(equalTo: scroll.frameLayoutGuide.widthAnchor),
        ])
    }

    required init?(coder: NSCoder) { fatalError() }

    // MARK: Opening and closing

    func open(_ p: Page = .menu) {
        isHidden = false
        show(p)
    }

    /// The previous or next document on the list (the gamepad's LB / RB).
    func cycleDocument(_ d: Int) {
        let docs = menuItems.map { $0.1 }
        guard isOpen, page != .signIn, page != .logbook, !docs.isEmpty else { return }
        let here = docs.firstIndex(of: page == .book ? .orders : page) ?? (d > 0 ? -1 : 0)
        let next = docs[(here + d + docs.count) % docs.count]
        if next == .waybills { billIndex = 0 }
        if next == .maps { mapIndex = 0 }
        if next == .pastCards { cardIndex = 0 }
        show(next)
    }

    /// Opens a document, or closes it if it is the one already up.
    func toggle(_ p: Page) {
        if isOpen && (page == p || (p == .orders && page == .book)) { close() }
        else if !isOpen || (page != .signIn && page != .logbook) { open(p) }
    }

    func close() {
        isHidden = true
    }

    /// Back a page: from a document to the list, from the list back to the run.
    func back() {
        handle(.menu)
    }

    /// The gamepad's right stick: scroll the page.
    func scrollBy(_ dy: CGFloat) {
        guard isOpen, page != .menu, page != .signIn else { return }
        let maxY = max(0, scroll.contentSize.height - scroll.bounds.height)
        scroll.setContentOffset(CGPoint(x: 0, y: min(maxY, max(0, scroll.contentOffset.y + dy))), animated: false)
    }

    /// The logbook page for a finished trip; it is posted to the logbook kept on
    /// this Apple TV first, while the last points are still showing.
    func postLogbook(_ report: [String: Any]) {
        Logbook.post(score: report["score"] as? Int ?? 0, percent: (report["percent"] as? NSNumber)?.intValue, direction: report["dir"] as? String ?? "west",
                     perfect: report["perfect"] as? Bool ?? false, rules: (report["rules"] as? NSNumber)?.intValue, card: report["card"] as? [String: Any])
    }

    func openLogbook(_ report: [String: Any]) {
        trip = report
        open(.logbook)
    }

    // MARK: The remote

    /// A press while the paperwork is up. Every press is the paperwork's.
    func handle(_ type: UIPress.PressType) {
        switch type {
        case .upArrow, .downArrow:
            let d = type == .upArrow ? -1 : 1
            if page == .signIn {
                signIndex = (signIndex + d + signNames.count + 1) % (signNames.count + 1)
                show(.signIn)
            } else if page == .menu {
                menuIndex = (menuIndex + d + menuItems.count) % menuItems.count
                show(.menu)
            } else {
                let maxY = max(0, scroll.contentSize.height - scroll.bounds.height)
                let y = min(maxY, max(0, scroll.contentOffset.y + CGFloat(d) * 160))
                scroll.setContentOffset(CGPoint(x: 0, y: y), animated: true)
            }
        case .select:
            switch page {
            case .signIn:
                if signIndex < signNames.count { sign(signNames[signIndex]) } else { onNewName?() }
            case .menu:
                if menuItems[menuIndex].1 == .waybills { billIndex = 0 }
                if menuItems[menuIndex].1 == .maps { mapIndex = 0 }
                if menuItems[menuIndex].1 == .pastCards { cardIndex = 0 }
                show(menuItems[menuIndex].1)
            case .orders: show(.book)
            case .logbook: closeLogbook()
            case .abandon:
                close()
                onAbandon?()
            default: break
            }
        case .leftArrow, .rightArrow:
            if page == .waybills {
                billIndex += type == .rightArrow ? 1 : -1
                show(.waybills)
            } else if page == .maps {
                mapIndex += type == .rightArrow ? 1 : -1
                show(.maps)
            } else if page == .pastCards {
                cardIndex += type == .rightArrow ? 1 : -1
                show(.pastCards)
            }
        case .playPause:
            if page == .orders { show(.book) } else if page == .book { show(.orders) }
        case .menu:
            switch page {
            case .signIn: break
            case .menu: close()
            case .logbook: closeLogbook()
            case .book: show(.orders)
            default: show(.menu)
            }
        default: break
        }
    }

    /// The dispatcher's logbook at Leicester Junction, open on a fresh page.
    func openSignIn() {
        signNames = Logbook.names()
        let latest = Logbook.latestName()?.lowercased()
        signIndex = signNames.firstIndex { $0.lowercased() == latest } ?? signNames.count
        open(.signIn)
    }

    /// The crew writes their name on the page and goes out to the engine.
    func sign(_ name: String) {
        let n = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !n.isEmpty else { return }
        Logbook.sign(name: n, position: core.rank(trips: Logbook.trips(n)))
        close()
        onSigned?()
    }

    private func closeLogbook() {
        close()
        onLogbookClosed?()
    }

    // MARK: Pages

    private func show(_ p: Page, note: String? = nil) {
        page = p
        let text = NSMutableAttributedString()
        switch p {
        case .signIn: signInPage(text)
        case .menu:
            heading.text = "Addison Branch · Documents"
            for (i, item) in menuItems.enumerated() {
                let on = i == menuIndex
                var name = item.0
                if item.1 == .orders {
                    let n = core.orderBook().count
                    if n > 0 { name += "  (\(n) in the book)" }
                }
                add(text, (on ? "\u{25B6}\u{FE0E}  " : "     ") + name + "\n", size: 40, bold: on, color: on ? Paperwork.blue : Paperwork.ink, space: 22)
            }
            hint.text = "Up / down to choose · click or A to open · Menu or View to go back to the run"
        case .timetable: timetablePage(text)
        case .orders: orderPage(text, note: note)
        case .book: bookPage(text)
        case .waybills: waybillPage(text)
        case .scorecard: scorecardPage(text)
        case .pastCards: pastCardsPage(text)
        case .rulebook: rulebookPage(text)
        case .maps: mapsPage(text)
        case .controls: controlsPage(text)
        case .logbook: logbookPage(text)
        case .abandon:
            heading.text = "Abandon this run?"
            let east = core.currentLeg() == "east"
            add(text, "The run is given up and forgotten. Nothing is written in the logbook, and the score so far is thrown away.\n", size: 32, space: 24)
            add(text, "A fresh \(east ? "eastbound run is made up at Larrabee's Point" : "westbound run is made up at Leicester Junction"), with a new draw of cars and new train orders, at the start of the timetable.\n", size: 32, space: 24)
            add(text, "Click or A to abandon the run · Menu or B to go back", size: 30, bold: true, color: Paperwork.red, align: .center, space: 0)
            hint.text = ""
        }
        body.attributedText = text
        scroll.setContentOffset(.zero, animated: false)
    }

    private func add(_ s: NSMutableAttributedString, _ str: String, size: CGFloat = 26, bold: Bool = false, italic: Bool = false,
                     color: UIColor = Paperwork.ink, align: NSTextAlignment = .left, space: CGFloat = 6, tabs: [CGFloat] = [],
                     indent: CGFloat = 0) {
        let para = NSMutableParagraphStyle()
        para.alignment = align
        para.paragraphSpacing = space
        para.lineSpacing = 3
        para.tabStops = tabs.map { NSTextTab(textAlignment: .left, location: $0) }
        para.headIndent = indent
        s.append(NSAttributedString(string: str, attributes: [
            .font: Paperwork.serif(size, bold: bold, italic: italic), .foregroundColor: color, .paragraphStyle: para
        ]))
    }

    private func signInPage(_ s: NSMutableAttributedString) {
        heading.text = "Rutland Railroad Company\nLeicester Junction Dispatch Station"
        add(s, "Engineers must sign in with the dispatcher at Leicester Junction before handling trains on the Addison Branch. If you are a new crew member, you'll need to enter your name on a new page in the station logbook.\n", size: 24, align: .center, space: 8)
        add(s, "You're automatically a section hand the first time you play. Every trip you finish earns a credit, one more for 75% or better of the points possible, and five more for a Perfect Game. Brakeman at 4 credits, Fireman at 10, Engineer at 18, and Conductor at 30 with at least one Perfect Game.\n", size: 22, italic: true, align: .center, space: 22)
        let rows = signNames + ["New crew member…"]
        for (i, name) in rows.enumerated() {
            let on = i == signIndex
            add(s, (on ? "\u{25B6}\u{FE0E}  " : "     ") + name + "\n", size: 32, bold: on, color: on ? Paperwork.blue : Paperwork.ink, space: 10)
        }
        let picked = signIndex < signNames.count ? signNames[signIndex] : ""
        let position = core.rank(trips: picked.isEmpty ? [] : Logbook.trips(picked))
        let f = DateFormatter()
        f.dateFormat = "MMMM d, yyyy\th:mm a"
        let tabs: [CGFloat] = [0, 330, 520]
        add(s, "\nDate\tTime\tPosition\n", size: 22, bold: true, color: Paperwork.blue, space: 4, tabs: tabs)
        add(s, "\(f.string(from: Date()))\t\(position)\n", size: 26, space: 22, tabs: tabs)
        add(s, "Top Scorers\n", size: 24, bold: true, align: .center, space: 6)
        let top = Logbook.top(edition: core.rulesEdition())
        for (i, place) in ["1st.", "2nd.", "3rd."].enumerated() {
            let line = i < top.count ? "\(place)  \(top[i].name)   \(top[i].score) PT" : "\(place)  —"
            add(s, line + "\n", size: 24, align: .center, space: 4)
        }
        hint.text = "Up / down to pick your name · click to sign the logbook"
    }

    private func timetablePage(_ s: NSMutableAttributedString) {
        let t = core.timetable()
        heading.text = t["title"] as? String ?? "Time Table"
        add(s, (t["effective"] as? String ?? "") + "\n", italic: true, align: .center, space: 20)
        let tabs: [CGFloat] = [0, 300, 430, 770]
        add(s, "Station\tMiles\t\(t["south"] as? String ?? "")\t\(t["north"] as? String ?? "")\n", size: 24, bold: true, color: Paperwork.blue, space: 12, tabs: tabs)
        for stop in t["stops"] as? [[String: Any]] ?? [] {
            add(s, "\(stop["name"] ?? "")\t\(stop["miles"] ?? "")\t\(stop["south"] ?? "")\t\(stop["north"] ?? "")\n", size: 28, space: 10, tabs: tabs)
        }
        add(s, "\nL leave · A arrive · s regular stop\n", size: 22, italic: true, space: 16)
        for rule in t["rules"] as? [String] ?? [] { add(s, rule + "\n", size: 24, space: 8) }
        hint.text = "Up / down to scroll · Menu for the documents"
    }

    private func orderPage(_ s: NSMutableAttributedString, note: String?) {
        let o = core.orderSheet()
        guard o["no"] != nil else {
            heading.text = "Train Orders"
            add(s, "No train order picked up yet this leg.\n", size: 30, italic: true, align: .center, space: 14)
            add(s, "An order waiting for the train hangs as a white square on the train order hook at the station. It is picked up as the engine goes by.\n", size: 24, align: .center)
            hint.text = "Play/Pause for the order book · Menu for the documents"
            return
        }
        heading.text = "Rutland Railway Corporation\nTrain Order No. \(o["no"] ?? "")"
        add(s, "Addison Sub-Division · east end Leicester Jct. · west end Larrabees Point\n", size: 20, italic: true, align: .center, space: 18)
        add(s, "Date  \(o["date"] ?? "")        Made at  \(o["madeAt"] ?? "")\n", size: 26, space: 10)
        add(s, "To  C & E  \(o["trainLabel"] ?? "No. 457") \(o["direction"] ?? "North") at \(o["addressAt"] ?? "")\n\n", size: 26, space: 10)
        for line in o["lines"] as? [String] ?? [] { add(s, line + "\n", size: 38, bold: true, space: 6) }
        add(s, "\nDelivered at \(o["deliveredAt"] ?? "")  \(o["effective"] ?? "")\n", size: 26, space: 10)
        add(s, "Conductor and engineman must each have a copy of this order.\n", size: 22, italic: true, space: 10)
        if let note { add(s, "\n" + note + "\n", size: 26, bold: true, color: Paperwork.green, align: .center) }
        hint.text = "Play/Pause for the order book · Menu for the documents"
    }

    private func bookPage(_ s: NSMutableAttributedString) {
        let book = core.orderBook()
        heading.text = "Order Book · \(book.count) order\(book.count == 1 ? "" : "s")"
        if book.isEmpty { add(s, "No orders picked up yet this leg.\n", italic: true, align: .center) }
        for o in book.reversed() {
            add(s, "No. \(o["no"] ?? "")   \(o["date"] ?? "")   delivered at \(o["deliveredAt"] ?? "") \(o["checkedAt"] ?? "")\n", size: 24, bold: true, color: Paperwork.blue, space: 4)
            add(s, (o["lines"] as? [String] ?? []).joined(separator: " ") + "\n", size: 28, space: 22)
        }
        hint.text = "Up / down to scroll · Play/Pause for the order sheet · Menu for the documents"
    }

    /// One bill at a time, as the conductor reads the top of his stack.
    private func waybillPage(_ s: NSMutableAttributedString) {
        let bills = core.waybills()
        hint.text = "Left / right for the next bill · Menu for the documents"
        guard !bills.isEmpty else {
            heading.text = "Waybills"
            add(s, "No waybills on this train.\n", italic: true, align: .center)
            return
        }
        billIndex = (billIndex % bills.count + bills.count) % bills.count
        let b = bills[billIndex]
        func t(_ k: String) -> String { b[k] as? String ?? "" }
        heading.text = "Rutland Railroad · Way-Bill\nBill \(billIndex + 1) of \(bills.count)"
        let tabs: [CGFloat] = [0, 220]
        add(s, "Car No.\t\(t("number"))   \(t("road"))\n", size: 34, bold: true, space: 4, tabs: tabs)
        add(s, "\t\(t("kind"))\n", size: 24, italic: true, space: 18, tabs: tabs)
        add(s, "From\t\(t("from"))\n", size: 30, bold: true, color: UIColor(red: 0.36, green: 0.16, blue: 0.43, alpha: 1), space: 10, tabs: tabs)
        add(s, "To\t\(t("to"))\n", size: 32, space: 10, tabs: tabs)
        add(s, "Via\tAddison Br.\n", size: 28, space: 10, tabs: tabs)
        add(s, "Consignee\t\(t("consignee"))\n", size: 30, space: 10, tabs: tabs)
        add(s, "Billed\t\(t("date"))     \(t("lading"))\n", size: 28, space: 22, tabs: tabs)
        if (b["delivered"] as? Bool) == true {
            add(s, "DELIVERED\n", size: 40, bold: true, color: Paperwork.red, align: .center)
        } else if !t("note").isEmpty {
            add(s, t("note") + "\n", size: 30, italic: true, color: Paperwork.blue, align: .center)
        }
    }

    private func scorecardPage(_ s: NSMutableAttributedString) {
        let c = core.scorecard()
        let finished = (c["finished"] as? Bool) == true
        heading.text = "\(finished ? "Final Scorecard" : "Running Scorecard") · \(c["leg"] ?? "") (\(c["route"] ?? ""))"
        add(s, "Score  \(c["score"] ?? "")     opened at \(c["start"] ?? 100)\n", size: 36, bold: true, color: Paperwork.blue, align: .center, space: 20)
        if finished {
            add(s, "The trip just finished. This card is kept until the next leg moves off, and saved under Past scorecards.\n", size: 22, italic: true, align: .center, space: 16)
            summaryRows(s, c["summary"] as? [[Any]] ?? [])
        }
        scoreRows(s, c["rows"] as? [[String: Any]] ?? [])
        if finished { endPictures(s, c["ends"]) }
        hint.text = "Up / down to scroll · Menu for the documents"
    }

    /// The trip in a few lines: how each kind of work went.
    private func summaryRows(_ s: NSMutableAttributedString, _ rows: [[Any]]) {
        guard !rows.isEmpty else { return }
        for r in rows where r.count >= 2 {
            add(s, "\(r[0])\t\(r[1])\n", size: 26, space: 4, tabs: [0, 300], indent: 300)
        }
        add(s, "\n", size: 10)
    }

    /// Every finished trip's scorecard, kept on the Apple TV: left / right to turn.
    private func pastCardsPage(_ s: NSMutableAttributedString) {
        let cards = Logbook.cards()
        hint.text = "Left / right for older and newer cards · up / down to scroll · Menu for the documents"
        guard !cards.isEmpty else {
            heading.text = "Past Scorecards"
            add(s, "No trips finished yet. Each finished trip's scorecard is kept here.\n", size: 28, italic: true, align: .center)
            return
        }
        cardIndex = (cardIndex % cards.count + cards.count) % cards.count
        let e = cards[cardIndex]
        let c = e.card
        heading.text = "Scorecard · \(c["leg"] ?? "") (\(c["route"] ?? ""))  ·  \(cardIndex + 1) of \(cards.count)"
        add(s, "\(e.name)  ·  \(e.date)\n", size: 26, italic: true, align: .center, space: 6)
        add(s, "Final score  \(c["score"] ?? "")\n", size: 36, bold: true, color: Paperwork.blue, align: .center, space: 16)
        summaryRows(s, c["summary"] as? [[Any]] ?? [])
        scoreRows(s, c["rows"] as? [[String: Any]] ?? [])
        endPictures(s, c["ends"])
    }

    /// Where the cars ended up: a station map for each station where the trip
    /// left cars, every car drawn where it came to rest with its number.
    private func endPictures(_ s: NSMutableAttributedString, _ ends: Any?) {
        guard let ends, !(ends is NSNull) else { return }
        let all = core.endMaps(ends)
        let maps = all["maps"] as? [[String: Any]] ?? []
        guard !maps.isEmpty else { return }
        add(s, "\nWhere the cars ended up\n", size: 34, bold: true, color: Paperwork.blue, align: .center, space: 4)
        add(s, "\(all["legend"] as? String ?? "")\n", size: 22, italic: true, align: .center, space: 14)
        for m in maps {
            add(s, "\(m["code"] as? String ?? "")  \(m["name"] as? String ?? "")\n", size: 28, bold: true, align: .center, space: 6)
            let image = Paperwork.drawMap(m, width: 1400)
            let attach = NSTextAttachment()
            attach.image = image
            attach.bounds = CGRect(origin: .zero, size: image.size)
            let pic = NSMutableAttributedString(attachment: attach)
            let para = NSMutableParagraphStyle()
            para.alignment = .center
            para.paragraphSpacing = 22
            pic.addAttribute(.paragraphStyle, value: para, range: NSRange(location: 0, length: pic.length))
            s.append(pic)
            add(s, "\n", size: 10)
        }
    }

    /// The point events, one line each: time, milepost, what, points and total.
    private func scoreRows(_ s: NSMutableAttributedString, _ rows: [[String: Any]]) {
        if rows.isEmpty {
            add(s, "No point events yet on this leg. Whistle for highway crossings, hold the speed limits, and arrive on time.\n", italic: true, align: .center)
        } else {
            let tabs: [CGFloat] = [0, 130, 250, 1170, 1270]
            add(s, "Time\tMP\tEvent\tPts\tTotal\n", size: 22, bold: true, color: Paperwork.blue, space: 10, tabs: tabs)
            for r in rows {
                let pts = (r["points"] as? NSNumber)?.intValue ?? 0
                let line = NSMutableAttributedString()
                add(line, "\(r["clock"] ?? "")\t\(r["mp"] ?? "")\t\(r["label"] ?? "")\t", size: 24, space: 8, tabs: tabs, indent: 250)
                add(line, (pts > 0 ? "+\(pts)" : "\(pts)") + "\t", size: 24, bold: true, color: pts > 0 ? Paperwork.green : Paperwork.red, space: 8, tabs: tabs)
                add(line, "\(r["total"] ?? "")\n", size: 24, space: 8, tabs: tabs)
                // One line to an entry, however long its words.
                let one = NSMutableParagraphStyle()
                one.paragraphSpacing = 8
                one.tabStops = tabs.map { NSTextTab(textAlignment: .left, location: $0) }
                one.lineBreakMode = .byTruncatingMiddle
                line.addAttribute(.paragraphStyle, value: one, range: NSRange(location: 0, length: line.length))
                s.append(line)
            }
        }
    }

    /// Every control, on one page: the gamepad, the documents and the Siri Remote.
    private func controlsPage(_ s: NSMutableAttributedString) {
        heading.text = "Controls"
        func section(_ title: String, _ rows: [(String, String)]) {
            add(s, title + "\n", size: 36, bold: true, color: Paperwork.blue, space: 10)
            for (key, job) in rows { add(s, "\(key)\t\(job)\n", size: 32, space: 8, tabs: [0, 420], indent: 420) }
            add(s, "\n", size: 10)
        }
        section("Gamepad, driving", [
            ("Left stick", "Throttle: each flick up or down moves it 10%; hold to keep moving"),
            ("Right stick", "Brake: each flick moves it 10%; hold to keep moving"),
            ("LB held + right stick", "Swing the view round, in or out"),
            ("D-pad up / down", "Reverser forward / reverse"),
            ("D-pad left / right", "Line the switch in view for the left / right track"),
            ("A", "Rear of the train (the caboose, or whatever car is last)"),
            ("B", "Engineer; again to look back"),
            ("X", "Fireman; again to look back"),
            ("Y", "The other views in turn: engine, whole train, lineside, overhead, switch"),
            ("RB", "Whistle (the bell rings by itself in yard limits)"),
            ("Left stick press", "Crew strip out / away"),
            ("LT / RT", "Pick a coupler left / right"),
            ("Screenshot button", "Pull the pin at the picked coupler"),
            ("LB tapped", "Job list away / back"),
            ("View", "Documents"),
            ("Menu", "Pause / carry on"),
            ("Right stick press", "Time at 1× / 3×"),
        ])
        section("Gamepad, in the documents", [
            ("D-pad or either stick", "Choose, scroll, turn the waybills (the sticks leave the throttle and brake alone)"),
            ("A", "Open"),
            ("B or View", "Back a page; on the list, back to the run"),
            ("LB / RB", "Previous / next document"),
        ])
        section("Siri Remote", [
            ("Click up / down", "Throttle 10% (down when shut is the brake, 10% a click)"),
            ("Click left / right", "Change view (hold for 1× / 3× time)"),
            ("Click centre", "Whistle (hold to throw the switch in view)"),
            ("Play / Pause", "Reverser"),
            ("Swipe down / up", "Documents / crew strip"),
            ("Menu", "Pause; Menu again goes home"),
        ])
        add(s, "Switches are worked from the Engineer, Fireman and Caboose views, and the one worked is the one in view: ahead of the engine looking forward, behind it looking back, past the end of the train from the caboose — whichever way the train is going. The switch card says what the points will do with your train as they are lined; red means set against you.\n\n", size: 28, space: 6)
        add(s, "The exhaust beats are cut from “Steam engine” by aradlaw (public domain) and the wheel clacks from a recording by Ural-66 (CC0), both on Wikimedia Commons.\n", size: 26, italic: true, space: 6)
        hint.text = "Up / down to scroll · Menu for the documents"
    }

    private func rulebookPage(_ s: NSMutableAttributedString) {
        let r = core.rulebook()
        heading.text = "Rules for Playing the Game"
        func pairs(_ k: String) -> [[Any]] { r[k] as? [[Any]] ?? [] }
        add(s, "Stations, in order\n", size: 34, bold: true, space: 8)
        add(s, pairs("stations").map { "\($0[0])  \($0[1])" }.joined(separator: "   ·   ") + "\n", size: 32, space: 22)
        add(s, "Definitions\n", size: 34, bold: true, space: 8)
        for d in pairs("definitions") {
            add(s, "\(d[0])\t\(d[1])\n", size: 32, space: 8, tabs: [0, 300], indent: 300)
        }
        add(s, "\nScoring\n", size: 34, bold: true, space: 8)
        for p in r["scoring"] as? [String] ?? [] { add(s, p + "\n", size: 32, space: 10) }
        add(s, "\nAdded points\n", size: 34, bold: true, color: Paperwork.green, space: 6)
        for a in pairs("added") { add(s, "+\(a[0])\t\(a[1])\n", size: 32, space: 8, tabs: [0, 100], indent: 100) }
        add(s, "\nSubtracted points\n", size: 34, bold: true, color: Paperwork.red, space: 6)
        for a in pairs("subtracted") { add(s, "−\(a[0])\t\(a[1])\n", size: 32, space: 8, tabs: [0, 100], indent: 100) }
        hint.text = "Up / down to scroll · Menu for the documents"
    }

    // MARK: Station maps

    /// The station track maps, one station to a page, left / right to turn them.
    /// The first page says how to read them and where the facing points are.
    private func mapsPage(_ s: NSMutableAttributedString) {
        let all = core.stationMaps()
        let maps = all["maps"] as? [[String: Any]] ?? []
        let count = maps.count + 1
        mapIndex = (mapIndex % count + count) % count
        hint.text = "Left / right for the next station · up / down to scroll · Menu for the documents"
        if mapIndex == 0 {
            heading.text = "Station Track Maps"
            for p in all["intro"] as? [String] ?? [] { add(s, p + "\n", size: 32, space: 18) }
            add(s, "\nFacing points\n", size: 34, bold: true, color: Paperwork.red, space: 8)
            for m in maps {
                for f in m["facing"] as? [[String: Any]] ?? [] {
                    let dir = f["facing"] as? String ?? ""
                    add(s, "\(m["code"] as? String ?? "")  \(m["name"] as? String ?? "")\tfacing for \(dir)bound trains\n", size: 32, space: 8, tabs: [0, 560], indent: 560)
                }
            }
            add(s, "\nThe maps follow, Leicester Junction to Larrabee's Point: press right.\n", size: 30, italic: true, space: 6)
            return
        }
        let m = maps[mapIndex - 1]
        let mp = (m["mp"] as? NSNumber)?.doubleValue ?? 0
        heading.text = "\(m["code"] as? String ?? "")  \(m["name"] as? String ?? "")  ·  MP \(String(format: "%.2f", mp))  ·  \(mapIndex) of \(maps.count)"
        let image = Paperwork.drawMap(m, width: 1400)
        let attach = NSTextAttachment()
        attach.image = image
        attach.bounds = CGRect(origin: .zero, size: image.size)
        let pic = NSMutableAttributedString(attachment: attach)
        let para = NSMutableParagraphStyle()
        para.alignment = .center
        para.paragraphSpacing = 18
        pic.addAttribute(.paragraphStyle, value: para, range: NSRange(location: 0, length: pic.length))
        s.append(pic)
        add(s, "\n", size: 10)
        for n in m["notes"] as? [String] ?? [] { add(s, "•\t\(n)\n", size: 30, space: 10, tabs: [0, 40], indent: 40) }
    }

    private static func hex(_ h: Any?) -> UIColor? {
        guard var str = h as? String, str.hasPrefix("#") else { return nil }
        str.removeFirst()
        guard let v = UInt32(str, radix: 16) else { return nil }
        return UIColor(red: CGFloat((v >> 16) & 255) / 255, green: CGFloat((v >> 8) & 255) / 255, blue: CGFloat(v & 255) / 255, alpha: 1)
    }

    /// Paints one map's shapes, as the web page's SVG draws them.
    private static func drawMap(_ m: [String: Any], width: CGFloat) -> UIImage {
        let w = CGFloat((m["width"] as? NSNumber)?.doubleValue ?? 1000)
        let h = CGFloat((m["height"] as? NSNumber)?.doubleValue ?? 440)
        let k = width / w
        let format = UIGraphicsImageRendererFormat()
        format.scale = 1
        return UIGraphicsImageRenderer(size: CGSize(width: width, height: h * k), format: format).image { ctx in
            let g = ctx.cgContext
            g.scaleBy(x: k, y: k)
            UIColor(red: 0.937, green: 0.902, blue: 0.824, alpha: 1).setFill()
            g.fill(CGRect(x: 0, y: 0, width: w, height: h))
            func num(_ d: [String: Any], _ key: String) -> CGFloat { CGFloat((d[key] as? NSNumber)?.doubleValue ?? 0) }
            for sh in m["shapes"] as? [[String: Any]] ?? [] {
                switch sh["type"] as? String {
                case "line":
                    let pts = (sh["pts"] as? [[NSNumber]] ?? []).map { CGPoint(x: $0[0].doubleValue, y: $0[1].doubleValue) }
                    guard let first = pts.first else { continue }
                    let path = UIBezierPath()
                    path.move(to: first)
                    pts.dropFirst().forEach { path.addLine(to: $0) }
                    path.lineWidth = num(sh, "width")
                    path.lineCapStyle = .round
                    path.lineJoinStyle = .round
                    (hex(sh["color"]) ?? ink).setStroke()
                    path.stroke()
                case "rect", "circle":
                    let x = num(sh, "x"), y = num(sh, "y")
                    let path: UIBezierPath
                    if sh["type"] as? String == "rect" {
                        path = UIBezierPath(rect: CGRect(x: x, y: y, width: num(sh, "w"), height: num(sh, "h")))
                        path.lineWidth = 2
                    } else {
                        let r = num(sh, "r")
                        path = UIBezierPath(ovalIn: CGRect(x: x - r, y: y - r, width: 2 * r, height: 2 * r))
                        path.lineWidth = (sh["width"] as? NSNumber).map { CGFloat($0.doubleValue) } ?? 3
                    }
                    if let f = hex(sh["fill"]) { f.setFill(); path.fill() }
                    if let c = hex(sh["stroke"]) { c.setStroke(); path.stroke() }
                case "text":
                    let str = sh["text"] as? String ?? ""
                    let font = serif(num(sh, "size"), bold: sh["bold"] as? Bool ?? false, italic: sh["italic"] as? Bool ?? false)
                    let attrs: [NSAttributedString.Key: Any] = [.font: font, .foregroundColor: hex(sh["color"]) ?? ink]
                    let size = (str as NSString).size(withAttributes: attrs)
                    var x = num(sh, "x")
                    switch sh["anchor"] as? String {
                    case "middle": x -= size.width / 2
                    case "end": x -= size.width
                    default: break
                    }
                    // The web places text by its baseline.
                    (str as NSString).draw(at: CGPoint(x: x, y: num(sh, "y") - font.ascender), withAttributes: attrs)
                default: break
                }
            }
        }
    }


    private func logbookPage(_ s: NSMutableAttributedString) {
        heading.text = "Rutland Railroad Company\nLeicester Junction Dispatch Station"
        add(s, "Trip Complete\n", size: 34, bold: true, color: Paperwork.blue, align: .center, space: 4)
        add(s, "\(trip["legName"] ?? "") · \(trip["from"] ?? "") to \(trip["to"] ?? "")\n", size: 26, italic: true, align: .center, space: 24)
        add(s, "Score  \(trip["score"] ?? "")\n", size: 56, bold: true, align: .center, space: 8)
        if let p = trip["percent"] as? NSNumber {
            add(s, "\(p.intValue)% of the points possible\n", size: 32, italic: true, color: Paperwork.blue, align: .center, space: 8)
        }
        add(s, "Branch clock \(trip["clock"] ?? "")\n\n", size: 24, italic: true, align: .center, space: 18)
        if let card = trip["card"] as? [String: Any] {
            add(s, "Scorecard\n", size: 26, bold: true, color: Paperwork.blue, space: 8)
            summaryRows(s, card["summary"] as? [[Any]] ?? [])
            scoreRows(s, card["rows"] as? [[String: Any]] ?? [])
            endPictures(s, card["ends"])
            add(s, "\n", size: 12)
        }
        let tabs: [CGFloat] = [0, 360, 680, 900]
        add(s, "Logbook\n", size: 26, bold: true, color: Paperwork.blue, space: 8)
        add(s, "Date\tName\tDirection\tScore\n", size: 22, bold: true, space: 6, tabs: tabs)
        for e in Logbook.entries().suffix(8).reversed() {
            add(s, "\(e.date)\t\(e.name)\t\(e.direction)\t\(e.score)\n", size: 24, space: 4, tabs: tabs)
        }
        hint.text = "Click or Menu to close the logbook and start the next leg"
    }
}

/// The station logbook kept on this Apple TV, as the web game keeps its own in
/// the browser: a page for each sign-in, and one for each finished trip with
/// its score. A crew member's position comes from how many pages carry their name.
enum Logbook {
    struct Entry { let date: String, name: String, direction: String, score: Int }
    private static let key = "addison_branch_logbook"
    /// Who signed in for this sitting.
    private(set) static var crew: (name: String, position: String)?

    private static func all() -> [[String: Any]] {
        freshStart()
        return UserDefaults.standard.array(forKey: key) as? [[String: Any]] ?? []
    }

    /// The fresh start for the game as it now plays (16 December 2026): pages
    /// kept before then came from older rules and testing, so they are set aside
    /// once, under a key of their own, and the logbook begins again.
    private static let epoch = "2026-12-16"
    private static func freshStart() {
        let d = UserDefaults.standard
        guard d.string(forKey: "addison_branch_fresh_start") != epoch else { return }
        if let old = d.array(forKey: key) { d.set(old, forKey: "\(key)_before_\(epoch)") }
        d.removeObject(forKey: key)
        d.set(epoch, forKey: "addison_branch_fresh_start")
    }

    private static func append(_ e: [String: Any]) {
        UserDefaults.standard.set(all() + [e], forKey: key)
    }

    static func sign(name: String, position: String) {
        crew = (name, position)
        append(["at": Date().timeIntervalSince1970, "name": name, "position": position])
    }

    static func post(score: Int, percent: Int? = nil, direction: String, perfect: Bool = false, rules: Int? = nil, card: [String: Any]? = nil) {
        var e: [String: Any] = ["at": Date().timeIntervalSince1970, "score": score, "direction": direction, "perfect": perfect]
        if let percent { e["percent"] = percent }
        if let rules { e["rules"] = rules }
        if let crew { e["name"] = crew.name; e["position"] = crew.position }
        // The trip's scorecard is kept with its page, so it can be read again.
        if let card, let data = try? JSONSerialization.data(withJSONObject: card) { e["card"] = data }
        append(e)
    }

    /// The scorecards of the trips finished on this Apple TV, newest first.
    static func cards() -> [(date: String, name: String, card: [String: Any])] {
        let f = DateFormatter()
        f.dateStyle = .medium
        f.timeStyle = .short
        return all().reversed().compactMap { e in
            guard let data = e["card"] as? Data,
                  let card = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] else { return nil }
            let when = Date(timeIntervalSince1970: e["at"] as? Double ?? 0)
            return (f.string(from: when), e["name"] as? String ?? "Crew", card)
        }
    }

    /// How many pages carry this name, any way it is capitalised.
    /// A crew member's finished trips, for their rank: score and whether perfect.
    static func trips(_ name: String) -> [[String: Any]] {
        let n = name.trimmingCharacters(in: .whitespaces).lowercased()
        return all().filter { (($0["name"] as? String) ?? "").lowercased() == n && $0["score"] != nil }
            .map { e in
                var t: [String: Any] = ["score": e["score"] as? Int ?? 0, "perfect": e["perfect"] as? Bool ?? false]
                // Pages from before the percentage was kept go by their score.
                if let p = e["percent"] as? Int { t["percent"] = p }
                return t
            }
    }

    static func plays(_ name: String) -> Int {
        let n = name.trimmingCharacters(in: .whitespaces).lowercased()
        return all().filter { (($0["name"] as? String) ?? "").lowercased() == n }.count
    }

    /// Everyone who has signed, A to Z.
    static func names() -> [String] {
        var seen: [String: String] = [:]
        for e in all() {
            let n = ((e["name"] as? String) ?? "").trimmingCharacters(in: .whitespaces)
            if !n.isEmpty { seen[n.lowercased()] = n }
        }
        return seen.values.sorted { $0.localizedCaseInsensitiveCompare($1) == .orderedAscending }
    }

    /// The name on the most recent page.
    static func latestName() -> String? {
        all().reversed().compactMap { $0["name"] as? String }.first
    }

    /// The three best trips on the books. Only trips scored under the present
    /// rules (`edition`) count, by the stamp on their page: older scores do not compare.
    /// The older pages stay in the logbook and still count toward rank.
    static func top(edition: Int) -> [(name: String, score: Int)] {
        all().compactMap { e -> (String, Int)? in
            guard let s = e["score"] as? Int, e["rules"] as? Int == edition else { return nil }
            return ((e["name"] as? String) ?? "Crew member", s)
        }.sorted { $0.1 > $1.1 }.prefix(3).map { ($0.0, $0.1) }
    }

    /// The finished trips.
    static func entries() -> [Entry] {
        let f = DateFormatter()
        f.dateFormat = "MMM d, yyyy  h:mm a"
        return all().compactMap { e in
            guard let score = e["score"] as? Int else { return nil }
            return Entry(date: f.string(from: Date(timeIntervalSince1970: e["at"] as? Double ?? 0)),
                         name: e["name"] as? String ?? "Crew member",
                         direction: (e["direction"] as? String) == "east" ? "Eastbound" : "Westbound",
                         score: score)
        }
    }
}
