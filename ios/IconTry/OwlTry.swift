import XCTest

/// 🦉 in the recipe editor, from Tony's iPhone (1 Jan 2027): "I have managed to add an owl for an ingredient, but when I tried adding it to a method it
/// insisted that I first click the step, which I already did. repeatedly." owl-try.html (owl.mjs) is the whole app with a recipe in the editor; a step is
/// tapped as a finger does it, then each of the two owls, with the keyboard up and after it was put away. The page writes down what the phone said, and
/// every touch that reached it: Safari's tip about its menu lies over the page at first and takes a tap, so a tap is given again until it has come.
final class OwlTry: IconCase {
    private func said() -> String { let t = safari.staticTexts.matching(NSPredicate(format: "label BEGINSWITH %@", "SAID")).firstMatch; return t.waitForExistence(timeout: 8) ? t.label : "(no word from the page)" }
    private func times(_ what: String) -> Int { said().components(separatedBy: what).count - 1 }
    private func give(_ what: String, _ tap: () -> Void) {
        let was = times(what)
        for n in 1...4 { tap(); usleep(1_800_000); if times(what) > was { if n > 1 { print("OWL: \(what) at try \(n)") }; return } }
        print("OWL: never \(what)")
    }
    func testTheOwls() {
        guard let at = ProcessInfo.processInfo.environment["CLOSE"], let url = URL(string: at) else { XCTFail("no address"); return }
        safari.launch(); safari.open(url)
        for w in ["Continue", "Not Now", "Done"] { if let b = first(safari, [w], wait: 1.5) { b.tap() } }
        // the steps' own box: the recipe's name is a large box too, and comes first
        let box = safari.textViews.matching(NSPredicate(format: "value CONTAINS %@", "Beat the eggs")).firstMatch, owls = safari.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "Add a question of your own"))
        for _ in 1...20 { if box.exists && box.frame.width > 200 && box.frame.minY < 400 && said().contains("SAID") { break }; sleep(2) }
        print("OWL at first: \(said()) | \(owls.count) owls, the steps at \(box.exists ? "\(box.frame)" : "nowhere")"); picture("owl-0")
        guard box.exists else { tell(safari, "the steps"); return }
        var n = 0
        for (what, owl, away) in [("the steps' owl", 1, false), ("the ingredients' owl", 0, false), ("the steps' owl, the keyboard put away", 1, true), ("the ingredients' owl, the keyboard put away", 0, true), ("the steps' owl once more", 1, false)] {
            n += 1; give("steps touched") { box.coordinate(withNormalizedOffset: CGVector(dx: 0.3, dy: n % 2 == 1 ? 0.45 : 0.2)).tap() }; picture("owl-\(n)-a-step")
            if away { if let b = first(safari, ["Done", "selected", "checkmark"], wait: 2) { b.tap(); sleep(1) } else { print("OWL: no Done over the keyboard") } }
            give("owl \(owl) touched") { let b = owls.element(boundBy: owl); if b.exists && b.isHittable { b.tap() } else { print("OWL: that owl is not in sight, \(b.exists ? "\(b.frame)" : "nowhere")"); safari.swipeDown(velocity: .slow) } }
            picture("owl-\(n)-b-then"); sleep(4); print("OWL \(n) \(what): \(said())")
        }
        print("OWL: all tried")
    }
}
