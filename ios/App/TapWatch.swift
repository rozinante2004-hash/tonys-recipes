#if DEBUG
import WebKit

/// For the tests by taps only (never in a store build): the page writes on itself what became of each tap, where the test
/// can read it — which events came, and to what.
@MainActor
enum TapWatch {
    static let script = WKUserScript(source: """
        (function () {
          var got = [], box = null;
          ['touchstart', 'touchend', 'touchcancel', 'pointercancel', 'mousemove', 'mousedown', 'mouseup', 'click'].forEach(function (name) {
            document.addEventListener(name, function (e) {
              var t = e.target;
              got.push(name + '>' + String(t.id || t.className || t.tagName).slice(0, 20));
            }, true);
          });
          setInterval(function () {      // longer than what an iPhone watches for after a tap
            if (!got.length || !document.body) return;
            if (!box) {
              box = document.createElement('div');
              box.style.cssText = 'position:fixed;left:0;right:0;top:54px;z-index:99999;font:9px monospace;color:#000;background:#ff0;pointer-events:none';
              document.body.appendChild(box);
            }
            box.textContent = 'TAPS ' + got.splice(0).join(' ');
          }, 1500);
        })();
        """, injectionTime: .atDocumentStart, forMainFrameOnly: true)
}
#endif
