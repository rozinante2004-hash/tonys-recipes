import UserNotifications

/// Runs for a moment as a chat message arrives, even with the app closed: opens what the server sealed for this phone and
/// puts the words in the notification. What it cannot open stays "You have a new message."
final class NotificationService: UNNotificationServiceExtension {
    override func didReceive(_ request: UNNotificationRequest, withContentHandler show: @escaping (UNNotificationContent) -> Void) {
        guard let content = request.content.mutableCopy() as? UNMutableNotificationContent,
              let message = ChatMessage(sealed: request.content.userInfo["e"] as? String, keys: try? PushKeys.here()) else { return show(request.content) }
        content.title = message.title
        content.body = message.body
        content.userInfo = ["chat": message.chat]
        show(content)
    }
}
