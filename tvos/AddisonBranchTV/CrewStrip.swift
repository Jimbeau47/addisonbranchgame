import UIKit

// The crew strip: the engine's train written along the bottom of the screen in
// the order it stands on the rails, as the conductor would write it down, with
// the coupler the crew has picked marked between two of its numbers. The crew
// walks the couplers with left and right and pulls the pin with a click.
final class CrewStrip: UIView {
    private static let ink = UIColor(red: 0.16, green: 0.14, blue: 0.11, alpha: 1)
    private static let mark = UIColor(red: 0.91, green: 0.70, blue: 0.23, alpha: 1)
    private let line = UILabel()
    private let detail = UILabel()
    private let hint = UILabel()

    init() {
        super.init(frame: .zero)
        translatesAutoresizingMaskIntoConstraints = false
        isUserInteractionEnabled = false
        isHidden = true
        backgroundColor = UIColor(red: 0.94, green: 0.90, blue: 0.81, alpha: 0.96)
        layer.cornerRadius = 18
        layer.borderWidth = 4
        layer.borderColor = UIColor(red: 0.45, green: 0.12, blue: 0.08, alpha: 1).cgColor

        line.font = .monospacedDigitSystemFont(ofSize: 40, weight: .bold)
        line.adjustsFontSizeToFitWidth = true
        line.minimumScaleFactor = 0.6
        detail.font = .systemFont(ofSize: 30, weight: .semibold)
        hint.font = UIFont(name: "Georgia-Italic", size: 24) ?? .italicSystemFont(ofSize: 24)
        hint.text = "Left / right pick a coupler · click to pull the pin · swipe up or Menu to put the strip away"
        for (l, c) in [(line, CrewStrip.ink), (detail, CrewStrip.ink), (hint, UIColor(white: 0.3, alpha: 1))] {
            l.textColor = c
            l.textAlignment = .center
            l.translatesAutoresizingMaskIntoConstraints = false
            addSubview(l)
        }
        NSLayoutConstraint.activate([
            line.topAnchor.constraint(equalTo: topAnchor, constant: 18),
            line.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 30),
            line.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -30),
            detail.topAnchor.constraint(equalTo: line.bottomAnchor, constant: 10),
            detail.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 30),
            detail.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -30),
            hint.topAnchor.constraint(equalTo: detail.bottomAnchor, constant: 10),
            hint.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 30),
            hint.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -30),
            hint.bottomAnchor.constraint(equalTo: bottomAnchor, constant: -16),
        ])
    }

    required init?(coder: NSCoder) { fatalError() }

    /// The strip's own instructions, left off while the papers have the controls.
    var showsHint = true { didSet { hint.isHidden = !showsHint } }

    /// The number a unit is known by: the last word of its name.
    private static func number(_ label: String) -> String {
        label.split(separator: " ").last.map(String.init) ?? label
    }

    func show(_ crew: Crew) {
        let text = NSMutableAttributedString()
        let plain: [NSAttributedString.Key: Any] = [.foregroundColor: CrewStrip.ink]
        let dim: [NSAttributedString.Key: Any] = [.foregroundColor: UIColor(white: 0.45, alpha: 1)]
        let marked: [NSAttributedString.Key: Any] = [.foregroundColor: CrewStrip.ink, .backgroundColor: CrewStrip.mark]
        var pickedNames: (String, String)?
        for (i, u) in crew.units.enumerated() {
            if i > 0 {
                let prev = crew.units[i - 1]
                let bar = crew.drawbars.first { ($0.a == prev.id && $0.b == u.id) || ($0.a == u.id && $0.b == prev.id) }
                if let bar, bar.key == crew.picked {
                    text.append(NSAttributedString(string: " ", attributes: plain))
                    text.append(NSAttributedString(string: " || ", attributes: marked))
                    text.append(NSAttributedString(string: " ", attributes: plain))
                    pickedNames = (prev.label, u.label)
                } else {
                    text.append(NSAttributedString(string: "  ·  ", attributes: dim))
                }
            }
            var attrs = plain
            if u.engine { attrs[.foregroundColor] = UIColor(red: 0.55, green: 0.15, blue: 0.08, alpha: 1) }
            text.append(NSAttributedString(string: CrewStrip.number(u.label), attributes: attrs))
        }
        line.attributedText = text
        if let (a, b) = pickedNames {
            detail.text = "Coupler between \(a) and \(b)"
        } else if crew.drawbars.isEmpty {
            detail.text = "No cars coupled to the engine"
        } else {
            detail.text = "Engine 145 with \(crew.units.count - 1) coupled · pick a coupler"
        }
    }
}
