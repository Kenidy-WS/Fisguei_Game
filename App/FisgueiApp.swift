import AVFoundation
import CoreHaptics
import SwiftUI
import UIKit
import WebKit

@main
struct FisgueiApp: App {
    @Environment(\.scenePhase) private var fase

    init() {
        // O jogo toca mesmo com o iPhone no silencioso; o jogador desliga nos ajustes.
        try? AVAudioSession.sharedInstance().setCategory(.playback, options: [.mixWithOthers])
        try? AVAudioSession.sharedInstance().setActive(true)
    }

    var body: some Scene {
        WindowGroup {
            JogoView()
                .ignoresSafeArea()
                .statusBarHidden()
                .onChange(of: fase) { _, nova in
                    // retoma o áudio depois de ligação ou de outro app
                    if nova == .active { try? AVAudioSession.sharedInstance().setActive(true) }
                    // som e partida só andam com o jogo na tela
                    NotificationCenter.default.post(name: .jogoNaTela, object: nova == .active)
                }
        }
    }
}

extension Notification.Name {
    static let jogoNaTela = Notification.Name("jogoNaTela")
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
        context.coordinator.observarTela(web)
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

    private let vibrador = Vibrador()
    private var observador: NSObjectProtocol?

    /// Avisa o jogo quando ele sai da tela ou volta.
    func observarTela(_ web: WKWebView) {
        observador = NotificationCenter.default.addObserver(forName: .jogoNaTela, object: nil, queue: .main) { [weak web] aviso in
            let naTela = aviso.object as? Bool ?? true
            web?.evaluateJavaScript("window.fisgueiPausa && window.fisgueiPausa(\(naTela ? "false" : "true"))", completionHandler: nil)
        }
    }

    deinit {
        if let observador { NotificationCenter.default.removeObserver(observador) }
    }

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
            vibrador.tocar(corpo["forca"] as? String ?? "leve", corpo["intensidade"] as? Double ?? 1)
        case "copiar":
            UIPasteboard.general.string = corpo["dados"] as? String
        case "salvar":
            if let dados = corpo["dados"] as? String {
                UserDefaults.standard.set(dados, forKey: Ponte.chave)
            }
        default:
            break
        }
    }
}

/// Vibração com Core Haptics, com o toque simples do sistema como reserva.
final class Vibrador {
    private var motor: CHHapticEngine?
    private let reserva = UIImpactFeedbackGenerator(style: .heavy)

    init() {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics else { return }
        motor = try? CHHapticEngine(audioSession: AVAudioSession.sharedInstance())
        motor?.playsHapticsOnly = true
        motor?.resetHandler = { [weak self] in try? self?.motor?.start() }
        try? motor?.start()
    }

    func tocar(_ nome: String, _ intensidade: Double) {
        let pulsos: [(Double, Double, Double, Double)] // início, duração, força, nitidez
        switch nome {
        case "fisgada": pulsos = [(0, 0.12, 1, 0.8), (0.18, 0.12, 1, 0.8), (0.36, 0.25, 1, 0.5)]
        case "puxao": pulsos = [(0, 0.28, 1, 0.3)]
        case "forte": pulsos = [(0, 0.1, 1, 0.6)]
        case "rigida": pulsos = [(0, 0, 1, 1)]
        case "media": pulsos = [(0, 0, 0.85, 0.6)]
        case "suave": pulsos = [(0, 0, 0.6, 0.2)]
        default: pulsos = [(0, 0, 0.7, 0.5)]
        }
        let eventos = pulsos.map { inicio, duracao, forca, nitidez in
            CHHapticEvent(
                eventType: duracao > 0 ? .hapticContinuous : .hapticTransient,
                parameters: [
                    CHHapticEventParameter(parameterID: .hapticIntensity, value: Float(forca * intensidade)),
                    CHHapticEventParameter(parameterID: .hapticSharpness, value: Float(nitidez)),
                ],
                relativeTime: inicio, duration: duracao)
        }
        do {
            guard let motor else { throw CocoaError(.featureUnsupported) }
            try motor.start()
            try motor.makePlayer(with: CHHapticPattern(events: eventos, parameters: [])).start(atTime: 0)
        } catch {
            reserva.impactOccurred(intensity: CGFloat(intensidade))
        }
    }
}
