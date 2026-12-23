import SafariServices
import UserNotifications
import WebKit
import XCTest
@testable import MyKitchenNotes

/// Run inside the app itself, with the copy's real site loaded in it.
@MainActor
final class InsideTheApp: XCTestCase {
    private var page: SiteViewController {
        let scene = UIApplication.shared.connectedScenes.compactMap { $0.delegate as? SceneDelegate }.first
        return scene!.page!
    }

    private func loaded() async throws {
        if page.presentedViewController != nil {        // the last test's window
            page.dismiss(animated: false)
            try await waitFor("the last window to go") { self.page.presentedViewController == nil }
        }
        for _ in 0..<120 where !page.loaded { try await Task.sleep(nanoseconds: 500_000_000) }
        XCTAssertTrue(page.loaded, "the site did not open in a minute")
    }

    /// Runs `code` in the page as a function's body; it may wait.
    @discardableResult
    private func js(_ code: String, _ arguments: [String: Any] = [:]) async throws -> Any? {
        try await page.webView.callAsyncJavaScript(code, arguments: arguments, in: nil, contentWorld: .page)
    }

    func testThePageKnowsItIsInTheApp() async throws {
        try await loaded()
        let seen = try await js("""
            return JSON.stringify({ at: location.href, app: window.mknApp && { os: mknApp.os, can: mknApp.can, version: mknApp.version },
              standalone: navigator.standalone, cls: document.documentElement.classList.contains('ios-standalone'), agent: navigator.userAgent,
              share: typeof navigator.share, shareFiles: !!(navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.jpg', { type: 'image/jpeg' })] })),
              wakeLock: 'wakeLock' in navigator, worker: 'serviceWorker' in navigator, push: 'PushManager' in window, notification: typeof Notification,
              speech: 'speechSynthesis' in window, clipboard: !!navigator.clipboard, version: window.APP_VERSION || '' })
            """) as? String ?? ""
        print("SEEN \(seen)")
        let d = try XCTUnwrap(try JSONSerialization.jsonObject(with: Data(seen.utf8)) as? [String: Any])
        XCTAssertEqual((d["app"] as? [String: Any])?["os"] as? String, "ios")
        XCTAssertEqual(d["standalone"] as? Bool, true)
        XCTAssertEqual(d["cls"] as? Bool, true, "the page keeps clear of the notch only when it knows this in time")
        XCTAssertTrue((d["agent"] as? String ?? "").contains("MyKitchenNotes/"))
        XCTAssertEqual(d["share"] as? String, "function")
        XCTAssertEqual(d["shareFiles"] as? Bool, true)
        let known = try await js("return iosApp() === mknApp && iosCan('timers') && !iosShortcutUrl() && !signInOn('google')") as? Bool
        XCTAssertEqual(known, true, "the page does not know the app")
        XCTAssertEqual(d["worker"] as? Bool, true, "no service worker, so no offline use: is the site an app-bound domain?")
    }

    func testItWorksOffline() async throws {
        try await loaded()
        let state = try await js("""
            const r = await Promise.race([navigator.serviceWorker.ready, new Promise(f => setTimeout(f, 30000))]);
            if (!r) return 'no worker in half a minute';
            const kept = await caches.match(location.origin + '/');
            return (r.active ? r.active.state : 'none') + (kept ? ', page kept' : ', page NOT kept');
            """) as? String
        XCTAssertTrue(state?.hasSuffix("page kept") == true, state ?? "nothing")
    }

    func testTheScreenStaysOn() async throws {
        try await loaded()
        try await js("window.locks = [await navigator.wakeLock.request('screen'), await navigator.wakeLock.request('screen')]; window.let = 0; locks[0].addEventListener('release', () => window.let++); return true")
        XCTAssertTrue(UIApplication.shared.isIdleTimerDisabled)
        try await js("await locks[0].release(); await locks[0].release(); return true")
        XCTAssertTrue(UIApplication.shared.isIdleTimerDisabled, "one is still held")
        let told = try await js("return window.let") as? Int
        XCTAssertEqual(told, 1)
        try await js("await locks[1].release(); return true")
        XCTAssertFalse(UIApplication.shared.isIdleTimerDisabled)
        try await js("await navigator.wakeLock.request('screen'); location.reload(); return true")
        try await waitFor("the new page to start with nothing held") { !UIApplication.shared.isIdleTimerDisabled }
        try await waitFor("the page to be back") { !self.page.webView.isLoading }
    }

    func testAnotherSiteOpensOverTheAppNotInItsPlace() async throws {
        try await loaded()
        let before = page.webView.url
        let held = try await js("const w = window.open('https://example.com/', '_blank'); return !!w && w.closed === false") as? Bool
        XCTAssertEqual(held, true, "the page would think a pop-up was blocked")
        try await waitFor("Safari's window") { self.page.presentedViewController != nil }
        XCTAssertTrue(page.presentedViewController is SFSafariViewController, "\(page.presentedViewController!)")
        page.dismiss(animated: false)
        try await waitFor("it to close") { self.page.presentedViewController == nil }
        try await js("location.href = 'https://example.org/'")
        try await waitFor("Safari's window, for a plain link") { self.page.presentedViewController != nil }
        XCTAssertEqual(page.webView.url?.host, before?.host)
        page.dismiss(animated: false)
        try await Task.sleep(nanoseconds: 500_000_000)
    }

    func testAPageToPrintOpensInItsOwnWindow() async throws {
        try await loaded()
        let text = try await js("""
            const w = window.open('', '_blank'); if (!w || !w.document) return 'no window';
            w.document.write('<title>Lentil soup</title><h1>Lentil soup</h1>'); w.document.close();
            window.__printed = w; return w.document.title
            """) as? String
        XCTAssertEqual(text, "Lentil soup")
        try await waitFor("the window") { self.page.presentedViewController is UINavigationController }
        let web = ((page.presentedViewController as? UINavigationController)?.viewControllers.first as? PopupViewController)?.web
        let own = try await web?.callAsyncJavaScript("return String(window.print).includes('mknPrint')", arguments: [:], in: nil, contentWorld: .page) as? Bool
        XCTAssertEqual(own, true, "window.print() would do nothing here")
        try await js("window.__printed.close()")
        try await waitFor("the window to close") { self.page.presentedViewController == nil }
    }

    func testAFileTheSiteSavesIsHandedOver() async throws {
        try await loaded()
        try await js("""
            const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['{"a":1}'], { type: 'application/json' }));
            a.download = 'גיבוי.json'; document.body.appendChild(a); a.click(); a.remove();
            """)
        try await waitFor("the share window") { self.page.presentedViewController is UIActivityViewController }
        page.dismiss(animated: false)
    }

    func testOnlyTheSiteIsAnswered() async throws {
        try await loaded()
        let refused = try await js("try { await mknApp.call('no-such-thing'); return 'answered' } catch (e) { return String(e.message || e) }") as? String
        XCTAssertTrue(refused?.contains("unknown") == true, refused ?? "")
        XCTAssertFalse(Copy.isOwn(URL(string: "https://\(Copy.host).example.com/")))
        XCTAssertFalse(Copy.isOwn(URL(string: "http://\(Copy.host)/")))
        XCTAssertFalse(Copy.isOwn(URL(string: "https://\(Copy.host)@example.com/")))
        XCTAssertTrue(Copy.isOwn(URL(string: "https://\(Copy.host)/r/abc?x=1")))
    }

    /// Not a check: one minute on the hourglass, for the taps to find (UITests, the same app on the same phone).
    func testZ_OneMinuteOnTheHourglass() async throws {
        try await loaded()
        let left = try await js("ktmReset(); ktmSetChosen(60000); return ktmLeft()") as? Int
        XCTAssertEqual(left, 60000)
    }

    func testAnUnansweredTimerSaysSo() async throws {
        try await loaded()
        let permission = await Timers.permission()
        let set = try await js("return mknApp.call('timer.set', { key: 'a', ms: 60000, title: 'Rice', body: 'Time is up' })") as? Bool
        XCTAssertEqual(set, permission == "granted")
        let waiting = await UNUserNotificationCenter.current().pendingNotificationRequests().filter { $0.identifier.hasPrefix("timer.a.") }
        XCTAssertEqual(waiting.count, permission == "granted" ? Timers.rings : 0)
        try await js("return mknApp.call('timer.cancel', { keys: ['a'] })")
        let left = await UNUserNotificationCenter.current().pendingNotificationRequests().filter { $0.identifier.hasPrefix("timer.a.") }
        XCTAssertEqual(left.count, 0)
    }

    // MARK: the inbox

    func testWhatIsSharedReachesThePage() async throws {
        try await loaded()
        XCTAssertNotNil(Inbox.folder, "the app and its Share menu part have no folder in common")
        Inbox.list().forEach { Inbox.drop($0.id) }
        let photo = FileManager.default.temporaryDirectory.appendingPathComponent("p.jpg")
        try Data([0xFF, 0xD8, 1, 2, 3]).write(to: photo)
        var link = Inbox.Item(); link.url = "https://example.com/soup"; link.at = Date(timeIntervalSinceNow: -60)
        try Inbox.add(link)
        try Inbox.add(Inbox.Item(), files: [photo])
        let seen = try await js("""
            const l = await mknApp.call('inbox.list');
            const f = await mknApp.call('inbox.file', { id: l[1].id, n: 0 });
            await mknApp.call('inbox.drop', { id: l[0].id });
            return JSON.stringify([l.length, l[0].url, l[1].files, f, (await mknApp.call('inbox.list')).length])
            """) as? String
        XCTAssertEqual(seen, #"[2,"https://example.com/soup",["1.jpg"],"/9gBAgM=",1]"#)
        Inbox.drop("../../Library")
        var said = Inbox.Item(); said.text = " https://www.instagram.com/reel/abc/ \n"
        try Inbox.add(said)
        XCTAssertEqual(Inbox.list().last?.url, "https://www.instagram.com/reel/abc/", "an address shared as text is a link")
        XCTAssertNil(Inbox.list().last?.text)
        said = Inbox.Item(); said.text = "Lentil soup: see https://example.com"
        said.tidy()
        XCTAssertNil(said.url)
        Inbox.list().forEach { Inbox.drop($0.id) }
        XCTAssertEqual(Inbox.count, 0)
    }

    // MARK: Google

    func testTheGoogleQuestion() throws {
        // RFC 7636, appendix B
        XCTAssertEqual(Proof.challenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"), "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM")
        let ask = GoogleSignIn.Request(client: "123-abc.apps.googleusercontent.com", verifier: "v", state: "s", nonce: "n")
        XCTAssertEqual(ask.scheme, "com.googleusercontent.apps.123-abc")
        XCTAssertTrue(ask.page.absoluteString.contains("code_challenge_method=S256"))
        XCTAssertEqual(try ask.code(in: URL(string: "com.googleusercontent.apps.123-abc:/oauth2redirect?state=s&code=4%2Fabc")!), "4/abc")
        XCTAssertThrowsError(try ask.code(in: URL(string: "com.googleusercontent.apps.123-abc:/oauth2redirect?state=other&code=4")!))
        XCTAssertEqual(String(data: ask.exchange(code: "4/a+b").httpBody!, encoding: .utf8)?.contains("code=4/a%2Bb"), true)
        let token = { (claims: String) in "e30." + Data(claims.utf8).base64url + ".x" }
        XCTAssertNoThrow(try ask.check(token(#"{"aud":"123-abc.apps.googleusercontent.com","nonce":"n"}"#)))
        XCTAssertThrowsError(try ask.check(token(#"{"aud":"someone-else","nonce":"n"}"#)))
        XCTAssertThrowsError(try ask.check(token(#"{"aud":"123-abc.apps.googleusercontent.com","nonce":"old"}"#)))
        XCTAssertNotEqual(Proof.random(), Proof.random())
    }

    // MARK: chat messages

    /// RFC 8291, appendix A: the standard's own keys and message.
    func testAMessageIsOpenedOnThePhone() throws {
        let keys = PushKeys(key: try .init(rawRepresentation: Data(base64url: "q1dXpw3UpT5VOmu_cf_v6ih07Aems3njxI-JWgLcM94")!),
                            auth: Data(base64url: "BTBZMqHH6r4Tts7J_aSIgg")!)
        XCTAssertEqual(keys.forServer["p256dh"], "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4")
        let sealed = Data(base64url: "DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN")!
        XCTAssertEqual(String(data: try keys.open(sealed), encoding: .utf8), "When I grow up, I want to be a watermelon")
        var broken = sealed
        broken[100] ^= 1
        XCTAssertThrowsError(try keys.open(broken))
        XCTAssertNil(ChatMessage(sealed: sealed.base64url, keys: keys), "not one of ours")
        XCTAssertNil(ChatMessage(sealed: nil, keys: keys))
    }

    /// Sealed by the server's own code for the standard's keys (message.mjs, before the build): its words come out.
    func testTheServersOwnMessageIsOpened() throws {
        struct Sent: Decodable { let e: String }
        let file = try XCTUnwrap(Bundle(for: InsideTheApp.self).url(forResource: "sealed", withExtension: "json"))
        let keys = PushKeys(key: try .init(rawRepresentation: Data(base64url: "q1dXpw3UpT5VOmu_cf_v6ih07Aems3njxI-JWgLcM94")!),
                            auth: Data(base64url: "BTBZMqHH6r4Tts7J_aSIgg")!)
        let message = try XCTUnwrap(ChatMessage(sealed: JSONDecoder().decode(Sent.self, from: Data(contentsOf: file)).e, keys: keys))
        XCTAssertEqual(message.title, "👪 Dana (to everyone)")
        XCTAssertEqual(message.body, "Dinner at 8 🍝 bring the bread")
        XCTAssertEqual(message.chat, "f:all")
    }

    func testThePhoneKeepsItsKeys() throws {
        let one = try PushKeys.here(), two = try PushKeys.here()
        XCTAssertEqual(one.forServer, two.forServer, "new keys each time: every message sent to the old ones would be lost")
        let shown = try JSONSerialization.data(withJSONObject: one.forServer, options: [.sortedKeys])
        print("SIMULATOR KEYS \(String(data: shown, encoding: .utf8)!)")        // ios-build.yml sends it a message
    }

    private func waitFor(_ what: String, _ ready: () -> Bool) async throws {
        for _ in 0..<60 { if ready() { return }; try await Task.sleep(nanoseconds: 250_000_000) }
        XCTFail("waited 15 s for \(what)")
        throw Trouble(what)
    }
}
