import SwiftUI
import UIKit
import WebKit

@main
struct FisgueiApp: App {
    var body: some Scene {
        WindowGroup {
            JogoView()
                .ignoresSafeArea()
                .statusBarHidden()
        }
    }
}

/// Mostra o jogo (pasta `dist`, embutida no app) em tela cheia.
struct JogoView: UIViewRepresentable {
    func makeCoordinator() -> Ponte { Ponte() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.userContentController.add(context.coordinator, name: "fisguei")

        Ponte.entregarProgresso(config.userContentController)

        let web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = context.coordinator
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 0.11, green: 0.37, blue: 0.42, alpha: 1)
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never

        if let pagina = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "dist") {
            web.loadFileURL(pagina, allowingReadAccessTo: pagina.deletingLastPathComponent())
        }
        return web
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}
}

/// Recebe os pedidos do jogo: vibrar e salvar o progresso.
final class Ponte: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
    static let chave = "progresso"

    private let geradores: [String: UIImpactFeedbackGenerator] = [
        "suave": .init(style: .soft), "leve": .init(style: .light), "media": .init(style: .medium),
        "forte": .init(style: .heavy), "rigida": .init(style: .rigid),
    ]

    /// Entrega o progresso salvo ao jogo antes de ele começar.
    static func entregarProgresso(_ controller: WKUserContentController) {
        controller.removeAllUserScripts()
        guard let salvo = UserDefaults.standard.string(forKey: chave),
              let json = try? JSONEncoder().encode(salvo),
              let texto = String(data: json, encoding: .utf8) else { return }
        controller.addUserScript(
            WKUserScript(source: "window.fisgueiSalvo = \(texto);", injectionTime: .atDocumentStart, forMainFrameOnly: true))
    }

    /// Se o iOS encerrar o processo da página, recarrega com o progresso mais novo.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        Ponte.entregarProgresso(webView.configuration.userContentController)
        webView.reload()
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let corpo = message.body as? [String: Any], let tipo = corpo["tipo"] as? String else { return }
        switch tipo {
        case "vibrar":
            let nome = corpo["forca"] as? String ?? "leve"
            let gerador = geradores[nome] ?? geradores["leve"]!
            gerador.impactOccurred(intensity: CGFloat(corpo["intensidade"] as? Double ?? 1))
            gerador.prepare()
        case "salvar":
            if let dados = corpo["dados"] as? String {
                UserDefaults.standard.set(dados, forKey: Ponte.chave)
            }
        default:
            break
        }
    }
}
