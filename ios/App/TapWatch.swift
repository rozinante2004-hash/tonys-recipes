#if DEBUG
import WebKit

/// For the tests by taps only (never in a store build): the page writes on itself what became of each tap, where the test
/// can read it — which events came, and to what.
@MainActor
enum TapWatch {
    static let script = WKUserScript(source: """
        (function () {
          var got = [], box = null, down = 0, known = {};
          // what changed on the page within half a second of the finger
          new MutationObserver(function (all) {
            if (!down || performance.now() - down > 500) return;
            all.forEach(function (m) {
              var t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
              if (!t || t === box) return;
              var what = (m.attributeName || m.type) + '>' + String(t.id || t.className || t.tagName).slice(0, 20);
              if (known[what]) return;
              known[what] = 1;
              var s = getComputedStyle(t), seen = t.getClientRects().length && s.visibility !== 'hidden';
              got.push('[' + Math.round(performance.now() - down) + (seen ? ' SEEN ' : ' hidden ') + what + ']');
            });
          }).observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
          ['touchstart', 'touchend', 'touchcancel', 'pointercancel', 'mousemove', 'mousedown', 'mouseup', 'click'].forEach(function (name) {
            document.addEventListener(name, function (e) {
              var t = e.target;
              if (name === 'touchstart') { down = performance.now(); known = {}; }
              got.push(name + (/^touch/.test(name) ? '@' + Math.round(performance.now()) : '') + '>' + String(t.id || t.className || t.tagName).slice(0, 20));
            }, true);
          });
          var beat = performance.now();
          setInterval(function () {      // the page was busy with something else: a gap between two of these
            var now = performance.now();
            if (now - beat > 300) got.push('{busy ' + Math.round(now - beat - 100) + '@' + Math.round(now) + '}');
            beat = now;
          }, 100);
          addEventListener('load', function () { got.push('{loaded@' + Math.round(performance.now()) + '}'); });
          setInterval(function () {      // longer than what an iPhone watches for after a tap
            if (!got.length || !document.body) return;
            if (!box) {
              box = document.createElement('div');
              box.style.cssText = 'position:fixed;left:0;right:0;top:54px;z-index:99999;font:9px monospace;color:#000;background:#ff0;pointer-events:none';
              document.body.appendChild(box);
            }
            box.textContent = 'TAPS ' + got.splice(0).slice(0, 40).join(' ');
          }, 1500);
        })();
        """, injectionTime: .atDocumentStart, forMainFrameOnly: true)

    /// To compare: every button told that a tap on it is a tap, not the first half of a double tap.
    static let plainTaps = WKUserScript(source: """
        document.head.appendChild(document.createElement('style')).textContent = 'button { touch-action: manipulation }';
        """, injectionTime: .atDocumentEnd, forMainFrameOnly: true)
}
#endif
