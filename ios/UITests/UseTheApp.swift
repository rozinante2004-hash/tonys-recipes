import XCTest

/// From outside, by taps, as a person uses it. Every step leaves a picture (SHOTS, a folder on the Mac).
final class UseTheApp: XCTestCase {
    private let app = XCUIApplication()
    private let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")

    override func setUp() { continueAfterFailure = true }

    private func picture(_ name: String) {
        let shot = XCUIScreen.main.screenshot()
        let place = ProcessInfo.processInfo.environment
        if let folder = place["SHOTS"] {
            try? shot.pngRepresentation.write(to: URL(fileURLWithPath: folder).appendingPathComponent((place["DEVICE"] ?? "") + name + ".png"))
        }
        let kept = XCTAttachment(screenshot: shot)
        kept.name = name
        kept.lifetime = .keepAlways
        add(kept)
    }

    func test1_itOpens() {
        app.launch()
        sleep(1)
        picture("01-launch")
        XCTAssertTrue(app.webViews.firstMatch.waitForExistence(timeout: 30))
        XCTAssertTrue(app.webViews.staticTexts.firstMatch.waitForExistence(timeout: 60), "nothing to read on the page")
        sleep(6)
        picture("02-open")
        print("ON THE SCREEN: " + app.webViews.staticTexts.allElementsBoundByIndex.prefix(12).map(\.label).joined(separator: " | "))
        print("BUTTONS: " + app.webViews.buttons.allElementsBoundByIndex.prefix(20).map(\.label).joined(separator: " | "))
    }

    /// The button a person would see: its words, or their end when the whole of them is a picture and a word ("⏳ Timer").
    private func button(_ words: String) -> XCUIElement? {
        let kinds = [XCUIElement.ElementType.button, .popUpButton, .menuButton, .menuItem, .link].map(\.rawValue)
        return app.webViews.firstMatch.descendants(matching: .any)
            .matching(NSPredicate(format: "elementType IN %@ AND (label ENDSWITH %@ OR label BEGINSWITH %@)", kinds, words, words))
            .allElementsBoundByIndex.first { $0.isHittable }
            ?? app.webViews.firstMatch.descendants(matching: .any).matching(NSPredicate(format: "elementType IN %@ AND label CONTAINS[c] %@", kinds, words))
            .allElementsBoundByIndex.first { $0.isHittable }
    }

    @discardableResult
    private func tap(_ words: String, wait: TimeInterval = 10, needed: Bool = true) -> Bool {
        let end = Date(timeIntervalSinceNow: wait)
        repeat {
            if let one = button(words) { one.tap(); return true }
            usleep(500_000)
        } while Date() < end
        if needed { print("BUTTONS: " + app.webViews.buttons.allElementsBoundByIndex.filter(\.isHittable).map(\.label).joined(separator: " | ")) }
        if needed { XCTFail("nothing on the page says “\(words)”") }
        return false
    }

    /// Past the welcome of a first visit, or the sign-in screen, without an account. One tap has to do.
    @discardableResult
    private func goOffline() -> Bool {
        let end = Date(timeIntervalSinceNow: 30)
        while button("Continue offline") == nil, Date() < end { if let go = button("Ready?") { go.tap(); sleep(2) }; usleep(700_000) }
        // The account page opens with the keyboard up, over the button; on a new phone with Apple's introduction to it first
        if app.buttons["Continue"].exists { app.buttons["Continue"].tap(); sleep(1) }
        let hint = app.webViews.staticTexts.matching(NSPredicate(format: "label CONTAINS 'brand-new one'")).firstMatch
        if app.keyboards.firstMatch.exists, hint.exists { hint.tap(); sleep(1) }
        for _ in 0..<3 where button("Continue offline") != nil { tap("Continue offline"); sleep(2) }     // one is enough? test4
        return button("Continue offline") == nil
    }

    /// An iPhone may spend the first tap on a button's hover effect and only the second on what the button does.
    /// It did, twice in five starts, until the site kept its hover looks for a pointer that can hover (v41.07).
    /// And it gives a tap up if something new shows during it: once in twelve, the list drawn behind this screen (v41.10).
    func test4_oneTapIsEnough() {
        var missed: [Int] = []
        app.launchArguments = ["-watch-taps"]
        app.launch()
        goOffline()
        for start in 1...12 {
            app.launch()
            XCTAssertTrue(app.webViews.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Continue offline'")).firstMatch.waitForExistence(timeout: 30))
            usleep(UInt32(start) * 400_000)
            tap("Continue offline")
            sleep(2)
            if button("Continue offline") != nil {
                missed.append(start)
                let seen = app.webViews.staticTexts.matching(NSPredicate(format: "label BEGINSWITH 'TAPS'")).firstMatch
                print("TURN sign-in \(start), nothing: \(seen.waitForExistence(timeout: 3) ? seen.label : "no event at all")")
                picture("45-missed-\(start)")
            }
        }
        print("ONE TAP: enough in \(12 - missed.count) of 12 starts; not in \(missed)")
        XCTAssertEqual(missed, [])
    }

    /// How often the first tap on the sign-in screen is lost: as the page is, and with "a tap is a tap" on its buttons.
    /// Fifteen minutes, so only when asked for by name.
    func test6_lostTaps() throws {
        try XCTSkipIf((ProcessInfo.processInfo.environment["ONLY"] ?? "").isEmpty)
        var lost = ["as it is": [Int](), "plain": [Int]()]
        app.launch()
        goOffline()
        for start in 0..<44 {
            let way = start % 2 == 0 ? "as it is" : "plain"
            app.launchArguments = ["-watch-taps"] + (way == "plain" ? ["-plain-taps"] : [])
            app.launch()
            let go = app.webViews.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Continue offline'")).firstMatch
            guard go.waitForExistence(timeout: 30) else { print("TURN \(start): no button"); continue }
            usleep(UInt32(600_000 + (start / 2 % 11) * 250_000))
            go.tap()
            sleep(2)
            let gone = !go.exists || !go.isHittable
            if !gone { lost[way]!.append(start) }
            let seen = app.webViews.staticTexts.matching(NSPredicate(format: "label BEGINSWITH 'TAPS'")).firstMatch
            print("TURN \(start) \(way): \(gone ? "ok" : "LOST") \((seen.exists ? seen.label : "-").prefix(gone ? 170 : 900))")
        }
        print("ONE TAP: lost as it is \(lost["as it is"]!), plain \(lost["plain"]!), of 22 each")
    }

    /// What becomes of a tap on the hourglass's button: three ways of tapping, then the first tap in a window just opened.
    func test5_theHourglassTurns() {
        app.launchArguments = ["-watch-taps"]
        app.launch()
        goOffline()
        guard tap("More"), tap("Tools"), tap("Timer") else { return }
        sleep(2)
        let wheel = app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label == 'Minutes'")).firstMatch
        if wheel.exists { wheel.swipeUp(velocity: .slow); sleep(2) }
        picture("40-set")
        for turn in 0..<3 {
            guard let flip = button("Flip") else { print("TURN \(turn): no Flip"); picture("41-turn-\(turn)"); continue }
            switch turn % 3 {
            case 0: flip.tap()
            case 1: flip.press(forDuration: 0.12)
            default: flip.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
            }
            sleep(3)
            let seen = app.webViews.staticTexts.matching(NSPredicate(format: "label BEGINSWITH 'TAPS'")).firstMatch
            let turned = button("Reset") != nil
            print("TURN \(turn) (\(["tap", "press", "point"][turn % 3])): \(turned ? "turned" : "NOTHING") at \(flip.frame) \(seen.exists ? seen.label : "-")")
            if turn < 2 || !turned { picture("41-turn-\(turn)") }
            if turned { tap("Not now", wait: 1, needed: false); tap("Reset"); sleep(2) }
        }
        var lost: [Int] = []
        for turn in 1...6 {
            tap("Close")
            sleep(1)
            guard tap("More"), tap("Tools"), tap("Timer") else { continue }
            let flip = app.webViews.buttons["Flip"].firstMatch
            guard flip.waitForExistence(timeout: 10) else { continue }
            usleep(UInt32(turn % 4) * 500_000)
            flip.tap()
            sleep(3)
            let seen = app.webViews.staticTexts.matching(NSPredicate(format: "label BEGINSWITH 'TAPS'")).firstMatch
            let turned = button("Reset") != nil
            print("TURN \(turn), just opened: \(turned ? "turned" : "NOTHING") \(seen.exists ? seen.label : "-")")
            if turned { tap("Reset"); sleep(1) } else { lost.append(turn); picture("42-lost-\(turn)") }
        }
        XCTAssertEqual(lost, [], "the first tap in the window did nothing")
    }

    /// A timer of one minute (InsideTheApp sets the hourglass to it), the app left: the phone rings by itself.
    func test2_aTimerRingsWithTheAppClosed() {
        app.launch()
        guard goOffline() else { return picture("10-setup") }
        picture("10-the-kitchen")
        guard tap("More"), tap("Tools"), tap("Timer") else { return picture("11-more") }
        sleep(1)
        picture("11-hourglass")
        tap("Flip")
        sleep(2)
        if button("Reset") == nil { XCTFail("the first tap on the hourglass's button did nothing"); picture("11-lost"); tap("Flip") }
        guard tap("Allow") else { return picture("12-flip") }
        let yes = springboard.alerts.buttons["Allow"].firstMatch
        XCTAssertTrue(yes.waitForExistence(timeout: 10), "iOS did not ask about notifications")
        picture("12-may-it-ring")
        if yes.exists { yes.tap() }
        sleep(2)
        picture("13-running")
        XCUIDevice.shared.press(.home)
        let banner = springboard.descendants(matching: .any).matching(NSPredicate(format: "identifier == 'NotificationShortLookView' OR label CONTAINS 'Time is up'")).firstMatch
        XCTAssertTrue(banner.waitForExistence(timeout: 80), "a minute went by and the phone did not ring")
        picture("14-time-is-up")
        if banner.exists { banner.tap() }
        let asked = Date()
        XCTAssertTrue(app.wait(for: .runningForeground, timeout: 40), "the notification did not open the app")
        print("TURN the notification opened the app in \(Int(Date().timeIntervalSince(asked))) s")
        XCTAssertTrue(app.webViews.buttons["Flip"].waitForExistence(timeout: 30), "the hourglass is not on the screen")
        picture("15-opened-by-it")
    }

    /// A recipe's address, from Safari's Share menu.
    func test3_itIsInTheShareMenu() {
        app.launch()
        let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
        safari.launch()
        sleep(3)
        for name in ["Continue", "Not Now", "Close"] where safari.buttons[name].exists { safari.buttons[name].tap() }
        safari.open(URL(string: "https://example.com/")!)
        sleep(5)
        picture("20-safari")
        let name = ProcessInfo.processInfo.environment["APP_NAME"] ?? "Recipes TEST"
        // iOS 26 keeps Share behind ⋯, and says so in a bubble the first time
        let share = safari.buttons.matching(NSPredicate(format: "identifier == 'ShareButton' OR label == 'Share' OR label BEGINSWITH 'Share'")).firstMatch
        for _ in 0..<4 where !(share.exists && share.isHittable) {
            let more = safari.buttons.matching(NSPredicate(format: "identifier CONTAINS[c] 'more' OR label IN {'More', 'Page Menu', 'More Actions'}")).firstMatch
            if more.exists { more.tap() } else { print("BUTTONS IN SAFARI: " + safari.buttons.allElementsBoundByIndex.map { "\($0.identifier)/\($0.label)" }.joined(separator: " | ")) }
            sleep(2)
            picture("21-more")
        }
        guard share.waitForExistence(timeout: 5) else { print(safari.debugDescription.prefix(12000)); return XCTFail("no Share button in Safari") }
        share.tap()
        let ours = safari.cells[name].firstMatch
        for _ in 0..<5 where !ours.exists { sleep(1) }
        picture("22-share-menu")
        if !ours.exists || !ours.isHittable {
            for _ in 0..<4 where !(ours.exists && ours.isHittable) {
                safari.collectionViews.cells.matching(NSPredicate(format: "label IN %@", ["Messages", "Mail", "Reminders", "More"])).firstMatch.swipeLeft()
            }
            picture("23-share-menu")
        }
        guard ours.exists else { print(safari.debugDescription.prefix(12000)); return XCTFail("\(name) is not in the Share menu") }
        ours.tap()
        sleep(3)
        picture("24-shared")
        let done = safari.buttons["Done"].firstMatch
        XCTAssertTrue(done.waitForExistence(timeout: 10), "the app's own window did not come up")
        if done.exists { done.tap() }
        app.activate()
        sleep(8)
        picture("25-the-recipe-in-the-app")
        if button("Continue offline") != nil { goOffline(); sleep(3); picture("26-and-offline") }
        XCTAssertTrue(app.webViews.staticTexts.matching(NSPredicate(format: "label CONTAINS 'Import'")).firstMatch.waitForExistence(timeout: 20), "the shared address did not reach the page")
    }
}
