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

    @discardableResult
    private func tap(_ words: String, in place: XCUIElement? = nil, wait: TimeInterval = 10, needed: Bool = true) -> Bool {
        let kinds = [XCUIElement.ElementType.button, .popUpButton, .menuButton, .menuItem, .link, .staticText].map(\.rawValue)
        let one = (place ?? app.webViews.firstMatch).descendants(matching: .any)
            .matching(NSPredicate(format: "label CONTAINS %@ AND elementType IN %@", words, kinds)).firstMatch
        guard one.waitForExistence(timeout: wait) else {
            if needed { XCTFail("nothing on the page says “\(words)”") }
            return false
        }
        one.tap()
        return true
    }

    /// A timer of one minute (InsideTheApp sets the hourglass to it), the app left: the phone rings by itself.
    func test2_aTimerRingsWithTheAppClosed() {
        app.launch()
        // the welcome of a first visit, or the sign-in screen
        let offline = app.webViews.buttons.matching(NSPredicate(format: "label CONTAINS 'Continue offline'")).firstMatch
        let welcome = app.webViews.buttons.matching(NSPredicate(format: "label CONTAINS 'go!'")).firstMatch
        if !offline.waitForExistence(timeout: 20), welcome.exists { welcome.tap() }
        guard tap("Continue offline") else { return picture("10-setup") }
        sleep(2)
        picture("10-the-kitchen")
        guard tap("More"), tap("Timer") else { return picture("11-more") }
        sleep(1)
        picture("11-hourglass")
        guard tap("Flip"), tap("Allow") else { return picture("12-flip") }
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
        sleep(3)
        picture("15-opened-by-it")
        XCTAssertEqual(app.state, .runningForeground)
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
        for close in ["Close", "xmark", "Dismiss"] where safari.buttons[close].firstMatch.exists { safari.buttons[close].firstMatch.tap(); break }
        let share = safari.buttons.matching(NSPredicate(format: "identifier == 'ShareButton' OR label == 'Share' OR label BEGINSWITH 'Share'")).firstMatch
        if !share.exists {
            let more = safari.buttons.matching(NSPredicate(format: "identifier CONTAINS[c] 'more' OR label IN {'More', 'Page Menu', 'More Actions'}")).firstMatch
            if more.exists { more.tap() } else { print("BUTTONS IN SAFARI: " + safari.buttons.allElementsBoundByIndex.map { "\($0.identifier)/\($0.label)" }.joined(separator: " | ")) }
            sleep(2)
            picture("21-more")
        }
        guard share.waitForExistence(timeout: 5) else { print(safari.debugDescription); return XCTFail("no Share button in Safari") }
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
        guard ours.exists else { print(safari.debugDescription); return XCTFail("\(name) is not in the Share menu") }
        ours.tap()
        sleep(3)
        picture("24-shared")
        let done = safari.buttons["Done"].firstMatch
        XCTAssertTrue(done.waitForExistence(timeout: 10), "the app's own window did not come up")
        if done.exists { done.tap() }
        app.activate()
        sleep(8)
        picture("25-the-recipe-in-the-app")
        if tap("Continue offline", wait: 3, needed: false) { sleep(4); picture("26-and-offline") }
        XCTAssertTrue(app.webViews.staticTexts.matching(NSPredicate(format: "label CONTAINS 'Import'")).firstMatch.waitForExistence(timeout: 20), "the shared address did not reach the page")
    }
}
