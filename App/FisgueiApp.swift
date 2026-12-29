import AVFoundation
import CoreHaptics
import SwiftUI
import UIKit
import UserNotifications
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
        // ligado para os campos terem cursor e edição no meio do texto; no resto do jogo a página bloqueia seleção e lupa
        config.preferences.isTextInteractionEnabled = true
        // a arte do carregamento é um vídeo mudo, dentro da página
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.userContentController.add(context.coordinator, name: "fisguei")

        Ponte.entregarProgresso(config.userContentController)

        let web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = context.coordinator
        context.coordinator.observarTela(web)
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 0.79, green: 0.63, blue: 0.66, alpha: 1)
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.delegate = context.coordinator
        web.allowsLinkPreview = false
        web.scrollView.contentInsetAdjustmentBehavior = .never

        context.coordinator.cobrir(web)
        if let pagina = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "dist") {
            web.loadFileURL(pagina, allowingReadAccessTo: pagina.deletingLastPathComponent())
        }
        return web
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}
}

/// Recebe os pedidos do jogo: vibrar e salvar o progresso.
final class Ponte: NSObject, WKScriptMessageHandler, WKNavigationDelegate, UIScrollViewDelegate {
    /// Ao abrir o teclado o iPhone empurra a página inteira para cima. O jogo já posiciona o campo, então a página fica parada.
    func scrollViewDidScroll(_ lista: UIScrollView) {
        if lista.contentOffset != .zero { lista.contentOffset = .zero }
    }

    static let chave = "progresso"
    static let chaveNuvem = "nuvem"

    private let vibrador = Vibrador()
    private let conta = Conta()
    private var observador: NSObjectProtocol?
    private var observadoresAparelho: [NSObjectProtocol] = []
    private weak var capa: UIImageView?

    /// A imagem da tela de abertura do iPhone continua por cima até a página desenhar a mesma imagem: nada pisca.
    func cobrir(_ web: WKWebView) {
        capa?.removeFromSuperview()
        let nova = UIImageView(image: UIImage(named: "Abertura"))
        nova.contentMode = .scaleAspectFill
        nova.clipsToBounds = true
        nova.frame = web.bounds
        nova.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.addSubview(nova)
        capa = nova
        // se a página não avisar, a imagem sai sozinha
        DispatchQueue.main.asyncAfter(deadline: .now() + 6) { [weak self, weak nova] in
            if let nova, nova === self?.capa { self?.descobrir() }
        }
    }

    private func descobrir() {
        guard let saindo = capa else { return }
        capa = nil
        UIView.animate(withDuration: 0.3, animations: { saindo.alpha = 0 }, completion: { _ in saindo.removeFromSuperview() })
    }

    /// Avisa o jogo quando ele sai da tela ou volta.
    func observarTela(_ web: WKWebView) {
        vibrador.relatar = { [weak web] texto in
            guard let json = try? JSONEncoder().encode(texto), let seguro = String(data: json, encoding: .utf8) else { return }
            DispatchQueue.main.async { web?.evaluateJavaScript("window.fisgueiNota && window.fisgueiNota(\(seguro))", completionHandler: nil) }
        }
        // calor e energia vão para o registro do jogo
        UIDevice.current.isBatteryMonitoringEnabled = true
        for nome in [ProcessInfo.thermalStateDidChangeNotification, Notification.Name.NSProcessInfoPowerStateDidChange, UIDevice.batteryStateDidChangeNotification] {
            observadoresAparelho.append(NotificationCenter.default.addObserver(forName: nome, object: nil, queue: .main) { [weak web] _ in Aparelho.responder(web) })
        }
        observador = NotificationCenter.default.addObserver(forName: .jogoNaTela, object: nil, queue: .main) { [weak web] aviso in
            let naTela = aviso.object as? Bool ?? true
            web?.evaluateJavaScript("\(Ponte.contador)window.fisgueiPausa && window.fisgueiPausa(\(naTela ? "false" : "true"))", completionHandler: nil)
        }
    }

    deinit {
        if let observador { NotificationCenter.default.removeObserver(observador) }
        observadoresAparelho.forEach(NotificationCenter.default.removeObserver)
    }

    /// Entrega o progresso salvo ao jogo antes de ele começar.
    /// Contador que corre até com o iPhone bloqueado e não muda quando se troca a data, com a data do mesmo instante.
    /// O jogo compara os dois para saber a hora certa (`web/src/relogio.js`).
    static var contador: String {
        "window.fisgueiContinuo = { c: \(clock_gettime_nsec_np(CLOCK_MONOTONIC_RAW) / 1_000_000), d: \(Int(Date().timeIntervalSince1970 * 1000)) }; "
    }

    static func entregarProgresso(_ controller: WKUserContentController) {
        controller.removeAllUserScripts()
        controller.addUserScript(WKUserScript(source: contador, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        for (nome, onde) in [("fisgueiSalvo", chave), ("fisgueiNuvem", chaveNuvem)] {
            guard let salvo = UserDefaults.standard.string(forKey: onde),
                  let json = try? JSONEncoder().encode(salvo),
                  let texto = String(data: json, encoding: .utf8) else { continue }
            controller.addUserScript(
                WKUserScript(source: "window.\(nome) = \(texto);", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
    }

    /// Se o iOS encerrar o processo da página, recarrega com o progresso mais novo.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        Ponte.entregarProgresso(webView.configuration.userContentController)
        webView.configuration.userContentController.addUserScript(
            WKUserScript(source: "window.fisgueiRecarregado = true;", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        cobrir(webView)
        webView.reload()
    }

    /// Folha de compartilhar do iPhone, com a foto da captura.
    private func compartilhar(_ imagem: UIImage, em web: WKWebView?) {
        guard var tela = web?.window?.rootViewController else { return }
        while let acima = tela.presentedViewController { tela = acima }
        let folha = UIActivityViewController(activityItems: [imagem], applicationActivities: nil)
        folha.popoverPresentationController?.sourceView = web
        tela.present(folha, animated: true)
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let corpo = message.body as? [String: Any], let tipo = corpo["tipo"] as? String else { return }
        switch tipo {
        case "capa":
            descobrir()
        case "vibrar":
            vibrador.tocar(corpo["forca"] as? String ?? "leve", corpo["intensidade"] as? Double ?? 1)
        case "foto":
            guard let texto = corpo["dados"] as? String, let virgula = texto.firstIndex(of: ","),
                  let dados = Data(base64Encoded: String(texto[texto.index(after: virgula)...])),
                  let imagem = UIImage(data: dados) else { return }
            if corpo["como"] as? String == "salvar" {
                // só pede permissão para acrescentar; o app nunca lê as fotos
                UIImageWriteToSavedPhotosAlbum(imagem, nil, nil, nil)
            } else {
                compartilhar(imagem, em: message.webView)
            }
        case "aparelho":
            Aparelho.responder(message.webView)
        case "avisosPedir":
            Avisos.pedir { [weak web = message.webView] in Avisos.responder(web) }
        case "avisosEstado":
            Avisos.responder(message.webView)
        case "avisosAbrir":
            if let url = URL(string: UIApplication.openNotificationSettingsURLString) { UIApplication.shared.open(url) }
        case "avisos":
            Avisos.marcar(corpo["lista"] as? [[String: Any]] ?? [])
        case "atualizar":
            // versão velha demais: no teste, leva ao TestFlight; na loja, à App Store
            let teste = Bundle.main.appStoreReceiptURL?.lastPathComponent == "sandboxReceipt"
            if let url = URL(string: teste ? "itms-beta://" : "itms-apps://apps.apple.com") { UIApplication.shared.open(url) }
        case "copiar":
            UIPasteboard.general.string = corpo["dados"] as? String
        case "salvar":
            if let dados = corpo["dados"] as? String {
                UserDefaults.standard.set(dados, forKey: Ponte.chave)
            }
        case "reabrir":
            // progresso trocado pelo da nuvem: a página recomeça já com ele
            guard let web = message.webView else { return }
            Ponte.entregarProgresso(web.configuration.userContentController)
            cobrir(web)
            web.reload()
        case "nuvemGuardar":
            // o que este aparelho sabe da nuvem anda junto com o progresso: os dois no mesmo lugar
            if let dados = corpo["dados"] as? String, !dados.isEmpty { UserDefaults.standard.set(dados, forKey: Ponte.chaveNuvem) } else { UserDefaults.standard.removeObject(forKey: Ponte.chaveNuvem) }
        case "abrirSite":
            // só as páginas do próprio jogo
            if let pagina = corpo["dados"] as? String, ["privacidade", "termos"].contains(pagina), let url = URL(string: "https://fisguei.pages.dev/" + pagina) { UIApplication.shared.open(url) }
        case "contaLer", "contaApple", "contaGoogle", "contaGuardar", "confirmarDono":
            conta.atender(tipo, corpo, message.webView)
        default:
            break
        }
    }
}

/// Calor e energia do iPhone, só para o registro do jogo. O iOS não informa graus, só quatro níveis.
enum Aparelho {
    static func responder(_ web: WKWebView?) {
        DispatchQueue.main.async {
            let calor: String
            switch ProcessInfo.processInfo.thermalState {
            case .nominal: calor = "normal"
            case .fair: calor = "morno"
            case .serious: calor = "quente"
            case .critical: calor = "crítico"
            @unknown default: calor = "?"
            }
            let nivel = UIDevice.current.batteryLevel
            let bateria = nivel < 0 ? -1 : Int((nivel * 100).rounded())
            let carregando = UIDevice.current.batteryState == .charging || UIDevice.current.batteryState == .full
            let economia = ProcessInfo.processInfo.isLowPowerModeEnabled
            let dados = "{ calor: '\(calor)', bateria: \(bateria), carregando: \(carregando), economia: \(economia) }"
            web?.evaluateJavaScript("window.fisgueiAparelho && window.fisgueiAparelho(\(dados))", completionHandler: nil)
        }
    }
}

/// Notificações locais, sem servidor. O jogo decide quais e quando (`web/src/avisos.js`); aqui só se marca.
enum Avisos {
    private static let central = UNUserNotificationCenter.current()

    /// Mostra a pergunta do iOS, só depois de o jogador aceitar dentro do jogo.
    static func pedir(_ depois: @escaping () -> Void) {
        central.requestAuthorization(options: [.alert, .sound]) { _, _ in DispatchQueue.main.async(execute: depois) }
    }

    static func responder(_ web: WKWebView?) {
        central.getNotificationSettings { ajuste in
            let resposta: String
            switch ajuste.authorizationStatus {
            case .authorized, .provisional, .ephemeral: resposta = "sim"
            case .denied: resposta = "nao"
            default: resposta = "indefinido"
            }
            DispatchQueue.main.async { web?.evaluateJavaScript("window.fisgueiAvisos && window.fisgueiAvisos('\(resposta)')", completionHandler: nil) }
        }
    }

    /// Troca tudo o que estava marcado pela lista nova. Lista vazia desliga.
    static func marcar(_ lista: [[String: Any]]) {
        central.removeAllPendingNotificationRequests()
        for (i, aviso) in lista.enumerated() {
            guard let quando = aviso["quando"] as? Double, let titulo = aviso["titulo"] as? String, let texto = aviso["texto"] as? String else { continue }
            let dia = Date(timeIntervalSince1970: quando / 1000)
            guard dia > Date() else { continue }
            let conteudo = UNMutableNotificationContent()
            conteudo.title = titulo
            conteudo.body = texto
            conteudo.sound = .default
            let partes = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: dia)
            central.add(UNNotificationRequest(identifier: "aviso\(i)", content: conteudo, trigger: UNCalendarNotificationTrigger(dateMatching: partes, repeats: false)))
        }
    }
}

/// Vibração com Core Haptics: discreta, com um desenho próprio para cada momento da pescaria.
/// Depende de Ajustes > Acessibilidade > Toque > Vibração, que o app não consegue ligar nem consultar.
final class Vibrador {
    var relatar: ((String) -> Void)?
    private var motor: CHHapticEngine?
    private let reserva = UIImpactFeedbackGenerator(style: .light)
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

    /// Um toque ou um trecho contínuo. "sobe" é a força no fim, para a vibração crescer ou sumir aos poucos.
    private struct Pulso {
        var em: Double
        var dura: Double = 0
        var forca: Double
        var nitidez: Double
        var sobe: Double? = nil
    }

    private func desenho(_ nome: String) -> [Pulso] {
        switch nome {
        case "lancar": return [Pulso(em: 0, forca: 0.22, nitidez: 0.3), Pulso(em: 0.42, dura: 0.12, forca: 0.3, nitidez: 0.35, sobe: 0.05)]
        case "agua": return [Pulso(em: 0, forca: 0.3, nitidez: 0.1), Pulso(em: 0.03, dura: 0.2, forca: 0.16, nitidez: 0.05, sobe: 0)]
        case "beliscou": return [Pulso(em: 0, forca: 0.26, nitidez: 0.6), Pulso(em: 0.09, forca: 0.18, nitidez: 0.6)]
        case "fisgada": return [Pulso(em: 0, forca: 0.4, nitidez: 0.5), Pulso(em: 0.13, forca: 0.5, nitidez: 0.55), Pulso(em: 0.26, forca: 0.6, nitidez: 0.6)]
        case "fisguei": return [Pulso(em: 0, forca: 0.62, nitidez: 0.45), Pulso(em: 0.04, dura: 0.28, forca: 0.32, nitidez: 0.2, sobe: 0)]
        case "corrida": return [Pulso(em: 0, dura: 0.35, forca: 0.14, nitidez: 0.15, sobe: 0.42), Pulso(em: 0.35, dura: 0.55, forca: 0.42, nitidez: 0.15, sobe: 0)]
        case "linha": return [Pulso(em: 0, forca: 0.24, nitidez: 0.75)]
        case "limite": return [Pulso(em: 0, forca: 0.5, nitidez: 0.9), Pulso(em: 0.07, forca: 0.4, nitidez: 0.9)]
        case "saiu": return [Pulso(em: 0, dura: 0.5, forca: 0.1, nitidez: 0.2, sobe: 0.38), Pulso(em: 0.52, forca: 0.4, nitidez: 0.3)]
        case "pegou": return [Pulso(em: 0, forca: 0.3, nitidez: 0.4), Pulso(em: 0.14, forca: 0.42, nitidez: 0.4), Pulso(em: 0.32, dura: 0.3, forca: 0.45, nitidez: 0.3, sobe: 0)]
        case "perdeu": return [Pulso(em: 0, dura: 0.45, forca: 0.34, nitidez: 0.05, sobe: 0)]
        case "forte": return [Pulso(em: 0, forca: 0.5, nitidez: 0.4)]
        default: return [Pulso(em: 0, forca: 0.24, nitidez: 0.45)]
        }
    }

    func tocar(_ nome: String, _ intensidade: Double) {
        let pulsos = desenho(nome)
        var eventos: [CHHapticEvent] = []
        for p in pulsos {
            // trecho contínuo em fatias curtas: a força muda sem degrau perceptível
            let fatias = p.dura > 0 ? max(1, Int(p.dura / 0.05)) : 1
            for i in 0..<fatias {
                let k = fatias > 1 ? Double(i) / Double(fatias - 1) : 0
                let forca = (p.forca + ((p.sobe ?? p.forca) - p.forca) * k) * min(1, intensidade)
                guard forca > 0.02 else { continue }
                let largura = p.dura / Double(fatias)
                eventos.append(CHHapticEvent(
                    eventType: p.dura > 0 ? .hapticContinuous : .hapticTransient,
                    parameters: [
                        CHHapticEventParameter(parameterID: .hapticIntensity, value: Float(forca)),
                        CHHapticEventParameter(parameterID: .hapticSharpness, value: Float(p.nitidez)),
                    ],
                    relativeTime: p.em + largura * Double(i), duration: largura))
            }
        }
        do {
            if motor == nil { preparar() }
            guard let motor else { throw CocoaError(.featureUnsupported) }
            try motor.start()
            try motor.makePlayer(with: CHHapticPattern(events: eventos, parameters: [])).start(atTime: 0)
        } catch {
            anotar("vibração falhou: \(error.localizedDescription)")
            motor = nil
            reserva.impactOccurred(intensity: CGFloat(pulsos.map(\.forca).max() ?? 0.3))
        }
    }
}
