import AVFoundation
import Network
import SafariServices
import UIKit
import WebKit

/// The app's one screen: this copy's own site, full screen. The site is the app — it updates by itself, and works offline
/// through its service worker (allowed here because the site is the app's one "app-bound domain", Info.plist). What the
/// web cannot do on an iPhone, the site asks for through the bridge (Bridge.swift).
final class SiteViewController: UIViewController {
    let webView: WKWebView
    let bridge: Bridge
    private let start: URL
    private let cover = UIView()
    private var noConnection: NoConnectionView?
    private let network = NWPathMonitor()
    private var saved: [ObjectIdentifier: URL] = [:]
    private(set) var loaded = false

    init(start: URL) {
        self.start = start
        let bridge = Bridge()
        self.bridge = bridge
        let configuration = WKWebViewConfiguration()
        configuration.limitsNavigationsToAppBoundDomains = true
        configuration.allowsInlineMediaPlayback = true
        configuration.defaultWebpagePreferences.preferredContentMode = .mobile      // an iPad says it is an iPad, not a Mac
        configuration.preferences.javaScriptCanOpenWindowsAutomatically = true   // the site's own windows only (see below)
        configuration.applicationNameForUserAgent = "Mobile/15E148 MyKitchenNotes/\(Copy.version) (iPhone app)"
        bridge.install(in: configuration.userContentController)
        #if DEBUG
        if ProcessInfo.processInfo.arguments.contains("-watch-taps") { configuration.userContentController.addUserScript(TapWatch.script) }
        if ProcessInfo.processInfo.arguments.contains("-plain-taps") { configuration.userContentController.addUserScript(TapWatch.plainTaps) }
        #endif
        webView = WKWebView(frame: .zero, configuration: configuration)
        super.init(nibName: nil, bundle: nil)
        bridge.page = self
    }
    required init?(coder: NSCoder) { fatalError("not from a storyboard") }

    /// The time and the battery: white over the site's header, dark on its light sign-in screen. The page says which.
    var barText: UIStatusBarStyle = .lightContent { didSet { setNeedsStatusBarAppearanceUpdate() } }
    override var preferredStatusBarStyle: UIStatusBarStyle { barText }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(named: "Launch")
        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.allowsBackForwardNavigationGestures = true
        webView.scrollView.contentInsetAdjustmentBehavior = .never   // the site keeps clear of the notch itself
        webView.isOpaque = false
        webView.backgroundColor = UIColor(named: "Launch")
        if Copy.isTrial { webView.isInspectable = true }
        fill(webView)

        // The launch picture stays until the page has something to show.
        cover.backgroundColor = UIColor(named: "Launch")
        let logo = UIImageView(image: UIImage(named: "LaunchLogo"))
        logo.translatesAutoresizingMaskIntoConstraints = false
        cover.addSubview(logo)
        NSLayoutConstraint.activate([logo.centerXAnchor.constraint(equalTo: cover.centerXAnchor),
                                     logo.centerYAnchor.constraint(equalTo: cover.centerYAnchor)])
        fill(cover)

        network.pathUpdateHandler = { [weak self] path in
            guard path.status == .satisfied else { return }
            DispatchQueue.main.async { if self?.noConnection != nil { self?.tryAgain() } }
        }
        network.start(queue: .global(qos: .utility))
        webView.load(URLRequest(url: start))
    }

    private func fill(_ child: UIView) {
        child.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(child)
        NSLayoutConstraint.activate([child.topAnchor.constraint(equalTo: view.topAnchor),
                                     child.bottomAnchor.constraint(equalTo: view.bottomAnchor),
                                     child.leadingAnchor.constraint(equalTo: view.leadingAnchor),
                                     child.trailingAnchor.constraint(equalTo: view.trailingAnchor)])
    }

    func uncover() {
        guard cover.superview != nil, cover.alpha == 1 else { return }
        UIView.animate(withDuration: 0.25, animations: { self.cover.alpha = 0 }, completion: { _ in self.cover.removeFromSuperview() })
    }

    func open(_ link: URL) { webView.load(URLRequest(url: link)) }
    func becameActive() { bridge.tellPage() }

    /// Open: the page is told. Still opening (the tap started the app): it opens with it in its address, as from the web's
    /// own notifications.
    func tapped(_ what: String, _ which: String) {
        if loaded { return bridge.tellPage([what: which]) }
        var address = URLComponents(url: Copy.site, resolvingAgainstBaseURL: false)!
        address.queryItems = [URLQueryItem(name: what, value: which)]
        if let link = address.url { open(link) }
    }

    @objc func tryAgain() {
        noConnection?.removeFromSuperview()
        noConnection = nil
        webView.load(URLRequest(url: Copy.isOwn(webView.url) ? webView.url! : start))
    }

    /// Another site: in its own app when the phone has one that takes such links, else in Safari's window over this app.
    func openOutside(_ url: URL) {
        guard let scheme = url.scheme?.lowercased() else { return }
        guard scheme == "https" || scheme == "http" else {
            UIApplication.shared.open(url)          // mailto, tel, whatsapp, bring …
            return
        }
        UIApplication.shared.open(url, options: [.universalLinksOnly: true]) { [weak self] opened in
            if !opened { self?.top.present(SFSafariViewController(url: url), animated: true) }
        }
    }

    /// The topmost window, to show another one over.
    var top: UIViewController {
        var c: UIViewController = self
        while let next = c.presentedViewController, !next.isBeingDismissed { c = next }
        return c
    }

    func share(file: URL) {
        let sheet = UIActivityViewController(activityItems: [file], applicationActivities: nil)
        sheet.popoverPresentationController?.sourceView = view
        sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        top.present(sheet, animated: true)
    }

    func printPage(of web: WKWebView) {
        let printer = UIPrintInteractionController.shared
        let info = UIPrintInfo(dictionary: nil)
        info.outputType = .general
        info.jobName = web.title?.isEmpty == false ? web.title! : (webView.title ?? "")
        printer.printInfo = info
        printer.printFormatter = web.viewPrintFormatter()
        if traitCollection.userInterfaceIdiom == .pad, let from = top.view {
            printer.present(from: CGRect(x: from.bounds.midX, y: from.bounds.midY, width: 1, height: 1), in: from, animated: true)
        } else {
            printer.present(animated: true)
        }
    }
}

// MARK: - Where a tap leads

extension SiteViewController: WKNavigationDelegate {
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler decide: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url, let scheme = url.scheme?.lowercased() else { return decide(.cancel) }
        if action.shouldPerformDownload { return decide(.download) }
        if let frame = action.targetFrame, !frame.isMainFrame {      // a video inside a recipe: a web page in its own box
            return decide(["https", "http", "about", "blob", "data"].contains(scheme) ? .allow : .cancel)
        }
        if Copy.isOwn(url) || scheme == "about" || scheme == "blob" { return decide(.allow) }
        decide(.cancel)
        openOutside(url)
        (webView as? PopupWebView)?.close()
    }

    func webView(_ webView: WKWebView, decidePolicyFor response: WKNavigationResponse,
                 decisionHandler decide: @escaping (WKNavigationResponsePolicy) -> Void) {
        let attached = ((response.response as? HTTPURLResponse)?.value(forHTTPHeaderField: "Content-Disposition") ?? "")
            .lowercased().hasPrefix("attachment")
        decide(response.canShowMIMEType && !attached ? .allow : .download)
    }

    /// A new page starts with nothing held: what the last one asked for (the screen kept on) went with it.
    func webView(_ webView: WKWebView, didCommit navigation: WKNavigation!) {
        if webView === self.webView { UIApplication.shared.isIdleTimerDisabled = false }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard webView === self.webView else { return }
        loaded = true
        uncover()
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        let error = error as NSError
        // -999: another page was asked for meanwhile; 102: handed on (a download, another app). Neither is a fault.
        guard webView === self.webView, error.domain == NSURLErrorDomain, error.code != NSURLErrorCancelled, noConnection == nil else { return }
        let message = NoConnectionView(retry: { [weak self] in self?.tryAgain() })
        noConnection = message
        fill(message)
        uncover()
    }

    /// The phone took the page's memory while the app was in the background: it is opened afresh, not left blank.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }

    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) { download.delegate = self }
    func webView(_ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome download: WKDownload) { download.delegate = self }
}

// MARK: - Files the site saves (a backup, a PDF, a recipe as a page): the phone's own window asks what to do with them

extension SiteViewController: WKDownloadDelegate {
    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename name: String,
                  completionHandler done: @escaping (URL?) -> Void) {
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        let file = folder.appendingPathComponent(name)
        saved[ObjectIdentifier(download)] = file
        done(file)
    }

    func downloadDidFinish(_ download: WKDownload) {
        guard let file = saved.removeValue(forKey: ObjectIdentifier(download)) else { return }
        share(file: file)
    }

    func download(_ download: WKDownload, didFailWithError error: Error, resumeData: Data?) {
        saved[ObjectIdentifier(download)] = nil
        tell(NSLocalizedString("The file could not be saved.", comment: ""))
    }

    private func tell(_ text: String) {
        let box = UIAlertController(title: nil, message: text, preferredStyle: .alert)
        box.addAction(UIAlertAction(title: NSLocalizedString("OK", comment: ""), style: .default))
        top.present(box, animated: true)
    }
}

// MARK: - The page's own windows

extension SiteViewController: WKUIDelegate {
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url, let scheme = url.scheme?.lowercased(), !Copy.isOwn(url), !["about", "blob", ""].contains(scheme) {
            openOutside(url)
            return nil
        }
        let popup = PopupViewController(configuration: configuration, page: self)
        let holder = UINavigationController(rootViewController: popup)
        top.present(holder, animated: true)
        return popup.web
    }

    func webViewDidClose(_ webView: WKWebView) { (webView as? PopupWebView)?.close() }

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo,
                 completionHandler done: @escaping () -> Void) {
        let box = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        box.addAction(UIAlertAction(title: NSLocalizedString("OK", comment: ""), style: .default) { _ in done() })
        ask(box, otherwise: done)
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo,
                 completionHandler done: @escaping (Bool) -> Void) {
        let box = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        box.addAction(UIAlertAction(title: NSLocalizedString("Cancel", comment: ""), style: .cancel) { _ in done(false) })
        box.addAction(UIAlertAction(title: NSLocalizedString("OK", comment: ""), style: .default) { _ in done(true) })
        ask(box, otherwise: { done(false) })
    }

    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?,
                 initiatedByFrame frame: WKFrameInfo, completionHandler done: @escaping (String?) -> Void) {
        let box = UIAlertController(title: nil, message: prompt, preferredStyle: .alert)
        box.addTextField { $0.text = defaultText }
        box.addAction(UIAlertAction(title: NSLocalizedString("Cancel", comment: ""), style: .cancel) { _ in done(nil) })
        box.addAction(UIAlertAction(title: NSLocalizedString("OK", comment: ""), style: .default) { [weak box] _ in done(box?.textFields?.first?.text) })
        ask(box, otherwise: { done(nil) })
    }

    /// WebKit waits for the answer for ever: a box that cannot be shown must answer all the same.
    private func ask(_ box: UIAlertController, otherwise: () -> Void) {
        guard view.window != nil else { return otherwise() }
        top.present(box, animated: true)
    }

    func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo,
                 type: WKMediaCaptureType, decisionHandler decide: @escaping (WKPermissionDecision) -> Void) {
        decide(origin.host == Copy.host && frame.isMainFrame ? .grant : .deny)     // iOS asks the person itself, once
    }
}

// MARK: - A window the site opens (a recipe to print)

final class PopupWebView: WKWebView {
    weak var holder: UIViewController?
    func close() { holder?.presentingViewController?.dismiss(animated: true) }
}

final class PopupViewController: UIViewController {
    let web: PopupWebView
    private weak var page: SiteViewController?

    init(configuration: WKWebViewConfiguration, page: SiteViewController) {
        web = PopupWebView(frame: .zero, configuration: configuration)     // WebKit insists on the one it handed over
        self.page = page
        super.init(nibName: nil, bundle: nil)
        web.holder = self
        web.navigationDelegate = page
        web.uiDelegate = page
    }
    required init?(coder: NSCoder) { fatalError("not from a storyboard") }

    override func loadView() { view = web }
    override func viewDidLoad() {
        super.viewDidLoad()
        navigationItem.leftBarButtonItem = UIBarButtonItem(systemItem: .done, primaryAction: UIAction { [weak self] _ in self?.web.close() })
        navigationItem.rightBarButtonItem = UIBarButtonItem(image: UIImage(systemName: "printer"), primaryAction: UIAction { [weak self] _ in
            guard let self else { return }
            self.page?.printPage(of: self.web)
        })
        navigationItem.rightBarButtonItem?.accessibilityLabel = NSLocalizedString("Print", comment: "")
    }
}

// MARK: - The first start without a connection

/// Only when there is nothing kept on the phone yet: after the first start the site opens offline by itself.
final class NoConnectionView: UIView {
    private let retry: () -> Void

    init(retry: @escaping () -> Void) {
        self.retry = retry
        super.init(frame: .zero)
        backgroundColor = UIColor(named: "Launch")
        let text = UILabel()
        text.text = NSLocalizedString("My Kitchen Notes needs a connection the first time it opens.", comment: "")
        text.textColor = .white
        text.numberOfLines = 0
        text.textAlignment = .center
        text.font = .preferredFont(forTextStyle: .title3)
        text.adjustsFontForContentSizeCategory = true
        var look = UIButton.Configuration.filled()
        look.title = NSLocalizedString("Try again", comment: "")
        look.baseBackgroundColor = .white
        look.baseForegroundColor = UIColor(named: "Launch")
        look.buttonSize = .large
        let button = UIButton(configuration: look, primaryAction: UIAction { [weak self] _ in self?.retry() })
        let stack = UIStackView(arrangedSubviews: [UIImageView(image: UIImage(named: "LaunchLogo")), text, button])
        stack.axis = .vertical
        stack.alignment = .center
        stack.spacing = 24
        stack.translatesAutoresizingMaskIntoConstraints = false
        addSubview(stack)
        NSLayoutConstraint.activate([stack.centerYAnchor.constraint(equalTo: centerYAnchor),
                                     stack.leadingAnchor.constraint(equalTo: layoutMarginsGuide.leadingAnchor, constant: 16),
                                     stack.trailingAnchor.constraint(equalTo: layoutMarginsGuide.trailingAnchor, constant: -16)])
    }
    required init?(coder: NSCoder) { fatalError("not from a storyboard") }
}
