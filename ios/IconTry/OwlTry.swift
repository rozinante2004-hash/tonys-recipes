import XCTest

/// 🦉 in the recipe editor, from Tony's iPhone (1 Jan 2027): "I have managed to add an owl for an ingredient, but when I tried adding it to a method it
/// insisted that I first click the step, which I already did. repeatedly." owl-try.html (owl.mjs) is the whole app with a recipe in the editor; a step is
/// tapped as a finger does it, then each of the two owls, with the keyboard up and after it was put away. The page writes down what the phone said.
final class OwlTry: IconCase {
    private func said() -> String { let t = safari.staticTexts.matching(NSPredicate(format: "label BEGINSWITH %@", "SAID")).firstMatch; return t.waitForExistence(timeout: 8) ? t.label : "(no word from the page)" }
    func testTheOwls() {
        guard let at = ProcessInfo.processInfo.environment["CLOSE"], let url = URL(string: at) else { XCTFail("no address"); return }
        safari.launch(); safari.open(url)
        for w in ["Continue", "Not Now", "Done"] { if let b = first(safari, [w], wait: 1.5) { b.tap() } }
        sleep(8); print("OWL at first: \(said())"); picture("owl-0")
        // the steps' own box: the recipe's name is a large box too, and comes first. And Safari's tip about its menu, which lies over the page and takes the first tap
        let box = safari.textViews.matching(NSPredicate(format: "value CONTAINS %@", "Beat the eggs")).firstMatch, owls = safari.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "Add a question of your own"))
        guard box.waitForExistence(timeout: 10) else { tell(safari, "the steps"); return }
        print("OWL: \(owls.count) owls, \(safari.textViews.count) large boxes")
        box.tap(); sleep(2); picture("owl-0-tip"); if let b = first(safari, ["Close", "Dismiss"], wait: 2) { print("OWL: a tip closed: \(b.label)"); b.tap(); sleep(1) }
        var n = 0
        for (what, owl, away) in [("the steps' owl", 1, false), ("the ingredients' owl", 0, false), ("the steps' owl, the keyboard put away", 1, true), ("the ingredients' owl, the keyboard put away", 0, true), ("the steps' owl once more", 1, false)] {
            n += 1; box.coordinate(withNormalizedOffset: CGVector(dx: 0.3, dy: n % 2 == 1 ? 0.45 : 0.2)).tap(); sleep(2); picture("owl-\(n)-a-step")
            if away { if let b = first(safari, ["Done", "selected", "checkmark"], wait: 2) { b.tap(); sleep(1) } else { print("OWL: no Done over the keyboard") } }
            let b = owls.element(boundBy: owl); if b.exists { b.tap() } else { print("OWL: no such owl") }
            usleep(1_800_000); picture("owl-\(n)-b-then"); sleep(4); print("OWL \(n) \(what): \(said())")
        }
        print("OWL: all tried")
    }
}
