import XCTest

/// 🚒 The title bar of the fire brigade lay 284 points aside on Tony's iPhone (31 Dec 2026), opened in a recipe, in Hebrew. Is it the truck, which
/// begins its drive 300 points outside? bar-try.html (bar.mjs) opens it from home and from a recipe, as it was and as it is. What the page measures of
/// itself says nothing here (the bar only looks aside), so each opening is a picture.
final class BarTry: IconCase {
    private func next() -> XCUIElement { safari.buttons.matching(NSPredicate(format: "label MATCHES %@", "^(WAIT|READY|OPEN .*|SHUT .*|END|FAILED.*|\\.\\.\\.)$")).firstMatch }
    private func wait(_ start: String, _ seconds: Double) -> String { let end = Date(timeIntervalSinceNow: seconds); var l = ""
        repeat { let b = next(); l = b.exists ? b.label : "no button"; if l.hasPrefix(start) || l == "END" { return l }; usleep(300_000) } while Date() < end
        return l }
    func testTheBar() {
        guard let at = ProcessInfo.processInfo.environment["CLOSE"], let url = URL(string: at) else { XCTFail("no address"); return }
        safari.launch(); safari.open(url)
        for w in ["Continue", "Not Now", "Done"] { if let b = first(safari, [w], wait: 1.5) { b.tap() } }
        let ready = wait("READY", 90); print("BAR \(ready)"); if ready != "READY" { picture("bar-0"); tell(safari, "READY"); XCTFail("the page is not ready"); return }
        // an open window hides the rest of the page from this reader, the button too: from here on it is tapped by its place, and the picture says which opening it is
        let f = next().frame, spot = safari.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: f.maxX - 22, dy: f.midY)); print("BAR the button at \(f)")
        var n = 0
        for way in ["was", "now"] { for from in ["home", "recipe"] { for time in 1...3 {
            n += 1; spot.tap(); usleep(from == "home" ? 3_800_000 : 6_200_000); picture("bar-\(n)-\(way)-\(from)-\(time)")
            spot.tap(); usleep(1_500_000)
        } } }
        print("BAR: all tried")
    }
}
