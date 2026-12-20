import UIKit

/// The opening title card: the Addison Branch banner over a few lines on the
/// branch, gold on the deep green of the banner, with a Skip button. Any press of
/// the remote or the gamepad skips it to the dispatcher's logbook beneath.
final class TitleCard: UIView {
    static let text = "From 1871 to 1951 the Addison branch of the Rutland Railroad served six stations in Vermont, transporting agricultural products and miscellaneous freight, as well as passengers and mail, through 13 miles of farmland scenery.\n\nClimb aboard and see what it was like nearly a century ago to drive those trains."

    private static let gold = UIColor(red: 0.93, green: 0.80, blue: 0.47, alpha: 1)
    private static let green = UIColor(red: 0.07, green: 0.16, blue: 0.11, alpha: 1)

    /// The vintage serif tvOS carries, nearest the banner's lettering.
    private static func serif(_ size: CGFloat, italic: Bool = true) -> UIFont {
        let names = italic ? ["Baskerville-SemiBoldItalic", "Baskerville-Italic", "Georgia-Italic"]
                           : ["Baskerville-SemiBold", "Baskerville-Bold", "Georgia-Bold"]
        for n in names { if let f = UIFont(name: n, size: size) { return f } }
        return .italicSystemFont(ofSize: size)
    }

    private static let red = UIColor(red: 0.82, green: 0.12, blue: 0.10, alpha: 1)

    /// `perfect`: the card that goes up over the logbook at the end of a trip
    /// without a point lost, the banner over PERFECT GAME in red.
    init(perfect: Bool = false, score: Int = 0) {
        super.init(frame: .zero)
        translatesAutoresizingMaskIntoConstraints = false
        backgroundColor = TitleCard.green
        let image = Bundle.main.path(forResource: "title-banner", ofType: "jpg").flatMap { UIImage(contentsOfFile: $0) }

        // The same autumn hills behind everything, soft and dark.
        let backdrop = UIImageView(image: image)
        backdrop.contentMode = .scaleAspectFill
        backdrop.clipsToBounds = true
        let blur = UIVisualEffectView(effect: UIBlurEffect(style: .dark))
        let shade = UIView()
        shade.backgroundColor = TitleCard.green.withAlphaComponent(0.55)
        [backdrop, blur, shade].forEach { v in
            v.translatesAutoresizingMaskIntoConstraints = false
            addSubview(v)
            NSLayoutConstraint.activate([
                v.leadingAnchor.constraint(equalTo: leadingAnchor), v.trailingAnchor.constraint(equalTo: trailingAnchor),
                v.topAnchor.constraint(equalTo: topAnchor), v.bottomAnchor.constraint(equalTo: bottomAnchor),
            ])
        }

        // The banner, framed in a gold rule.
        let banner = UIImageView(image: image)
        banner.translatesAutoresizingMaskIntoConstraints = false
        banner.contentMode = .scaleAspectFit
        banner.layer.borderColor = TitleCard.gold.withAlphaComponent(0.85).cgColor
        banner.layer.borderWidth = 3
        banner.layer.shadowColor = UIColor.black.cgColor
        banner.layer.shadowOpacity = 0.7
        banner.layer.shadowRadius = 24
        banner.layer.shadowOffset = CGSize(width: 0, height: 10)
        addSubview(banner)

        // The paragraph, engraved gold.
        let words = UILabel()
        words.translatesAutoresizingMaskIntoConstraints = false
        words.numberOfLines = 0
        let para = NSMutableParagraphStyle()
        para.alignment = .center
        para.lineSpacing = 10
        let shadow = NSShadow()
        shadow.shadowColor = UIColor.black.withAlphaComponent(0.85)
        shadow.shadowOffset = CGSize(width: 0, height: 3)
        shadow.shadowBlurRadius = 6
        if perfect {
            let text = NSMutableAttributedString(string: "Perfect Game\n", attributes: [
                .font: TitleCard.serif(150, italic: false),
                .foregroundColor: TitleCard.red,
                .paragraphStyle: para,
                .shadow: shadow,
            ])
            text.append(NSAttributedString(string: "Not a point lost all the way · final score \(score)", attributes: [
                .font: TitleCard.serif(40),
                .foregroundColor: TitleCard.gold,
                .paragraphStyle: para,
                .shadow: shadow,
            ]))
            words.attributedText = text
        } else {
            words.attributedText = NSAttributedString(string: TitleCard.text, attributes: [
                .font: TitleCard.serif(38),
                .foregroundColor: TitleCard.gold,
                .paragraphStyle: para,
                .shadow: shadow,
            ])
        }
        addSubview(words)

        // Skip: a gold-edged plate, lit as the button in focus.
        let skip = PaddedLabel()
        skip.translatesAutoresizingMaskIntoConstraints = false
        skip.text = perfect ? "Logbook  ▸" : "Skip  ▸"
        skip.font = TitleCard.serif(34, italic: false)
        skip.textColor = TitleCard.green
        skip.backgroundColor = TitleCard.gold
        skip.layer.cornerRadius = 12
        skip.layer.borderColor = UIColor(red: 0.45, green: 0.12, blue: 0.08, alpha: 1).cgColor
        skip.layer.borderWidth = 3
        skip.clipsToBounds = true
        addSubview(skip)

        let hint = UILabel()
        hint.translatesAutoresizingMaskIntoConstraints = false
        hint.text = "Press any button"
        hint.font = TitleCard.serif(24)
        hint.textColor = TitleCard.gold.withAlphaComponent(0.7)
        addSubview(hint)

        NSLayoutConstraint.activate([
            banner.topAnchor.constraint(equalTo: topAnchor, constant: 60),
            banner.centerXAnchor.constraint(equalTo: centerXAnchor),
            banner.widthAnchor.constraint(equalTo: widthAnchor, multiplier: 0.72),
            banner.heightAnchor.constraint(equalTo: banner.widthAnchor, multiplier: 339.0 / 1024.0),
            words.topAnchor.constraint(equalTo: banner.bottomAnchor, constant: 48),
            words.centerXAnchor.constraint(equalTo: centerXAnchor),
            words.widthAnchor.constraint(equalTo: widthAnchor, multiplier: 0.66),
            skip.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -110),
            skip.bottomAnchor.constraint(equalTo: bottomAnchor, constant: -70),
            hint.centerYAnchor.constraint(equalTo: skip.centerYAnchor),
            hint.trailingAnchor.constraint(equalTo: skip.leadingAnchor, constant: -24),
        ])
    }

    required init?(coder: NSCoder) { fatalError() }
}
