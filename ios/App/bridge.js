// What the page finds when it runs inside the iPhone app (put in by the app before the page's own code runs; the page's
// side is `iosApp()` in index.html). Nothing here is secret, and the app answers only this copy's own site.
(function () {
  if (window.mknApp || !window.webkit || !webkit.messageHandlers || !webkit.messageHandlers.mkn) return;
  var app = __MKN_APP__;
  app.call = function (name, data) { return webkit.messageHandlers.mkn.postMessage({ name: name, data: data || {} }); };
  Object.defineProperty(window, 'mknApp', { value: app });

  // The page behaves as it does when opened from the Home Screen: no address bar, no offer to install it.
  try { Object.defineProperty(navigator, 'standalone', { value: true, configurable: true }); } catch (e) {}

  // The launch picture goes once there is a page to see.
  document.addEventListener('DOMContentLoaded', function () { requestAnimationFrame(function () { app.call('shown'); }); });

  // "Keep the screen on" (an open recipe, a long import) is the phone's own here: the web's refuses until the person has
  // tapped something, and an import of a shared link begins by itself. The same in every other way, so the page's own code
  // needs no other: let go when the app is left, and the lock says so.
  var held = [];
  var wake = { request: function () {
    if (document.visibilityState !== 'visible') return Promise.reject(new DOMException('The app is not on the screen', 'NotAllowedError'));
    var lock = new EventTarget();
    lock.type = 'screen'; lock.released = false;
    lock.release = function () {
      if (lock.released) return Promise.resolve();
      lock.released = true; held.splice(held.indexOf(lock), 1);
      lock.dispatchEvent(new Event('release'));
      return app.call('awake', { on: held.length > 0 }).then(function () {});
    };
    held.push(lock);
    return app.call('awake', { on: true }).then(function () { return lock; });
  } };
  try { Object.defineProperty(navigator, 'wakeLock', { value: wake, configurable: true }); } catch (e) {}
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') held.slice().forEach(function (lock) { lock.release(); });
  });

  // Another site opens over the app (or in its own app, if the phone has it), not in place of it. The page gets
  // something to hold, or it would think a pop-up was blocked and ask again.
  var openHere = window.open;
  window.open = function (address) {
    var url = null;
    try { url = address ? new URL(address, location.href) : null; } catch (e) {}
    if (!url || url.origin === location.origin || /^(about|blob|data):$/.test(url.protocol)) return openHere.apply(window, arguments);
    app.call('open', { url: url.href });
    return { closed: false, opener: null, location: {}, close: function () { this.closed = true; }, focus: function () {}, blur: function () {}, postMessage: function () {} };
  };
})();
