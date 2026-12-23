import UIKit

/// This phone's address at Apple's push service, in the shape a browser gives (endpoint, keys): the page hands it to the
/// server as it does a browser's.
@MainActor
enum Push {
    private static var waiting: [UUID: CheckedContinuation<Data, Error>] = [:]

    static func subscription() async throws -> [String: Any] {
        let keys = try PushKeys.here()
        let id = UUID()
        Task {      // no connection: Apple's service would keep the page waiting for ever
            try? await Task.sleep(nanoseconds: 20_000_000_000)
            waiting.removeValue(forKey: id)?.resume(throwing: Trouble("Apple's notification service did not answer."))
        }
        let token = try await withCheckedThrowingContinuation { waiting[id] = $0; UIApplication.shared.registerForRemoteNotifications() }
        let name = token.map { String(format: "%02x", $0) }.joined()
        return ["endpoint": "https://api.push.apple.com/3/device/\(name)?topic=\(Bundle.main.bundleIdentifier ?? "")", "keys": keys.forServer]
    }

    static func answer(_ result: Result<Data, Error>) {
        waiting.values.forEach { $0.resume(with: result) }
        waiting = [:]
    }
}
