import AuthenticationServices
import CryptoKit
import Security
import WebKit

/// Conta do jogador: entrar com a Apple e guardar a chave da sessão nas Chaves do iPhone.
/// Quem fala com o servidor é o jogo (`web/src/nuvem.js`); aqui fica só o que o navegador não pode fazer com segurança.
final class Conta: NSObject, ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding {
    private weak var web: WKWebView?
    private var segredo = ""
    private var pedido: ASAuthorizationController?

    func atender(_ tipo: String, _ corpo: [String: Any], _ web: WKWebView?) {
        self.web = web
        switch tipo {
        case "contaLer":
            var resposta = ["de": tipo, "chave": Chaves.ler("sessao") ?? ""]
            if let aparelho = Conta.aparelho() { resposta["aparelho"] = aparelho } else { resposta["erro"] = "chaves indisponíveis" }
            responder(resposta)
        case "contaGuardar":
            let chave = corpo["dados"] as? String ?? ""
            if chave.isEmpty { Chaves.apagar("sessao") } else { _ = Chaves.guardar("sessao", chave) }
        case "contaApple":
            entrar()
        default:
            break
        }
    }

    /// Número sorteado que só diz "é o mesmo aparelho". Não identifica a pessoa nem o iPhone.
    private static func aparelho() -> String? {
        if let tem = Chaves.ler("aparelho") { return tem }
        let novo = UUID().uuidString
        return Chaves.guardar("aparelho", novo) ? novo : nil
    }

    private func responder(_ dados: [String: String]) {
        guard let json = try? JSONEncoder().encode(dados), let texto = String(data: json, encoding: .utf8) else { return }
        DispatchQueue.main.async { [weak self] in
            self?.web?.evaluateJavaScript("window.fisgueiConta && window.fisgueiConta(\(texto))", completionHandler: nil)
        }
    }

    // MARK: Entrar com a Apple

    private func entrar() {
        guard pedido == nil else { return }
        var bytes = [UInt8](repeating: 0, count: 32)
        guard SecRandomCopyBytes(kSecRandomDefault, bytes.count, &bytes) == errSecSuccess else {
            return responder(["de": "contaApple", "erro": "sem número aleatório"])
        }
        // a Apple recebe só o resumo; o servidor confere com o original e recusa um token copiado
        segredo = bytes.map { String(format: "%02x", $0) }.joined()
        let requisicao = ASAuthorizationAppleIDProvider().createRequest()
        requisicao.requestedScopes = [.email]
        requisicao.nonce = SHA256.hash(data: Data(segredo.utf8)).map { String(format: "%02x", $0) }.joined()
        let controle = ASAuthorizationController(authorizationRequests: [requisicao])
        controle.delegate = self
        controle.presentationContextProvider = self
        pedido = controle
        controle.performRequests()
    }

    func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor {
        web?.window ?? ASPresentationAnchor()
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        pedido = nil
        guard let apple = authorization.credential as? ASAuthorizationAppleIDCredential,
              let dados = apple.identityToken, let token = String(data: dados, encoding: .utf8) else {
            return responder(["de": "contaApple", "erro": "sem token"])
        }
        responder(["de": "contaApple", "token": token, "nonce": segredo])
        segredo = ""
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        pedido = nil
        segredo = ""
        let cancelou = (error as? ASAuthorizationError)?.code == .canceled
        responder(["de": "contaApple", "erro": cancelou ? "cancelou" : error.localizedDescription])
    }
}

/// Chaves (Keychain): cifradas, só neste aparelho, fora do backup para outro iPhone.
private enum Chaves {
    private static func busca(_ nome: String) -> [CFString: Any] {
        [kSecClass: kSecClassGenericPassword, kSecAttrService: "app.fisguei.conta", kSecAttrAccount: nome]
    }

    static func ler(_ nome: String) -> String? {
        var consulta = busca(nome)
        consulta[kSecReturnData] = true
        consulta[kSecMatchLimit] = kSecMatchLimitOne
        var achado: CFTypeRef?
        guard SecItemCopyMatching(consulta as CFDictionary, &achado) == errSecSuccess, let dados = achado as? Data else { return nil }
        return String(data: dados, encoding: .utf8)
    }

    static func guardar(_ nome: String, _ valor: String) -> Bool {
        let dados = Data(valor.utf8)
        let mudou = SecItemUpdate(busca(nome) as CFDictionary, [kSecValueData: dados] as CFDictionary)
        if mudou == errSecSuccess { return true }
        guard mudou == errSecItemNotFound else { return false }
        var novo = busca(nome)
        novo[kSecValueData] = dados
        novo[kSecAttrAccessible] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
        return SecItemAdd(novo as CFDictionary, nil) == errSecSuccess
    }

    static func apagar(_ nome: String) {
        SecItemDelete(busca(nome) as CFDictionary)
    }
}
