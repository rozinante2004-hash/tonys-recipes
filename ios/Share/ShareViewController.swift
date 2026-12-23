import UIKit
import UniformTypeIdentifiers
import UserNotifications

/// The app in every app's Share menu. It keeps the link, the text or the pictures in the inbox and says so; the recipe is
/// added in the app itself, where the person sees what was read before anything is saved. Apple gives this part of an app
/// no way to open the app — so, where notifications are allowed, one is shown to tap.
final class ShareViewController: UIViewController {
    private let words = UILabel(), detail = UILabel(), wheel = UIActivityIndicatorView(style: .medium)
    private lazy var button = UIButton(configuration: .filled(), primaryAction: UIAction { [weak self] _ in self?.finish() })

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .systemBackground
        words.font = .preferredFont(forTextStyle: .headline)
        detail.font = .preferredFont(forTextStyle: .subheadline)
        detail.textColor = .secondaryLabel
        for label in [words, detail] {
            label.numberOfLines = 0
            label.textAlignment = .center
            label.adjustsFontForContentSizeCategory = true
        }
        words.text = NSLocalizedString("Saving…", comment: "")
        button.configuration?.title = NSLocalizedString("Done", comment: "")
        button.configuration?.baseBackgroundColor = UIColor(named: "Launch")
        button.configuration?.buttonSize = .large
        button.isHidden = true
        let logo = UIImageView(image: UIImage(named: "LaunchLogo"))
        logo.contentMode = .scaleAspectFit
        logo.backgroundColor = UIColor(named: "Launch")          // its fork is white
        logo.layer.cornerRadius = 36
        let stack = UIStackView(arrangedSubviews: [logo, wheel, words, detail, button])
        stack.axis = .vertical
        stack.alignment = .center
        stack.spacing = 14
        stack.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(stack)
        NSLayoutConstraint.activate([logo.heightAnchor.constraint(equalToConstant: 72), logo.widthAnchor.constraint(equalToConstant: 72),
                                     stack.centerYAnchor.constraint(equalTo: view.safeAreaLayoutGuide.centerYAnchor),
                                     stack.leadingAnchor.constraint(equalTo: view.layoutMarginsGuide.leadingAnchor),
                                     stack.trailingAnchor.constraint(equalTo: view.layoutMarginsGuide.trailingAnchor)])
        wheel.startAnimating()
        Task { await keep() }
    }

    private func keep() async {
        let (item, files) = await read()
        defer { files.forEach { try? FileManager.default.removeItem(at: $0) } }
        do {
            guard !(item.isEmpty && files.isEmpty) else { throw CocoaError(.fileReadUnknown) }
            try Inbox.add(item, files: files)
            let told = await tellInNotification()
            words.text = NSLocalizedString("Kept for My Kitchen Notes", comment: "")
            detail.text = told ? NSLocalizedString("Tap the notification, or open the app, to add the recipe.", comment: "")
                               : NSLocalizedString("Open the app to add the recipe.", comment: "")
        } catch {
            words.text = NSLocalizedString("There was nothing here to save.", comment: "")
            detail.text = NSLocalizedString("Share a link, a text or a picture of a recipe.", comment: "")
        }
        wheel.stopAnimating()
        button.isHidden = false
        UIAccessibility.post(notification: .screenChanged, argument: words)
    }

    /// The first link, the text beside it, and the pictures.
    private func read() async -> (Inbox.Item, [URL]) {
        var item = Inbox.Item(), files: [URL] = []
        for input in extensionContext?.inputItems as? [NSExtensionItem] ?? [] {
            if item.text == nil, let text = input.attributedContentText?.string, !text.isEmpty { item.text = text }
            for part in input.attachments ?? [] {
                if part.hasItemConformingToTypeIdentifier(UTType.image.identifier) {
                    if let file = await picture(part) { files.append(file) }
                } else if part.hasItemConformingToTypeIdentifier(UTType.url.identifier) {
                    if item.url == nil, let url = try? await part.loadItem(forTypeIdentifier: UTType.url.identifier) as? URL, !url.isFileURL {
                        item.url = url.absoluteString
                    }
                } else if part.hasItemConformingToTypeIdentifier(UTType.plainText.identifier) {
                    if let text = try? await part.loadItem(forTypeIdentifier: UTType.plainText.identifier) as? String, !text.isEmpty { item.text = text }
                }
            }
        }
        return (item, files)
    }

    /// As a JPEG no larger than a page needs: an iPhone's own photos are HEIC, and this part of an app has little memory.
    private func picture(_ part: NSItemProvider) async -> URL? {
        await withCheckedContinuation { done in
            _ = part.loadFileRepresentation(forTypeIdentifier: UTType.image.identifier) { file, _ in
                let options: [CFString: Any] = [kCGImageSourceCreateThumbnailFromImageAlways: true, kCGImageSourceCreateThumbnailWithTransform: true,
                                                kCGImageSourceThumbnailMaxPixelSize: 2400]
                guard let file, let source = CGImageSourceCreateWithURL(file as CFURL, nil),
                      let small = CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary),
                      let data = UIImage(cgImage: small).jpegData(compressionQuality: 0.85) else { return done.resume(returning: nil) }
                let copy = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString + ".jpg")
                done.resume(returning: (try? data.write(to: copy)) == nil ? nil : copy)
            }
        }
    }

    private func tellInNotification() async -> Bool {
        let center = UNUserNotificationCenter.current()
        guard await center.notificationSettings().authorizationStatus == .authorized else { return false }
        let content = UNMutableNotificationContent()
        content.title = NSLocalizedString("Kept for My Kitchen Notes", comment: "")
        content.body = NSLocalizedString("Tap here to add the recipe.", comment: "")
        do { try await center.add(UNNotificationRequest(identifier: "inbox", content: content, trigger: nil)) } catch { return false }
        return true
    }

    private func finish() { extensionContext?.completeRequest(returningItems: nil) }
}
