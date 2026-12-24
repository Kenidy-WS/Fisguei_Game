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

        // Entrega o progresso salvo ao jogo antes de ele começar.
        if let salvo = UserDefaults.standard.string(forKey: Ponte.chave),
           let json = try? JSONEncoder().encode(salvo),
           let texto = String(data: json, encoding: .utf8) {
            config.userContentController.addUserScript(
                WKUserScript(source: "window.fisgueiSalvo = \(texto);", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }

        let web = WKWebView(frame: .zero, configuration: config)
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 0.60, green: 0.78, blue: 0.34, alpha: 1)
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
final class Ponte: NSObject, WKScriptMessageHandler {
    static let chave = "progresso"

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let corpo = message.body as? [String: Any], let tipo = corpo["tipo"] as? String else { return }
        switch tipo {
        case "vibrar":
            let estilo: UIImpactFeedbackGenerator.FeedbackStyle
            switch corpo["forca"] as? String {
            case "forte": estilo = .heavy
            case "media": estilo = .medium
            default: estilo = .light
            }
            UIImpactFeedbackGenerator(style: estilo).impactOccurred()
        case "salvar":
            if let dados = corpo["dados"] as? String {
                UserDefaults.standard.set(dados, forKey: Ponte.chave)
            }
        default:
            break
        }
    }
}
