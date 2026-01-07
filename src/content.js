
(function () {
  'use strict';

  const SIDEBAR_ID = 'x-ess-sidebar-host';
  const DEV_URL = 'http://localhost:5173';

  function init() {
    if (document.getElementById(SIDEBAR_ID)) return;

    const host = document.createElement('div');
    host.id = SIDEBAR_ID;
    document.body.appendChild(host);

    const shadow = host.attachShadow({ mode: 'open' });

    // Container for Iframe
    const container = document.createElement('div');
    container.style.cssText = `
            position: fixed;
            top: 0;
            right: 0;
            height: 100vh;
            width: 425px; /* Default width */
            z-index: 2147483647;
            border: none;
            box-shadow: -2px 0 10px rgba(0,0,0,0.5);
            transition: width 0.2s ease-in-out;
            background: #000000;
        `;

    const iframe = document.createElement('iframe');
    iframe.src = DEV_URL;
    iframe.style.cssText = `
            width: 100%;
            height: 100%;
            border: none;
            display: block;
        `;

    container.appendChild(iframe);
    shadow.appendChild(container); // host -> shadow -> container -> iframe

    // Optional: Listen for messages from iframe to handle resizing (collapse/expand)
    window.addEventListener('message', (event) => {
      // Security check: ensure message is from our dev server
      if (event.origin !== "http://localhost:5173") return;

      if (event.data.type === 'RESIZE_SIDEBAR') {
        container.style.width = event.data.isCollapsed ? '50px' : '425px';
      }
    });
  }

  // Observer to handle reappearing
  const observer = new MutationObserver(() => {
    if (!document.getElementById(SIDEBAR_ID)) {
      init();
    }
  });

  observer.observe(document.body, { childList: true });

  if (document.body) {
    init();
  } else {
    document.addEventListener('DOMContentLoaded', init);
  }

})();
