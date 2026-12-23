import UIKit
import UserNotifications

@main
final class AppDelegate: UIResponder, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        return true
    }

    func application(_ application: UIApplication, configurationForConnecting session: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let configuration = UISceneConfiguration(name: "Main", sessionRole: session.role)
        configuration.delegateClass = SceneDelegate.self
        return configuration
    }

    /// The app is on the screen: a timer rings in the page itself, so its notification stays silent.
    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification,
                                withCompletionHandler done: @escaping (UNNotificationPresentationOptions) -> Void) {
        done([])
    }

    /// A tapped notification: the page opens its chat, or its timer. (What was shared it finds by itself.)
    func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse,
                                withCompletionHandler done: @escaping () -> Void) {
        let request = response.notification.request, parts = request.identifier.split(separator: ".")
        let page = UIApplication.shared.connectedScenes.compactMap { ($0.delegate as? SceneDelegate)?.page }.first
        if let chat = request.content.userInfo["chat"] as? String { page?.tapped("chat", chat) }
        if parts.first == "timer", parts.count > 2 { page?.tapped("timer", parts[1..<(parts.count - 1)].joined(separator: ".")) }
        done()
    }

    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken token: Data) { Push.answer(.success(token)) }
    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) { Push.answer(.failure(error)) }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    var page: SiteViewController? { window?.rootViewController as? SiteViewController }

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let link = options.userActivities.first { $0.activityType == NSUserActivityTypeBrowsingWeb }?.webpageURL
        let window = UIWindow(windowScene: scene)
        window.rootViewController = SiteViewController(start: Copy.isOwn(link) ? link! : Copy.site)
        window.makeKeyAndVisible()
        self.window = window
    }

    /// A link of the site's own (a sent recipe, an invitation), tapped in another app.
    func scene(_ scene: UIScene, continue activity: NSUserActivity) {
        guard activity.activityType == NSUserActivityTypeBrowsingWeb, let link = activity.webpageURL, Copy.isOwn(link) else { return }
        page?.open(link)
    }

    func sceneDidBecomeActive(_ scene: UIScene) { page?.becameActive() }
}
