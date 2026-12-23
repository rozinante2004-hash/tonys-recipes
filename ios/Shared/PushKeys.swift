import CryptoKit
import Foundation
import Security

extension Data {
    var base64url: String {
        base64EncodedString().replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
    }
    init?(base64url text: String) {
        var t = text.replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/")
        while t.count % 4 != 0 { t += "=" }
        self.init(base64Encoded: t)
    }
}

/// The keys this phone's chat messages are locked to. The server encrypts each message for them (RFC 8291, as for every
/// other device); Apple's service carries what it cannot read, and it is opened here, on the phone.
struct PushKeys {
    let key: P256.KeyAgreement.PrivateKey
    let auth: Data

    var forServer: [String: String] { ["p256dh": key.publicKey.x963Representation.base64url, "auth": auth.base64url] }

    /// RFC 8188's one record: salt (16) · record size (4) · key length (1) · the sender's key (65) · the text and its seal.
    func open(_ sealed: Data) throws -> Data {
        let bytes = [UInt8](sealed)
        guard bytes.count > 86 + 16, bytes[20] == 65 else { throw CocoaError(.coderReadCorrupt) }
        let salt = Data(bytes[0..<16]), sender = Data(bytes[21..<86]), body = Data(bytes[86...])
        let shared = try key.sharedSecretFromKeyAgreement(with: P256.KeyAgreement.PublicKey(x963Representation: sender))
        let secret = shared.withUnsafeBytes { SymmetricKey(data: Data($0)) }
        let ikm = HKDF<SHA256>.deriveKey(inputKeyMaterial: secret, salt: auth,
                                         info: Data("WebPush: info\0".utf8) + key.publicKey.x963Representation + sender, outputByteCount: 32)
        let content = HKDF<SHA256>.deriveKey(inputKeyMaterial: ikm, salt: salt, info: Data("Content-Encoding: aes128gcm\0".utf8), outputByteCount: 16)
        let nonce = HKDF<SHA256>.deriveKey(inputKeyMaterial: ikm, salt: salt, info: Data("Content-Encoding: nonce\0".utf8), outputByteCount: 12)
        let box = try AES.GCM.SealedBox(nonce: AES.GCM.Nonce(data: nonce.withUnsafeBytes { Data($0) }),
                                        ciphertext: body.dropLast(16), tag: body.suffix(16))
        let plain = try AES.GCM.open(box, using: content)
        guard let end = plain.lastIndex(where: { $0 != 0 }), plain[end] == 2 else { throw CocoaError(.coderReadCorrupt) }
        return plain[plain.startIndex..<end]
    }

    /// Made once on this phone, kept in its keychain: for the app and its part that opens messages, never in a backup.
    static func here() throws -> PushKeys {
        let place: [CFString: Any] = [kSecClass: kSecClassGenericPassword, kSecAttrService: "chat-notifications", kSecAttrAccount: "keys",
                                      kSecAttrAccessGroup: Bundle.main.object(forInfoDictionaryKey: "MKNAppGroup") as? String ?? ""]
        var kept: CFTypeRef?
        let found = SecItemCopyMatching(place.merging([kSecReturnData: true]) { $1 } as CFDictionary, &kept)
        // Restarted and not unlocked yet, the phone keeps them to itself: they are there, and must not be made anew.
        guard found == errSecSuccess || found == errSecItemNotFound else { throw NSError(domain: NSOSStatusErrorDomain, code: Int(found)) }
        if let data = kept as? Data, data.count == 48, let key = try? P256.KeyAgreement.PrivateKey(rawRepresentation: data.prefix(32)) {
            return PushKeys(key: key, auth: Data(data.suffix(16)))
        }
        let new = PushKeys(key: P256.KeyAgreement.PrivateKey(), auth: SymmetricKey(size: .bits128).withUnsafeBytes { Data($0) })
        SecItemDelete(place as CFDictionary)
        let said = SecItemAdd(place.merging([kSecValueData: new.key.rawRepresentation + new.auth,
                                             kSecAttrAccessible: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly]) { $1 } as CFDictionary, nil)
        guard said == errSecSuccess else { throw NSError(domain: NSOSStatusErrorDomain, code: Int(said)) }
        return new
    }
}

/// A message as the server writes it (Worker, push-notify): { title, body, chat, … }.
struct ChatMessage: Decodable {
    let title: String, body: String, chat: String

    init?(sealed: String?, keys: PushKeys?) {
        guard let sealed, let data = Data(base64url: sealed), let keys, let text = try? keys.open(data),
              let message = try? JSONDecoder().decode(ChatMessage.self, from: text) else { return nil }
        self = message
    }
}
