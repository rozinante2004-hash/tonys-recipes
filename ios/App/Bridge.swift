import UIKit
import UserNotifications
import WebKit

/// What the page may ask the phone for: mknApp.call(name, data) in the page, one answer each. Only this copy's own site,
/// in the app's own window, is answered.
@MainActor
final class Bridge: NSObject {
    weak var page: SiteViewController?
    private let google = GoogleSignIn()
    private let apple = AppleSignIn()

    /// What this build can do; the page offers nothing it does not find here.
    static var can: [String] {
        var can = ["timers", "inbox", "awake", "print"]
        if !Copy.googleClientId.isEmpty { can.append("google") }
        if Copy.appleSignIn { can.append("apple") }
        if Copy.push { can.append("push") }
        return can
    }

    func install(in content: WKUserContentController) {
        let about: [String: Any] = ["os": "ios", "name": Copy.name, "version": Copy.version, "build": Copy.build, "can": Bridge.can, "notify": "", "waiting": Inbox.count]
        let json = String(data: try! JSONSerialization.data(withJSONObject: about, options: [.sortedKeys]), encoding: .utf8)!
        content.addUserScript(WKUserScript(source: Bridge.script("bridge").replacingOccurrences(of: "__MKN_APP__", with: json),
                                           injectionTime: .atDocumentStart, forMainFrameOnly: true))
        content.addUserScript(WKUserScript(source: Bridge.script("print"), injectionTime: .atDocumentStart, forMainFrameOnly: true))
        content.addScriptMessageHandler(self, contentWorld: .page, name: "mkn")
        content.add(self, name: "mknPrint")
    }

    private static func script(_ name: String) -> String {
        try! String(contentsOf: Bundle.main.url(forResource: name, withExtension: "js")!, encoding: .utf8)
    }

    /// The page hears what may have changed while the app was away: the notifications' switch in the phone's Settings,
    /// links shared from other apps. It listens for `mkn-app`.
    /// `tapped`: a notification that was tapped — the chat it came from, or the timer that rang.
    func tellPage(_ tapped: [String: String] = [:]) {
        Task {
            var news: [String: Any] = ["notify": await Timers.permission(), "waiting": Inbox.count]
            news.merge(tapped) { $1 }
            guard let page, page.loaded, let json = try? JSONSerialization.data(withJSONObject: news),
                  let text = String(data: json, encoding: .utf8) else { return }
            _ = try? await page.webView.evaluateJavaScript(
                "window.mknApp && (Object.assign(mknApp, \(text)), window.dispatchEvent(new Event('mkn-app')), true)")
        }
    }

    func answer(_ name: String, _ data: [String: Any]) async throws -> Any? {
        switch name {
        case "shown":
            page?.uncover()
            return true
        case "notify.state": return await Timers.permission()
        case "notify.ask": return await Timers.ask()
        case "settings":
            guard let url = URL(string: UIApplication.openNotificationSettingsURLString) else { return false }
            return await UIApplication.shared.open(url)
        case "timer.set":
            guard let key = data["key"] as? String, let ms = data["ms"] as? Double else { throw Trouble("timer.set: key, ms") }
            return await Timers.set(key: key, seconds: ms / 1000, title: data["title"] as? String ?? "", body: data["body"] as? String ?? "")
        case "timer.cancel":
            await Timers.cancel(keys: data["all"] as? Bool == true ? nil : data["keys"] as? [String] ?? [])
            return true
        case "push.sub": return try await Push.subscription()
        case "awake":
            UIApplication.shared.isIdleTimerDisabled = data["on"] as? Bool == true
            return true
        case "bar":
            page?.barText = data["dark"] as? Bool == true ? .darkContent : .lightContent
            return true
        case "open":
            guard let url = URL(string: data["url"] as? String ?? "") else { throw Trouble("open: url") }
            page?.openOutside(url)
            return true
        case "inbox.list": return Inbox.list().map(\.forPage)
        case "inbox.file":
            guard let id = data["id"] as? String, let n = data["n"] as? Int, let file = Inbox.file(id, n) else { throw Trouble("not there any more") }
            return try Data(contentsOf: file).base64EncodedString()
        case "inbox.drop":
            Inbox.drop(data["id"] as? String ?? "")
            return Inbox.count
        case "google":
            guard !Copy.googleClientId.isEmpty else { throw Trouble("no-client") }
            return ["idToken": try await google.idToken(client: Copy.googleClientId, over: page?.view.window)]
        case "apple":
            guard Copy.appleSignIn else { throw Trouble("no-client") }
            return try await apple.signIn(over: page?.view.window)
        default: throw Trouble("unknown: \(name)")
        }
    }
}

struct Trouble: LocalizedError {
    let errorDescription: String?
    init(_ text: String) { errorDescription = text }
}

extension Bridge: WKScriptMessageHandlerWithReply {
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage,
                               replyHandler reply: @escaping (Any?, String?) -> Void) {
        let from = message.frameInfo
        guard from.isMainFrame, from.securityOrigin.protocol == "https", from.securityOrigin.host == Copy.host,
              let body = message.body as? [String: Any], let name = body["name"] as? String else { return reply(nil, "refused") }
        let data = body["data"] as? [String: Any] ?? [:]
        Task {
            do { reply(try await self.answer(name, data), nil) } catch { reply(nil, error.localizedDescription) }
        }
    }
}

extension Bridge: WKScriptMessageHandler {
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "mknPrint", let web = message.webView { page?.printPage(of: web) }
    }
}
