import LocalAuthentication
import AuthenticationServices
import CryptoKit
import Security
import WebKit

/// Conta do jogador: entrar com a Apple ou o Google e guardar a chave da sessão nas Chaves do iPhone.
/// Quem fala com o servidor é o jogo (`web/src/nuvem.js`); aqui fica só o que o navegador não pode fazer com segurança.
final class Conta: NSObject, ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding, ASWebAuthenticationPresentationContextProviding {
    private weak var web: WKWebView?
    private var segredo = ""
    private var pedido: ASAuthorizationController?
    private var janelaGoogle: ASWebAuthenticationSession?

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
        case "contaGoogle":
            entrarComGoogle(corpo["dados"] as? String ?? "")
        case "confirmarDono":
            confirmarDono()
        default:
            break
        }
    }

    /// Antes de excluir a conta: Face ID, Touch ID ou o código do iPhone. Sem código no aparelho, não há o que pedir.
    private func confirmarDono() {
        let contexto = LAContext()
        var erro: NSError?
        guard contexto.canEvaluatePolicy(.deviceOwnerAuthentication, error: &erro) else {
            return responder(["de": "confirmarDono", "ok": (erro?.code == LAError.passcodeNotSet.rawValue) ? "sim" : ""])
        }
        contexto.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: "Confirme que é você para excluir a conta.") { [weak self] ok, _ in
            self?.responder(["de": "confirmarDono", "ok": ok ? "sim" : ""])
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
        guard let bytes = Conta.sorteio() else { return responder(["de": "contaApple", "erro": "sem número aleatório"]) }
        // a Apple recebe só o resumo; o servidor confere com o original e recusa um token copiado
        segredo = bytes.map { String(format: "%02x", $0) }.joined()
        let requisicao = ASAuthorizationAppleIDProvider().createRequest()
        requisicao.requestedScopes = [.email]
        requisicao.nonce = Conta.resumo(segredo)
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

// MARK: Entrar com o Google

/// Sem biblioteca do Google e sem senha no app: a janela segura do sistema mostra a página do Google, que devolve um código.
/// O código só vira identidade junto com o verificador sorteado aqui (PKCE), e a identidade leva o resumo de um segredo que o servidor confere.
private extension Conta {
    static func sorteio() -> [UInt8]? {
        var bytes = [UInt8](repeating: 0, count: 32)
        return SecRandomCopyBytes(kSecRandomDefault, bytes.count, &bytes) == errSecSuccess ? bytes : nil
    }

    static func resumo(_ texto: String) -> String {
        SHA256.hash(data: Data(texto.utf8)).map { String(format: "%02x", $0) }.joined()
    }

    static func base64Url(_ dados: Data) -> String {
        dados.base64EncodedString().replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
    }

    func entrarComGoogle(_ cliente: String) {
        let falhou = { [weak self] (motivo: String) in self?.responder(["de": "contaGoogle", "erro": motivo]) ?? () }
        let sufixo = ".apps.googleusercontent.com"
        guard janelaGoogle == nil else { return }
        guard cliente.hasSuffix(sufixo) else { return falhou("sem identificador do Google") }
        guard let a = Conta.sorteio(), let b = Conta.sorteio(), let c = Conta.sorteio() else { return falhou("sem número aleatório") }
        let verificador = Conta.base64Url(Data(a)), marca = Conta.base64Url(Data(b)), nonce = c.map { String(format: "%02x", $0) }.joined()
        let esquema = "com.googleusercontent.apps." + cliente.dropLast(sufixo.count), volta = esquema + ":/oauth2redirect"

        var pagina = URLComponents(string: "https://accounts.google.com/o/oauth2/v2/auth")
        pagina?.queryItems = [
            URLQueryItem(name: "client_id", value: cliente), URLQueryItem(name: "redirect_uri", value: volta),
            URLQueryItem(name: "response_type", value: "code"), URLQueryItem(name: "scope", value: "openid email"),
            URLQueryItem(name: "code_challenge", value: Conta.base64Url(Data(SHA256.hash(data: Data(verificador.utf8))))),
            URLQueryItem(name: "code_challenge_method", value: "S256"), URLQueryItem(name: "state", value: marca),
            URLQueryItem(name: "nonce", value: Conta.resumo(nonce)), URLQueryItem(name: "prompt", value: "select_account"),
        ]
        guard let endereco = pagina?.url else { return falhou("endereço inválido") }
        let sessao = ASWebAuthenticationSession(url: endereco, callbackURLScheme: esquema) { [weak self] chegou, erro in
            self?.janelaGoogle = nil
            guard let chegou else {
                let cancelou = (erro as? ASWebAuthenticationSessionError)?.code == .canceledLogin
                return falhou(cancelou ? "cancelou" : erro?.localizedDescription ?? "sem resposta")
            }
            let itens = URLComponents(url: chegou, resolvingAgainstBaseURL: false)?.queryItems ?? []
            let valor = { (nome: String) in itens.first { $0.name == nome }?.value }
            guard valor("state") == marca else { return falhou("resposta de outro pedido") }
            guard let codigo = valor("code") else { return falhou(valor("error") == "access_denied" ? "cancelou" : "sem código") }
            self?.trocarCodigo(codigo, cliente, volta, verificador, nonce)
        }
        sessao.presentationContextProvider = self
        janelaGoogle = sessao
        if !sessao.start() { janelaGoogle = nil; falhou("janela não abriu") }
    }

    func trocarCodigo(_ codigo: String, _ cliente: String, _ volta: String, _ verificador: String, _ nonce: String) {
        guard let endereco = URL(string: "https://oauth2.googleapis.com/token") else { return }
        var permitidos = CharacterSet.alphanumerics
        permitidos.insert(charactersIn: "-._~")
        let campos = ["client_id": cliente, "code": codigo, "code_verifier": verificador, "grant_type": "authorization_code", "redirect_uri": volta]
        var requisicao = URLRequest(url: endereco, timeoutInterval: 20)
        requisicao.httpMethod = "POST"
        requisicao.setValue("application/x-www-form-urlencoded", forHTTPHeaderField: "Content-Type")
        requisicao.httpBody = Data(campos.map { "\($0.key)=\($0.value.addingPercentEncoding(withAllowedCharacters: permitidos) ?? "")" }.joined(separator: "&").utf8)
        URLSession(configuration: .ephemeral).dataTask(with: requisicao) { [weak self] dados, _, erro in
            if erro != nil { self?.responder(["de": "contaGoogle", "erro": "semInternet"]); return }
            let resposta = dados.flatMap { try? JSONSerialization.jsonObject(with: $0) } as? [String: Any]
            guard let token = resposta?["id_token"] as? String else {
                self?.responder(["de": "contaGoogle", "erro": "Google recusou: \(resposta?["error"] as? String ?? "sem token")"]); return
            }
            self?.responder(["de": "contaGoogle", "token": token, "nonce": nonce])
        }.resume()
    }
}

extension Conta {
    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor {
        web?.window ?? ASPresentationAnchor()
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
