import XCTest

/// Can a page close itself when it was started from an icon on the Home Screen? (Tony, 29 Dec 2026: "I still have no way of closing the
/// list if I run it directly using an icon".) close.html has a button for each way a page can try; after each: is the Home Screen there, and
/// does the icon open the page again as it should?
final class CloseTry: IconCase {
    func testWhatCloses() {
        guard let at = ProcessInfo.processInfo.environment["CLOSE"], let url = URL(string: at), let bare = add(1, "close", url, called: "Closing") else { XCTFail("no icon"); return }
        for way in ["A", "B", "C", "D"] {
            guard let there = icon(called: bare) else { return }
            there.tap(); sleep(5)
            let web = XCUIApplication(bundleIdentifier: "com.apple.webapp"), where_ = { web.exists ? web : self.home }
            guard let b = first(where_(), ["Way " + way], wait: 8) ?? first(home, ["Way " + way], wait: 2) else { picture("way-\(way)-0-not-open"); print("WAY \(way): the page did not open again"); tell(where_(), "Way " + way); continue }
            if way == "A" { picture("way-A-0-open") }
            b.tap(); sleep(4); picture("way-\(way)-1-after")
            let icons = home.icons.allElementsBoundByIndex.filter(\.isHittable).count, still = first(where_(), ["Way " + way], wait: 1) != nil
            print("WAY \(way): the app is \(web.state.rawValue) (4 = in front), icons on the screen \(icons), the page still there: \(still)")
        }
        // and once more: does the icon open the page after all of that?
        if let there = icon(called: bare) { there.tap(); sleep(5); picture("way-Z-again"); let web = XCUIApplication(bundleIdentifier: "com.apple.webapp"); print("OPENED AGAIN: \(first(web.exists ? web : home, ["Way A"], wait: 6) != nil)") }
    }
}
