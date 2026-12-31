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
        for n in 1...13 {
            next().tap(); let l = wait("OPEN", 20); if l == "END" { break }
            sleep(1); let bar = safari.buttons.matching(NSPredicate(format: "label == %@", "סגירה")).allElementsBoundByIndex.last
            print("BAR \(l) | ✕ at \(bar.map { "\($0.frame)" } ?? "?")"); picture("bar-\(n)-" + l.split(separator: " ").dropFirst().prefix(1).joined())
            next().tap(); _ = wait("SHUT", 8); usleep(600_000)
        }
        print("BAR: all tried")
    }
}
