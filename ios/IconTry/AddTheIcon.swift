import XCTest

/// 🛒 The shopping list's own icon, as a person makes it: the address in Safari, Share, Add to Home Screen, and a tap on the icon.
/// On an iPhone the icon keeps its storage apart and nobody is signed in there: what opens has to be the list, not the welcome.
/// PLACES: "name=address" lines; each gets an icon and is opened from it, twice (the second time from the copy the phone kept).
class IconCase: XCTestCase {
    let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
    let home = XCUIApplication(bundleIdentifier: "com.apple.springboard")

    override func setUp() { continueAfterFailure = true }

    func picture(_ name: String) {
        if let folder = ProcessInfo.processInfo.environment["SHOTS"] {
            try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: folder).appendingPathComponent(name + ".png"))
        }
    }

    func first(_ app: XCUIApplication, _ words: [String], wait: TimeInterval = 6) -> XCUIElement? {
        let end = Date(timeIntervalSinceNow: wait)
        repeat {
            for w in words {
                let all = app.descendants(matching: .any).matching(NSPredicate(format: "(label ==[c] %@ OR identifier ==[c] %@) AND elementType IN %@", w, w, [XCUIElement.ElementType.button, .cell, .menuItem, .staticText, .icon].map(\.rawValue)))
                if let one = all.allElementsBoundByIndex.first(where: { $0.exists && $0.isHittable }) { return one }
            }
            usleep(400_000)
        } while Date() < end
        return nil
    }

    func tell(_ app: XCUIApplication, _ why: String) { print("NOT FOUND: " + why + "\n" + String(app.debugDescription.prefix(9000))) }

    /// The address in Safari, Share, Add to Home Screen: the name of the icon, or nil when it could not be made
    func add(_ n: Int, _ name: String, _ url: URL, called: String) -> String? {
        safari.launch(); safari.open(url)
        for w in ["Continue", "Not Now", "Done"] { if let b = first(safari, [w], wait: 1.5) { b.tap() } }     // Safari's own welcome
        sleep(8); picture("\(n)-1-safari")
        // Share: a button of its own, or in the ••• menu (iOS 26)
        // …whose first tap may only close Safari's own tip about it
        var shared = false
        for _ in 0..<5 where !shared {
            if let share = first(safari, ["ShareButton", "Share", "Share…"], wait: 2) { share.tap(); shared = true }
            else if let more = first(safari, ["MoreMenuButton", "More", "PageFormatMenuButton", "Page Menu"], wait: 2) { more.tap(); sleep(1) }
            else { safari.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.55)).tap(); sleep(1) }      // Safari's tip lies over the button: away with it
        }
        if !shared { tell(safari, "Share") }
        sleep(2); picture("\(n)-3-share")
        var add = first(safari, ["Add to Home Screen"], wait: 3)
        for _ in 0..<4 where add == nil { safari.swipeUp(); add = first(safari, ["Add to Home Screen", "View More", "Edit Actions…"], wait: 2); if let v = add, v.label == "View More" { v.tap(); add = nil } }
        guard let go = add else { tell(safari, "Add to Home Screen"); XCTFail("\(name): no Add to Home Screen"); return nil }
        go.tap()
        // the sheet is empty until Safari has looked at the page: its button is grey till then
        for _ in 0..<20 { let b = safari.buttons["Add"].firstMatch; if b.exists && b.isEnabled { break }; sleep(1) }
        sleep(3); picture("\(n)-4-add")
        let names: () -> Set<String> = { Set(self.home.icons.allElementsBoundByIndex.map(\.label)) }
        let before = names()
        print("ICON \(name): on the sheet: " + safari.staticTexts.allElementsBoundByIndex.filter(\.isHittable).prefix(12).map(\.label).joined(separator: " | "))
        guard let ok = first(safari, ["Add"], wait: 5) else { tell(safari, "Add"); XCTFail("\(name): no Add"); return nil }
        ok.tap(); sleep(4); picture("\(n)-5-home")
        // the name Safari gave it: the list's, or else whatever is new there
        let after = names()
        let bare: String = after.first(where: { $0.hasPrefix(called) }) ?? after.subtracting(before).first ?? ""
        print("THE ICON \(name) IS CALLED: \(bare)")
        return bare
    }

    /// The icon on the Home Screen, on whichever of its pages it is
    func icon(called bare: String) -> XCUIElement? {
        XCUIDevice.shared.press(.home); sleep(2)
        let find = { self.home.icons.matching(NSPredicate(format: "label ==[c] %@", bare)).allElementsBoundByIndex.last }
        var icon = find()
        for _ in 0..<4 where !(icon?.isHittable ?? false) { home.swipeLeft(); sleep(1); icon = find() }
        if let there = icon, there.exists { return there }
        print("ON THE HOME SCREEN: " + home.icons.allElementsBoundByIndex.map(\.label).joined(separator: " | ")); XCTFail("no icon called \(bare)"); return nil
    }
}

final class AddTheIcon: IconCase {
    func testTheIconOpensTheList() {
        let lines = (ProcessInfo.processInfo.environment["PLACES"] ?? "").split(separator: "\n").map { $0.split(separator: "=", maxSplits: 1).map(String.init) }.filter { $0.count == 2 }
        XCTAssertFalse(lines.isEmpty, "no addresses")
        for (n, place) in lines.enumerated() { XCTContext.runActivity(named: place[0]) { _ in try? one(n + 1, place[0], URL(string: place[1])!) } }
    }

    private func one(_ n: Int, _ name: String, _ url: URL) throws {
        guard let bare = add(n, name, url, called: name == "app" ? "Recipes" : "Shopping") else { return }
        if name == "app" {      // the app itself, there before the list's icon: opened once, as its owner does
            XCTAssertFalse(bare.isEmpty, "the app has no icon")
            if let it = home.icons.matching(NSPredicate(format: "label ==[c] %@", bare)).allElementsBoundByIndex.last(where: \.isHittable) { it.tap(); sleep(12); picture("\(n)-6-the-app") }
            return
        }
        XCTAssertTrue(bare.hasPrefix("Shopping"), "\(name): the icon is not the list's, but “\(bare)”")
        for time in 1...2 {
            guard let there = icon(called: bare) else { return }
            there.tap(); let began = Date(), title = home.staticTexts["🛒 Shopping list"], inApp = XCUIApplication(bundleIdentifier: "com.apple.webapp").staticTexts["🛒 Shopping list"]
            while !title.exists && !inApp.exists && Date().timeIntervalSince(began) < 45 { usleep(500_000) }
            print("IT TOOK \(name) (\(time)): \(Int(Date().timeIntervalSince(began))) s"); sleep(4); picture("\(n)-6-opened-\(time)")
            // whatever app the icon runs in: what is on the screen
            let web = XCUIApplication(bundleIdentifier: "com.apple.webapp").exists ? XCUIApplication(bundleIdentifier: "com.apple.webapp") : home
            let seen = [web, home, safari].flatMap { $0.exists ? $0.staticTexts.allElementsBoundByIndex.prefix(40).map(\.label) + $0.buttons.allElementsBoundByIndex.prefix(40).map(\.label) : [] }
            print("OPENED \(name) (\(time)): " + seen.prefix(60).joined(separator: " | "))
            XCTAssertFalse(seen.contains { $0.contains("Continue with Google") || $0.contains("Welcome to") }, "\(name) (\(time)): it asks who is there")
            XCTAssertTrue(seen.contains("🛒 Shopping list"), "\(name) (\(time)): the list is not on the screen")
            // an address outside the icon's own folder opens with Safari's bars around it: a page, not an app
            XCTAssertFalse(seen.contains("Open in Safari"), "\(name) (\(time)): Safari's bars are around it")
        }
    }
}
