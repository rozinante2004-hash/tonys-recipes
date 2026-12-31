import XCTest

/// 🚒 The title bar of the fire brigade lay 284 points aside on Tony's iPhone (31 Dec 2026), opened in a recipe, in Hebrew. Is it the truck, which
/// begins its drive 300 points outside? bar-try.html (bar.mjs) opens it from home and from a recipe, as it was and as it is. What the page measures of
/// itself says nothing here (the bar only looks aside), so each opening is a picture. Nothing is tapped: Safari's own tip lay over the button (iOS 26), and an
/// open window hides the page from the accessibility reader. The page goes by the clock, and so does the camera; the picture itself says which opening it is.
final class BarTry: IconCase {
    func testTheBar() {
        guard let at = ProcessInfo.processInfo.environment["CLOSE"], let url = URL(string: at) else { XCTFail("no address"); return }
        safari.launch(); safari.open(url)
        for w in ["Continue", "Not Now", "Done"] { if let b = first(safari, [w], wait: 1.5) { b.tap() } }
        sleep(12)       // the page: loads, turns Hebrew, and waits for the next ten
        for n in 1...16 {
            let now = Date().timeIntervalSince1970, eight = (now / 10).rounded(.down) * 10 + 8, next = eight > now ? eight : eight + 10
            Thread.sleep(forTimeInterval: next - now); picture("bar-\(n < 10 ? "0" : "")\(n)")
        }
        print("BAR: all tried")
    }
}
