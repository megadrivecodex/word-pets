// Word Pets for iPad and iPhone.
//
// A native shell around the Word Pets web game. It loads the game from
// GitHub Pages (so fixes pushed there arrive without rebuilding this app),
// and does the things a web page in Safari is not allowed to do:
//   - holds the audio session open as "playback" while the app is on screen,
//     so sound plays with the silent switch on and without a tap first;
//   - keeps the audio output running with noise at about -80 dBFS, so
//     Bluetooth headphones are less likely to power the link down between words;
//   - grants the microphone to the game without asking on every visit;
//   - opens the share sheet (AirDrop) for week files and backups.

import SwiftUI
import WebKit
import AVFoundation

@main
struct WordPetsApp: App {
    @Environment(\.scenePhase) private var phase

    var body: some Scene {
        WindowGroup {
            GameView()
                .ignoresSafeArea()
                .background(Color(red: 0.79, green: 0.93, blue: 0.98))
        }
        .onChange(of: phase) { _, newPhase in
            switch newPhase {
            case .active: AudioKeeper.shared.start()
            case .background: AudioKeeper.shared.stop()
            default: break
            }
        }
    }
}

// MARK: - Audio

/// Keeps the app's audio session active and its output running while the
/// app is on screen.
final class AudioKeeper {
    static let shared = AudioKeeper()

    private let engine = AVAudioEngine()
    private var source: AVAudioSourceNode?

    private init() {
        NotificationCenter.default.addObserver(
            forName: AVAudioSession.interruptionNotification, object: nil, queue: .main
        ) { [weak self] note in
            // After a phone call, Siri or an alarm, start again.
            guard let raw = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
                  AVAudioSession.InterruptionType(rawValue: raw) == .ended else { return }
            self?.start()
        }
        NotificationCenter.default.addObserver(
            forName: AVAudioSession.routeChangeNotification, object: nil, queue: .main
        ) { [weak self] _ in
            // Headphones connected or disconnected: make sure output is still running.
            self?.start()
        }
    }

    func start() {
        let session = AVAudioSession.sharedInstance()
        do {
            // Playback: sound plays with the silent switch on, like a music app.
            try session.setCategory(.playback, mode: .default, options: [])
            try session.setActive(true)
        } catch {
            print("Audio session error: \(error)")
        }
        if source == nil {
            let rate = engine.outputNode.outputFormat(forBus: 0).sampleRate
            guard let mono = AVAudioFormat(standardFormatWithSampleRate: rate > 0 ? rate : 48_000, channels: 1) else { return }
            var seed: UInt32 = 0x1234_5678
            let node = AVAudioSourceNode { _, _, frameCount, audioBufferList -> OSStatus in
                // White noise at about -80 dBFS. A simple generator, safe to run
                // on the audio thread (no allocation, no locks).
                let buffers = UnsafeMutableAudioBufferListPointer(audioBufferList)
                for buffer in buffers {
                    let samples = UnsafeMutableBufferPointer<Float>(buffer)
                    for i in 0..<Int(frameCount) {
                        seed = seed &* 1_664_525 &+ 1_013_904_223
                        let unit = Float(seed >> 8) / Float(1 << 24) * 2 - 1
                        samples[i] = unit * 0.0001
                    }
                }
                return noErr
            }
            engine.attach(node)
            engine.connect(node, to: engine.mainMixerNode, format: mono)
            source = node
        }
        if !engine.isRunning {
            do { try engine.start() } catch { print("Audio engine error: \(error)") }
        }
    }

    func stop() {
        engine.pause()
    }
}

// MARK: - The game

struct GameView: UIViewRepresentable {
    static let home = URL(string: "https://megadrivecodex.github.io/word-pets/")!

    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        // No tap needed before sound or speech can start.
        config.mediaTypesRequiringUserActionForPlayback = []
        // Only the game's own site (listed in Info.plist as WKAppBoundDomains).
        // This also lets the game keep its offline copy.
        config.limitsNavigationsToAppBoundDomains = true
        // Lets the game know it is running inside the app.
        config.applicationNameForUserAgent = "WordPetsApp/1.0"
        config.userContentController.add(context.coordinator, name: "share")

        let web = WKWebView(frame: .zero, configuration: config)
        web.uiDelegate = context.coordinator
        web.navigationDelegate = context.coordinator
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 0.79, green: 0.93, blue: 0.98, alpha: 1)
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsBackForwardNavigationGestures = false
        context.coordinator.webView = web
        web.load(URLRequest(url: Self.home))
        return web
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKUIDelegate, WKNavigationDelegate, WKScriptMessageHandler {
        weak var webView: WKWebView?

        // The game asks for the microphone (Grown-ups, Record): grant it.
        // iOS still asks once, using the text in Info.plist.
        func webView(_ webView: WKWebView,
                     requestMediaCapturePermissionFor origin: WKSecurityOrigin,
                     initiatedByFrame frame: WKFrameInfo,
                     type: WKMediaCaptureType,
                     decisionHandler: @escaping (WKPermissionDecision) -> Void) {
            decisionHandler(origin.host == GameView.home.host ? .grant : .deny)
        }

        // Week files and backups: the game sends the file here, and we open
        // the share sheet so it can go by AirDrop or be saved to Files.
        func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
            guard message.name == "share",
                  let body = message.body as? [String: Any],
                  let name = body["name"] as? String,
                  let base64 = body["base64"] as? String,
                  let data = Data(base64Encoded: base64) else { return }
            let safeName = name.replacingOccurrences(of: "/", with: "-")
            let url = FileManager.default.temporaryDirectory.appendingPathComponent(safeName)
            do { try data.write(to: url, options: .atomic) } catch { return }
            let sheet = UIActivityViewController(activityItems: [url], applicationActivities: nil)
            if let web = webView {
                // iPad shows the share sheet as a popover, which needs an anchor.
                sheet.popoverPresentationController?.sourceView = web
                sheet.popoverPresentationController?.sourceRect = CGRect(x: web.bounds.midX, y: web.bounds.midY, width: 1, height: 1)
                sheet.popoverPresentationController?.permittedArrowDirections = []
            }
            topController()?.present(sheet, animated: true)
        }

        // No internet on the very first launch: offer to try again.
        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            let alert = UIAlertController(
                title: "Can't load Word Pets",
                message: "The first time it opens, Word Pets needs the internet. Check the Wi-Fi, then try again.",
                preferredStyle: .alert)
            alert.addAction(UIAlertAction(title: "Try again", style: .default) { _ in
                webView.load(URLRequest(url: GameView.home))
            })
            topController()?.present(alert, animated: true)
        }

        // If the game's process stops (for example low memory), reload it.
        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
            webView.reload()
        }

        private func topController() -> UIViewController? {
            var top = webView?.window?.rootViewController
            while let presented = top?.presentedViewController { top = presented }
            return top
        }
    }
}
