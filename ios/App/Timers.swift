import Foundation
import UserNotifications

/// The kitchen timers, given to the phone itself: they ring when it is locked, when another app is open, and without a
/// connection. Three rings, half a minute apart, as from the server on the other devices; the page lets them go when the
/// timer is stopped, or heard in the app.
enum Timers {
    static let rings = 3, apart: TimeInterval = 30
    private static var center: UNUserNotificationCenter { .current() }

    /// The web's own words for it: "granted", "denied", "default" (not asked yet).
    static func permission() async -> String {
        switch await center.notificationSettings().authorizationStatus {
        case .authorized, .provisional, .ephemeral: return "granted"
        case .denied: return "denied"
        default: return "default"
        }
    }

    static func ask() async -> String {
        _ = try? await center.requestAuthorization(options: [.alert, .sound, .badge])
        return await permission()
    }

    static func set(key: String, seconds: TimeInterval, title: String, body: String) async -> Bool {
        guard seconds >= 1, seconds < 7 * 86400, await permission() == "granted" else { return false }
        await cancel(keys: [key])
        for ring in 0..<rings {
            let content = UNMutableNotificationContent()
            content.title = title
            content.body = body
            content.sound = .default
            content.threadIdentifier = "timer"
            let trigger = UNTimeIntervalNotificationTrigger(timeInterval: seconds + Double(ring) * apart, repeats: false)
            do { try await center.add(UNNotificationRequest(identifier: name(key, ring), content: content, trigger: trigger)) } catch { return false }
        }
        return true
    }

    /// nil: every timer of this phone.
    static func cancel(keys: [String]?) async {
        var names: [String]
        if let keys {
            names = keys.flatMap { key in (0..<rings).map { name(key, $0) } }
        } else {
            names = await center.pendingNotificationRequests().map(\.identifier)
            names += await center.deliveredNotifications().map(\.request.identifier)
            names = names.filter { $0.hasPrefix("timer.") }
        }
        center.removePendingNotificationRequests(withIdentifiers: names)
        center.removeDeliveredNotifications(withIdentifiers: names)
    }

    static func name(_ key: String, _ ring: Int) -> String { "timer.\(key).\(ring)" }
}
