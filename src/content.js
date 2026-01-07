
(function () {
    'use strict';

    const SIDEBAR_ID = 'x-ess-sidebar-host';

    function init() {
        if (document.getElementById(SIDEBAR_ID)) return;

        const host = document.createElement('div');
        host.id = SIDEBAR_ID;
        document.body.appendChild(host);

        const shadow = host.attachShadow({ mode: 'open' });

        // Styles
        const style = document.createElement('style');
        style.textContent = `
      :host {
        position: fixed;
        top: 0;
        right: 0;
        height: 100vh;
        z-index: 2147483647; /* Max z-index */
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      }
      
      .sidebar {
        height: 100%;
        background-color: #000000;
        color: #e7e9ea;
        border-left: 1px solid #2f3336;
        display: flex;
        flex-direction: column;
        width: 425px;
        transition: width 0.2s ease-in-out;
        box-shadow: -2px 0 10px rgba(0,0,0,0.5);
      }
      
      .sidebar.collapsed {
        width: 50px;
      }
      
      /* Hide elements when collapsed */
      .sidebar.collapsed .header-text,
      .sidebar.collapsed .tab-text,
      .sidebar.collapsed .main-content {
        display: none;
      }
      
      /* Header */
      .header {
        height: 53px; /* Mimic X header height approx */
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 16px;
        border-bottom: 1px solid #2f3336;
        font-weight: 700;
        font-size: 18px;
        white-space: nowrap;
        overflow: hidden;
      }
      
      .sidebar.collapsed .header {
        padding: 0;
        justify-content: center;
      }

      .toggle-btn {
        background: none;
        border: none;
        color: #e7e9ea;
        cursor: pointer;
        padding: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 9999px;
      }
      
      .toggle-btn:hover {
        background-color: #181818;
      }

      /* Main Content */
      .main-content {
        flex: 1;
        padding: 16px;
        overflow-y: auto;
      }
      
      .placeholder-text {
        color: #71767b;
        text-align: center;
        margin-top: 40px;
        font-size: 14px;
      }

      /* Footer / Tabs */
      .footer {
        height: 53px;
        border-top: 1px solid #2f3336;
        display: flex;
      }
      
      .sidebar.collapsed .footer {
        flex-direction: column;
        height: auto;
        border-top: none;
      }
      
      .tab {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: #71767b;
        transition: background-color 0.2s;
        font-weight: 500;
        font-size: 15px;
      }
      
      .sidebar.collapsed .tab {
        padding: 16px 0;
        border-bottom: 1px solid #2f3336;
      }
      
      .tab:hover {
        background-color: rgba(231, 233, 234, 0.1);
      }
      
      .tab.active {
        color: #e7e9ea;
        position: relative;
      }
      
      /* Active indicator line */
      .tab.active::after {
        content: '';
        position: absolute;
        bottom: 0;
        width: 56px;
        height: 4px;
        background-color: #1d9bf0;
        border-radius: 9999px;
      }
      
      .sidebar.collapsed .tab.active::after {
        width: 4px;
        height: 20px;
        right: 0;
        bottom: auto;
      }
      
      /* Icons placeholders */
      .tab-icon-collapsed { display: none; }
      .sidebar.collapsed .tab-icon-collapsed { display: block; font-weight: 700; font-size: 18px; }

      .icon {
        width: 20px;
        height: 20px;
        background-color: currentColor;
        mask-size: contain;
        mask-repeat: no-repeat;
        mask-position: center;
        -webkit-mask-size: contain;
        -webkit-mask-repeat: no-repeat;
        -webkit-mask-position: center;
        display: inline-block;
      }
      
      /* Simple SVG placeholders via mask was complex without external assets, using simplified shapes or emoji for now if needed, or simple SVGs inline */
    `;

        // HTML Structure
        const container = document.createElement('div');
        container.className = 'sidebar';

        container.innerHTML = `
      <div class="header">
        <span class="header-text">X-ESS</span>
        <button class="toggle-btn" id="toggle">
          ${getChevronRightIcon()}
        </button>
      </div>
      
      <div class="main-content" id="main-view">
        <div class="placeholder-text">Select a tab to view content</div>
      </div>
      
      <div class="footer">
        <div class="tab active" data-tab="watch">
          <span class="tab-text">Watch</span>
          <span class="tab-icon-collapsed">W</span>
        </div>
        <div class="tab" data-tab="reply">
          <span class="tab-text">Reply</span>
          <span class="tab-icon-collapsed">R</span>
        </div>
      </div>
    `;

        shadow.appendChild(style);
        shadow.appendChild(container);

        // Logic
        const toggleBtn = container.querySelector('#toggle');
        const tabs = container.querySelectorAll('.tab');
        const mainView = container.querySelector('#main-view');

        // Toggle Collapse
        let isCollapsed = false;
        toggleBtn.addEventListener('click', () => {
            isCollapsed = !isCollapsed;
            container.classList.toggle('collapsed', isCollapsed);
            toggleBtn.innerHTML = isCollapsed ? getChevronLeftIcon() : getChevronRightIcon();
        });

        // Tab Switching
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                const tabName = tab.dataset.tab;
                updateView(tabName);
            });
        });

        function updateView(tabName) {
            if (tabName === 'watch') {
                mainView.innerHTML = '<div class="placeholder-text">Watch View Active</div>';
            } else if (tabName === 'reply') {
                mainView.innerHTML = '<div class="placeholder-text">Reply View Active</div>';
            }
        }

        // Initial View
        updateView('watch');
    }

    // Helpers for Icons (Inline SVG strings)
    function getChevronRightIcon() {
        return `<svg viewBox="0 0 24 24" aria-hidden="true" style="width: 20px; height: 20px; color: inherit; fill: currentColor;"><g><path d="M10.59 12L4.54 5.96l1.42-1.42L13.41 12l-7.45 7.46-1.42-1.42L10.59 12z"></path></g></svg>`;
    }

    function getChevronLeftIcon() {
        return `<svg viewBox="0 0 24 24" aria-hidden="true" style="width: 20px; height: 20px; color: inherit; fill: currentColor;"><g><path d="M13.41 12l6.05 6.04-1.42 1.42L10.59 12l7.45-7.46 1.42 1.42L13.41 12z"></path></g></svg>`;
    }

    // Observer to handle reappearing if removed (though standard injection usually sticks on body)
    // X.com usually doesn't wipe body content, but we can play safe.
    const observer = new MutationObserver(() => {
        if (!document.getElementById(SIDEBAR_ID)) {
            init();
        }
    });

    observer.observe(document.body, { childList: true });

    // Initial Run
    if (document.body) {
        init();
    } else {
        document.addEventListener('DOMContentLoaded', init);
    }

})();
