import XCTest

/// From outside, by taps, as a person uses it. Every step leaves a picture (SHOTS, a folder on the Mac).
final class UseTheApp: XCTestCase {
    private let app = XCUIApplication()
    private let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")

    override func setUp() { continueAfterFailure = true }

    private func picture(_ name: String) {
        let shot = XCUIScreen.main.screenshot()
        if let folder = ProcessInfo.processInfo.environment["SHOTS"] {
            try? shot.pngRepresentation.write(to: URL(fileURLWithPath: folder).appendingPathComponent(name + ".png"))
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

    /// A recipe's address, from Safari's Share menu.
    func test2_itIsInTheShareMenu() {
        app.launch()
        let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
        safari.launch()
        sleep(3)
        for name in ["Continue", "Not Now", "Close"] where safari.buttons[name].exists { safari.buttons[name].tap() }
        safari.open(URL(string: "https://example.com/")!)
        sleep(5)
        picture("03-safari")
        let name = ProcessInfo.processInfo.environment["APP_NAME"] ?? "Recipes TEST"
        // iOS 26 keeps Share behind ⋯, and says so in a bubble the first time
        for close in ["Close", "xmark", "Dismiss"] where safari.buttons[close].firstMatch.exists { safari.buttons[close].firstMatch.tap(); break }
        let share = safari.buttons.matching(NSPredicate(format: "identifier == 'ShareButton' OR label == 'Share' OR label BEGINSWITH 'Share'")).firstMatch
        if !share.exists {
            let more = safari.buttons.matching(NSPredicate(format: "identifier CONTAINS[c] 'more' OR label IN {'More', 'Page Menu', 'More Actions'}")).firstMatch
            if more.exists { more.tap() } else { print("BUTTONS IN SAFARI: " + safari.buttons.allElementsBoundByIndex.map { "\($0.identifier)/\($0.label)" }.joined(separator: " | ")) }
            sleep(2)
            picture("03b-more")
        }
        guard share.waitForExistence(timeout: 5) else { print(safari.debugDescription); return XCTFail("no Share button in Safari") }
        share.tap()
        let ours = safari.cells[name].firstMatch
        for _ in 0..<5 where !ours.exists { sleep(1) }
        picture("04-share-menu")
        if !ours.exists || !ours.isHittable {
            for _ in 0..<4 where !(ours.exists && ours.isHittable) {
                safari.collectionViews.cells.matching(NSPredicate(format: "label IN %@", ["Messages", "Mail", "Reminders", "More"])).firstMatch.swipeLeft()
            }
            picture("04b-share-menu")
        }
        guard ours.exists else { print(safari.debugDescription); return XCTFail("\(name) is not in the Share menu") }
        ours.tap()
        sleep(3)
        picture("05-shared")
        let done = safari.buttons["Done"].firstMatch
        XCTAssertTrue(done.waitForExistence(timeout: 10), "the app's own window did not come up")
        if done.exists { done.tap() }
        app.activate()
        sleep(4)
        picture("06-back-in-the-app")
    }
}
