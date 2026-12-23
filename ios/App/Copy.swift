import Foundation

/// Which copy of the app this build opens. Everything here comes from tools/environments.json through configure.mjs
/// (Generated/Copy.xcconfig → Info.plist), the same file the site itself is built from.
enum Copy {
    static let host = value("MKNSiteHost")
    static let site = URL(string: "https://\(host)/")!
    static let isTrial = value("MKNFlavour") == "trial"
    /// The iPhone app's own sign-in client at Google (Firebase → Add app → iOS). Empty: not made yet.
    static let googleClientId = value("MKNGoogleClientId")
    static let appleSignIn = value("MKNAppleSignIn") == "YES"
    static let push = value("MKNPush") == "YES"
    static let name = value("CFBundleDisplayName")
    static let version = value("CFBundleShortVersionString")
    static let build = value("CFBundleVersion")

    private static func value(_ key: String) -> String {
        Bundle.main.object(forInfoDictionaryKey: key) as? String ?? ""
    }

    /// An address of this copy's own site (and nothing that merely looks like it).
    static func isOwn(_ url: URL?) -> Bool {
        guard let url, url.scheme?.lowercased() == "https" else { return false }
        return url.host?.lowercased() == host && (url.port == nil || url.port == 443)
    }
}
