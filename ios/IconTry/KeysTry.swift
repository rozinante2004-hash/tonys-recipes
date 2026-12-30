import XCTest

/// 🔢 The small number keys (v41.68; Tony, 30 Dec 2026, from his iPhone: "the keyboard is huge and obscures half the screen"), on Apple's own
/// Safari: does the phone's keyboard stay away, do the keys write, does the box stay in hand? keys.html is made of the app's own code (keys.mjs).
final class KeysTry: IconCase {
    private func said() -> String { safari.staticTexts.matching(NSPredicate(format: "label BEGINSWITH %@", "SAID")).firstMatch.label }
    private var phoneKeys: Bool { safari.keyboards.keys.count > 0 }
    private func note(_ what: String) { usleep(700_000); print("KEYS \(what): phone's keyboard \(phoneKeys) | \(said())") }
    private func press(_ keys: [String]) { for k in keys { let b = safari.buttons.matching(NSPredicate(format: "label ==[c] %@", k)).firstMatch; if b.waitForExistence(timeout: 3) { b.tap() } else { print("KEYS: no key \(k)") } } }
    private func box(_ name: String) { let f = safari.textFields[name].firstMatch; if f.waitForExistence(timeout: 5) { f.tap(); sleep(1) } else { tell(safari, name) }
        // v41.69 — on iOS 26 the first tap once left no trace: said with what the page heard ("p:…" is a touch that reached it), then once more
        if f.exists && !said().contains("box \(name.lowercased()) ") { print("KEYS: a tap on \(name) did not take it in hand | \(said())"); f.tap(); sleep(1) } }

    /// v41.70 — on iOS 26 the first tap of all reached the page and took no box in hand. Is that ours? Safari started anew each time: a box for a
    /// number with our keys, the same box without them (?off), a box for letters.
    func testTheFirstTap() {
        guard let at = ProcessInfo.processInfo.environment["CLOSE"] else { XCTFail("no address"); return }
        for n in 1...4 {
            // the first of all is without our keys: with them first, one tap in 12 was lost, that very first one, and nothing could be said of it
            let three = [("the phone's", "Days", "?off"), ("letters", "Name", "?"), ("ours", "Days", "?")]
            for (what, name, more) in (0...2).map({ three[($0 + n - 1) % 3] }) {
                safari.terminate(); safari.launch(); safari.open(URL(string: "\(at)\(more)&\(n)")!)
                if n == 1 { for w in ["Continue", "Not Now", "Done"] { if let b = first(safari, [w], wait: 1) { b.tap() } } }
                let f = safari.textFields[name].firstMatch
                guard f.waitForExistence(timeout: 10) else { print("KEYS FIRST \(n) \(what): no page"); continue }
                sleep(2); f.tap(); usleep(1_500_000); let s = said()
                print("KEYS FIRST \(n) \(what): in hand \(s.contains("box \(name.lowercased()) ")) | \(s)")
            }
        }
    }

    func testTheSmallKeys() {
        guard let at = ProcessInfo.processInfo.environment["CLOSE"], let url = URL(string: at) else { XCTFail("no address"); return }
        safari.launch(); safari.open(url)
        for w in ["Continue", "Not Now", "Done"] { if let b = first(safari, [w], wait: 1.5) { b.tap() } }
        sleep(4); note("at first")
        box("Days"); note("Days in hand"); picture("keys-1-days"); XCTAssertFalse(phoneKeys, "the phone's keyboard came up")
        press(["7"]); note("7: in place of 12"); XCTAssertTrue(said().contains("value 7 "))
        press(["3", "0"]); note("then 3 0"); XCTAssertTrue(said().contains("value 730 "))
        press(["Delete"]); note("then ⌫"); XCTAssertTrue(said().contains("value 73 "))
        box("Amount"); note("Amount in hand"); XCTAssertFalse(phoneKeys)
        press(["1", "Divide", "2"]); note("1 / 2"); XCTAssertTrue(said().contains("value 1/2 ")); picture("keys-2-amount")
        press(["Another one"]); note("a button of the page tapped"); picture("keys-3-button")
        box("Degrees"); press(["Plus or minus", "1", "8", "Decimal point", "5"]); note("−18.5"); XCTAssertTrue(said().contains("value -18.5 ")); picture("keys-4-degrees")
        press(["Done"]); sleep(1); note("✓"); XCTAssertTrue(said().contains("keys none")); picture("keys-5-done")
        box("Code"); note("Code: the phone's own"); picture("keys-6-code"); XCTAssertTrue(phoneKeys, "the code's box should have the phone's keyboard")
        box("Name"); note("Name: letters, keyboard at \(safari.keyboards.firstMatch.frame)"); picture("keys-6-name"); XCTAssertTrue(phoneKeys, "the name's box should have the phone's keyboard")
        box("Days"); sleep(1); note("from the phone's keyboard to Days"); picture("keys-7-from-code"); XCTAssertFalse(phoneKeys, "the phone's keyboard stayed")
        press(["9"]); note("9"); XCTAssertTrue(said().contains("value 9 "), "the small keys did not come back after a box for letters"); press(["Done"]); sleep(1)
        safari.swipeUp(); box("Low"); note("Low, at the foot of the window"); picture("keys-8-low"); press(["4", "2"]); note("4 2"); XCTAssertTrue(said().contains("value 42 "))
        print("KEYS: all tried")
    }
}
