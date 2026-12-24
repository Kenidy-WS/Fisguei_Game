import SwiftUI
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
    func makeUIView(context: Context) -> WKWebView {
        let web = WKWebView(frame: .zero)
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 0.62, green: 0.83, blue: 0.91, alpha: 1)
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
