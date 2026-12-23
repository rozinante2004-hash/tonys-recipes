// WebKit in an app has no printing of its own: the page's window.print() opens the phone's print window.
window.print = function () { webkit.messageHandlers.mknPrint.postMessage(1); };
