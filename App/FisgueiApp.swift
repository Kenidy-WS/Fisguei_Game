import AudioToolbox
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
        // sem isto, o iOS corta a vibração enquanto algo usa o microfone
        try? AVAudioSession.sharedInstance().setAllowHapticsAndSystemSoundsDuringRecording(true)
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
        vibrador.relatar = { [weak web] texto in
            guard let json = try? JSONEncoder().encode(texto), let seguro = String(data: json, encoding: .utf8) else { return }
            DispatchQueue.main.async { web?.evaluateJavaScript("window.fisgueiNota && window.fisgueiNota(\(seguro))", completionHandler: nil) }
        }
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
        webView.configuration.userContentController.addUserScript(
            WKUserScript(source: "window.fisgueiRecarregado = true;", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        webView.reload()
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let corpo = message.body as? [String: Any], let tipo = corpo["tipo"] as? String else { return }
        switch tipo {
        case "vibrar":
            vibrador.tocar(
                corpo["forca"] as? String ?? "leve",
                corpo["intensidade"] as? Double ?? 1,
                metodo: corpo["metodo"] as? Int ?? 1)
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

/// Três caminhos de vibração, porque cada um depende de ajustes diferentes do iPhone.
/// 1: Core Haptics (padrões). 2: toque do sistema. 3: vibração clássica, a mesma de uma chamada.
final class Vibrador {
    var relatar: ((String) -> Void)?
    private var motor: CHHapticEngine?
    private let forte = UIImpactFeedbackGenerator(style: .heavy)
    private var ultimoRelato = ""

    init() { preparar() }

    /// Motor próprio, sem dividir a sessão de áudio com o jogo: o som é interrompido e retomado
    /// o tempo todo pelo iOS, e isso não pode derrubar a vibração.
    private func preparar() {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics else { return }
        do {
            let novo = try CHHapticEngine()
            novo.playsHapticsOnly = true
            novo.isAutoShutdownEnabled = false
            novo.stoppedHandler = { [weak self] motivo in self?.anotar("motor de vibração parou, motivo \(motivo.rawValue)") }
            novo.resetHandler = { [weak self] in try? self?.motor?.start() }
            try novo.start()
            motor = novo
        } catch {
            motor = nil
            anotar("motor de vibração não abriu: \(error.localizedDescription)")
        }
    }

    /// Só anota quando algo muda, para não encher o registro.
    private func anotar(_ texto: String) {
        DispatchQueue.main.async {
            guard texto != self.ultimoRelato else { return }
            self.ultimoRelato = texto
            let economia = ProcessInfo.processInfo.isLowPowerModeEnabled ? ", modo pouca energia ligado" : ""
            let sessao = AVAudioSession.sharedInstance()
            let tato = CHHapticEngine.capabilitiesForHardware().supportsHaptics ? "aparelho com tato" : "aparelho sem tato"
            self.relatar?("\(texto) [\(tato), áudio \(sessao.category.rawValue)\(economia)]")
        }
    }

    func tocar(_ nome: String, _ intensidade: Double, metodo: Int) {
        switch metodo {
        case 2:
            forte.prepare()
            forte.impactOccurred(intensity: CGFloat(max(0.6, intensidade)))
            if nome == "fisgada" || nome == "puxao" {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.14) { self.forte.impactOccurred(intensity: 1) }
            }
            anotar("vibração tipo 2 (toque do sistema) enviada")
        case 3:
            // é longa: só nos momentos fortes
            guard ["fisgada", "puxao", "forte", "media"].contains(nome) else { return }
            AudioServicesPlaySystemSound(kSystemSoundID_Vibrate)
            anotar("vibração tipo 3 (clássica) enviada")
        default:
            tocarPadrao(nome, intensidade)
        }
    }

    private func tocarPadrao(_ nome: String, _ intensidade: Double) {
        let pulsos: [(Double, Double, Double, Double)] // início, duração, força, nitidez
        switch nome {
        case "fisgada": pulsos = [(0, 0.12, 1, 0.8), (0.18, 0.12, 1, 0.8), (0.36, 0.25, 1, 0.5)]
        case "puxao": pulsos = [(0, 0.28, 1, 0.3)]
        case "forte": pulsos = [(0, 0.1, 1, 0.6)]
        case "rigida": pulsos = [(0, 0, 1, 1)]
        case "media": pulsos = [(0, 0, 0.9, 0.6)]
        case "suave": pulsos = [(0, 0, 0.7, 0.3)]
        default: pulsos = [(0, 0, 0.8, 0.5)]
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
            if motor == nil { preparar() }
            guard let motor else { throw CocoaError(.featureUnsupported) }
            try motor.start()
            try motor.makePlayer(with: CHHapticPattern(events: eventos, parameters: [])).start(atTime: 0)
            anotar("vibração tipo 1 (padrões) enviada sem erro")
        } catch {
            anotar("vibração tipo 1 falhou: \(error.localizedDescription)")
            motor = nil
            forte.impactOccurred(intensity: CGFloat(intensidade))
        }
    }
}
