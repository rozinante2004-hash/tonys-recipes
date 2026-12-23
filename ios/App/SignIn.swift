import AuthenticationServices
import CryptoKit
import UIKit

/// Google does not let people sign in inside another app's web view. So the app opens Google's page in the phone's own
/// sign-in window (Safari's, with its passwords and its signed-in accounts), as Google asks of iPhone apps: an
/// authorization code, exchanged by the app itself with a proof only it holds (PKCE). What comes back is an ID token,
/// which the page hands to Firebase. The app keeps nothing.
@MainActor
final class GoogleSignIn: NSObject, ASWebAuthenticationPresentationContextProviding {
    private var window: UIWindow?
    private var session: ASWebAuthenticationSession?

    struct Request {
        let client: String, verifier: String, state: String, nonce: String

        init(client: String, verifier: String = Proof.random(), state: String = Proof.random(), nonce: String = Proof.random()) {
            self.client = client; self.verifier = verifier; self.state = state; self.nonce = nonce
        }

        /// "123-abc.apps.googleusercontent.com" → "com.googleusercontent.apps.123-abc", the address Google answers to.
        var scheme: String { client.split(separator: ".").reversed().joined(separator: ".") }
        var redirect: String { scheme + ":/oauth2redirect" }

        var page: URL {
            var c = URLComponents(string: "https://accounts.google.com/o/oauth2/v2/auth")!
            c.queryItems = [.init(name: "client_id", value: client), .init(name: "redirect_uri", value: redirect),
                            .init(name: "response_type", value: "code"), .init(name: "scope", value: "openid email profile"),
                            .init(name: "code_challenge", value: Proof.challenge(verifier)), .init(name: "code_challenge_method", value: "S256"),
                            .init(name: "state", value: state), .init(name: "nonce", value: nonce), .init(name: "prompt", value: "select_account")]
            return c.url!
        }

        /// The code in Google's answer — only when it answers this very question.
        func code(in answer: URL) throws -> String {
            let items = URLComponents(url: answer, resolvingAgainstBaseURL: false)?.queryItems ?? []
            let value = { (name: String) in items.first { $0.name == name }?.value }
            guard value("state") == state else { throw Trouble("Google's answer was not to this question.") }
            guard let code = value("code") else { throw Trouble(value("error") == "access_denied" ? "cancelled" : value("error") ?? "Google sent no code.") }
            return code
        }

        func exchange(code: String) -> URLRequest {
            var form = URLComponents()
            form.queryItems = [.init(name: "client_id", value: client), .init(name: "code", value: code), .init(name: "code_verifier", value: verifier),
                               .init(name: "redirect_uri", value: redirect), .init(name: "grant_type", value: "authorization_code")]
            var r = URLRequest(url: URL(string: "https://oauth2.googleapis.com/token")!, timeoutInterval: 20)
            r.httpMethod = "POST"
            r.setValue("application/x-www-form-urlencoded", forHTTPHeaderField: "Content-Type")
            r.httpBody = form.percentEncodedQuery?.replacingOccurrences(of: "+", with: "%2B").data(using: .utf8)
            return r
        }

        /// The token is for this app and this question. (Firebase checks Google's signature itself.)
        func check(_ token: String) throws {
            let parts = token.split(separator: ".")
            guard parts.count == 3, let body = Proof.decode(String(parts[1])),
                  let claims = try? JSONSerialization.jsonObject(with: body) as? [String: Any],
                  claims["aud"] as? String == client, claims["nonce"] as? String == nonce else { throw Trouble("Google's token is not for this app.") }
        }
    }

    func idToken(client: String, over window: UIWindow?) async throws -> String {
        self.window = window
        let ask = Request(client: client)
        let answer: URL = try await withCheckedThrowingContinuation { done in
            let session = ASWebAuthenticationSession(url: ask.page, callbackURLScheme: ask.scheme) { url, error in
                if let url { return done.resume(returning: url) }
                let closed = (error as? ASWebAuthenticationSessionError)?.code == .canceledLogin
                done.resume(throwing: closed ? Trouble("cancelled") : (error ?? Trouble("Google did not answer.")))
            }
            session.presentationContextProvider = self
            self.session = session
            if !session.start() { done.resume(throwing: Trouble("The sign-in window could not be opened.")) }
        }
        session = nil
        let (data, response) = try await URLSession.shared.data(for: ask.exchange(code: try ask.code(in: answer)))
        let reply = try? JSONSerialization.jsonObject(with: data) as? [String: Any]
        guard (response as? HTTPURLResponse)?.statusCode == 200, let token = reply?["id_token"] as? String else {
            throw Trouble("Google refused the sign-in: \(reply?["error"] as? String ?? "no reason given")")
        }
        try ask.check(token)
        return token
    }

    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor { window ?? ASPresentationAnchor() }
}

/// Sign in with Apple, the phone's own window. Apple asks for it of every app that offers Google's (guideline 4.8).
@MainActor
final class AppleSignIn: NSObject, ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding {
    private var window: UIWindow?
    private var nonce = ""
    private var waiting: CheckedContinuation<[String: Any], Error>?

    func signIn(over window: UIWindow?) async throws -> [String: Any] {
        guard waiting == nil else { throw Trouble("cancelled") }
        self.window = window
        nonce = Proof.random()
        let request = ASAuthorizationAppleIDProvider().createRequest()
        request.requestedScopes = [.fullName, .email]
        request.nonce = Proof.hex(nonce)
        let controller = ASAuthorizationController(authorizationRequests: [request])
        controller.delegate = self
        controller.presentationContextProvider = self
        return try await withCheckedThrowingContinuation { waiting = $0; controller.performRequests() }
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        guard let id = authorization.credential as? ASAuthorizationAppleIDCredential,
              let token = id.identityToken.flatMap({ String(data: $0, encoding: .utf8) }) else { return finish(.failure(Trouble("Apple sent no token."))) }
        finish(.success(["idToken": token, "nonce": nonce,
                         "code": id.authorizationCode.flatMap { String(data: $0, encoding: .utf8) } ?? "",
                         "name": id.fullName.map { PersonNameComponentsFormatter().string(from: $0) } ?? ""]))
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        finish(.failure((error as? ASAuthorizationError)?.code == .canceled ? Trouble("cancelled") : error))
    }

    private func finish(_ result: Result<[String: Any], Error>) {
        waiting?.resume(with: result)
        waiting = nil
    }

    func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor { window ?? ASPresentationAnchor() }
}

enum Proof {
    static func random() -> String {
        encode(Data((0..<32).map { _ in UInt8.random(in: .min ... .max) }))     // the system's own generator: cryptographic
    }
    static func challenge(_ verifier: String) -> String { encode(Data(SHA256.hash(data: Data(verifier.utf8)))) }
    static func hex(_ text: String) -> String { SHA256.hash(data: Data(text.utf8)).map { String(format: "%02x", $0) }.joined() }
    static func encode(_ data: Data) -> String {
        data.base64EncodedString().replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
    }
    static func decode(_ text: String) -> Data? {
        var t = text.replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/")
        while t.count % 4 != 0 { t += "=" }
        return Data(base64Encoded: t)
    }
}
