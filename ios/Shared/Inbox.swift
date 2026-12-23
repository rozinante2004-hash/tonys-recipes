import Foundation

/// What other apps shared to this one: put here by the Share menu's part of the app (Share/), taken by the page when the
/// app is opened. A folder both parts can reach (an App Group), on this phone only; nothing goes anywhere until the
/// person opens the app and adds the recipe.
enum Inbox {
    struct Item: Codable, Equatable {
        var id = UUID().uuidString
        var at = Date()
        var url: String?
        var text: String?
        var files: [String] = []

        var forPage: [String: Any] {
            ["id": id, "at": Int(at.timeIntervalSince1970 * 1000), "url": url ?? "", "text": text ?? "", "files": files]
        }
        /// Some apps share a link as text: an address and nothing else is a link.
        mutating func tidy() {
            text = text?.trimmingCharacters(in: .whitespacesAndNewlines)
            if text?.isEmpty == true { text = nil }
            guard let words = text, !words.contains(where: \.isWhitespace), let link = URL(string: words),
                  ["http", "https"].contains(link.scheme?.lowercased() ?? ""), link.host != nil else { return }
            if url == nil { url = words }
            text = nil
        }
        var isEmpty: Bool { url == nil && text == nil && files.isEmpty }
    }

    static let most = 30
    static var folder: URL? = {
        guard let group = Bundle.main.object(forInfoDictionaryKey: "MKNAppGroup") as? String,
              let shared = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: group) else { return nil }
        return shared.appendingPathComponent("Inbox", isDirectory: true)
    }()

    static var count: Int { list().count }

    /// Oldest first.
    static func list() -> [Item] {
        guard let folder, let names = try? FileManager.default.contentsOfDirectory(atPath: folder.path) else { return [] }
        return names.compactMap { name in
            (try? Data(contentsOf: folder.appendingPathComponent(name).appendingPathComponent("item.json")))
                .flatMap { try? JSONDecoder().decode(Item.self, from: $0) }
        }.sorted { $0.at < $1.at }
    }

    /// The files first, item.json last: an item half written is not in the list.
    static func add(_ item: Item, files: [URL] = []) throws {
        guard let folder else { throw CocoaError(.fileNoSuchFile) }
        var item = item
        item.tidy()
        let place = folder.appendingPathComponent(item.id, isDirectory: true)
        try FileManager.default.createDirectory(at: place, withIntermediateDirectories: true)
        for (n, file) in files.enumerated() {
            let name = "\(n + 1).\(file.pathExtension.lowercased())"
            try FileManager.default.copyItem(at: file, to: place.appendingPathComponent(name))
            item.files.append(name)
        }
        try JSONEncoder().encode(item).write(to: place.appendingPathComponent("item.json"), options: .atomic)
        for old in list().dropLast(most) { drop(old.id) }
    }

    static func file(_ id: String, _ n: Int) -> URL? {
        guard let folder, let item = list().first(where: { $0.id == id }), item.files.indices.contains(n) else { return nil }
        return folder.appendingPathComponent(id).appendingPathComponent(item.files[n])
    }

    static func drop(_ id: String) {
        guard let folder, UUID(uuidString: id) != nil else { return }        // a name made here, never a path
        try? FileManager.default.removeItem(at: folder.appendingPathComponent(id))
    }
}
