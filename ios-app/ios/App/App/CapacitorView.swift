import SwiftUI
import Capacitor
import StoreKit
import Security

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        FarshBridgeViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

/// Registers Farsh's own native code (in-app purchases) with Capacitor before the web page loads.
class FarshBridgeViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(FarshStorePlugin())
    }
}

/// In-app purchases for Identify credits (StoreKit 2), available to the web code as
/// `Capacitor.Plugins.FarshStore`. Credits themselves are kept on the Farsh server, which checks
/// every purchase with Apple before adding credits.
@objc(FarshStorePlugin)
public class FarshStorePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "FarshStorePlugin"
    public let jsName = "FarshStore"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "accountId", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "products", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "unfinished", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "finish", returnType: CAPPluginReturnPromise)
    ]

    /// An anonymous id for this person's credits. It is kept in the Keychain, so it survives
    /// deleting and reinstalling the app. It is sent to Apple with each purchase (appAccountToken)
    /// so the server can check that a purchase belongs to this account.
    static let account: UUID = {
        let key = "farsh.account"
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrAccount as String: key,
            kSecReturnData as String: true,
            kSecMatchLimit as String: kSecMatchLimitOne
        ]
        var out: AnyObject?
        if SecItemCopyMatching(query as CFDictionary, &out) == errSecSuccess,
           let data = out as? Data, let text = String(data: data, encoding: .utf8), let id = UUID(uuidString: text) {
            return id
        }
        let id = UUID()
        let add: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrAccount as String: key,
            kSecValueData as String: Data(id.uuidString.utf8),
            kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlock
        ]
        SecItemAdd(add as CFDictionary, nil)
        return id
    }()

    private var updates: Task<Void, Never>?

    override public func load() {
        // Purchases completed outside the purchase sheet (Ask to Buy, interrupted payments) arrive here.
        updates = Task { [weak self] in
            for await result in Transaction.updates {
                if case .verified(let tx) = result, tx.revocationDate == nil {
                    self?.notifyListeners("transaction", data: ["transactionId": String(tx.id)])
                }
            }
        }
    }

    deinit { updates?.cancel() }

    @objc func accountId(_ call: CAPPluginCall) {
        call.resolve(["id": Self.account.uuidString.lowercased()])
    }

    @objc func products(_ call: CAPPluginCall) {
        let ids = call.getArray("ids", String.self) ?? []
        Task {
            do {
                let list = try await Product.products(for: ids).sorted { $0.price < $1.price }
                call.resolve(["products": list.map { p -> [String: Any] in
                    ["id": p.id, "title": p.displayName, "description": p.description, "price": p.displayPrice]
                }])
            } catch {
                call.reject("products_failed")
            }
        }
    }

    @objc func purchase(_ call: CAPPluginCall) {
        guard let id = call.getString("id") else { call.reject("bad_request"); return }
        Task {
            do {
                guard let product = try await Product.products(for: [id]).first else { call.reject("unknown_product"); return }
                let result = try await product.purchase(options: [.appAccountToken(Self.account)])
                switch result {
                case .success(.verified(let tx)):
                    // Not finished yet: the web code finishes it after the server has added the credits.
                    call.resolve(["status": "purchased", "transactionId": String(tx.id)])
                case .success(.unverified):
                    call.reject("purchase_invalid")
                case .pending:
                    call.resolve(["status": "pending"])
                case .userCancelled:
                    call.resolve(["status": "cancelled"])
                @unknown default:
                    call.resolve(["status": "cancelled"])
                }
            } catch {
                call.reject("purchase_failed")
            }
        }
    }

    /// Paid purchases whose credits may not have reached the server yet (for example if the app closed).
    @objc func unfinished(_ call: CAPPluginCall) {
        Task {
            var ids: [String] = []
            for await result in Transaction.unfinished {
                if case .verified(let tx) = result, tx.productType == .consumable, tx.revocationDate == nil {
                    ids.append(String(tx.id))
                }
            }
            call.resolve(["transactionIds": ids])
        }
    }

    @objc func finish(_ call: CAPPluginCall) {
        let id = call.getString("transactionId") ?? ""
        Task {
            for await result in Transaction.unfinished {
                if case .verified(let tx) = result, String(tx.id) == id {
                    await tx.finish()
                }
            }
            call.resolve()
        }
    }
}
