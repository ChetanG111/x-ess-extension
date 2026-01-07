import './style.css'

const app = document.querySelector('#app');

// Icons
function getChevronRightIcon() {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" style="width: 20px; height: 20px; color: inherit; fill: currentColor;"><g><path d="M10.59 12L4.54 5.96l1.42-1.42L13.41 12l-7.45 7.46-1.42-1.42L10.59 12z"></path></g></svg>`;
}

function getChevronLeftIcon() {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" style="width: 20px; height: 20px; color: inherit; fill: currentColor;"><g><path d="M13.41 12l6.05 6.04-1.42 1.42L10.59 12l7.45-7.46 1.42 1.42L13.41 12z"></path></g></svg>`;
}

function getPlusIcon() {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" style="width: 20px; height: 20px; color: inherit; fill: currentColor;"><g><path d="M11 11V5h2v6h6v2h-6v6h-2v-6H5v-2h6z"></path></g></svg>`;
}

function getArrowTopRightIcon() {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" style="width: 18px; height: 18px; color: #71767b; fill: currentColor;"><path d="M6.4 18L5 16.6 14.6 7H6V5h12v12h-2V8.4z"></path></svg>`;
}

// Initial HTML Layout
app.innerHTML = `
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

// DOM Elements
const toggleBtn = app.querySelector('#toggle');
const tabs = app.querySelectorAll('.tab');
const mainView = app.querySelector('#main-view');

// State
let isCollapsed = false;
let currentTab = 'watch';

// Data Store
let replyCards = [
  {
    id: '1',
    title: "Tech News Today",
    tag: "Small",
    time: "2h",
    text: "Exciting news! Our latest product launch has been a huge success..."
  }
];

let watchSections = [
  {
    label: 'Small',
    items: ['TechNewsToday', 'GadgetGeek', 'InnovateNow', 'FutureTech']
  },
  {
    label: 'Mid',
    items: ['TechCrunch', 'Wired', 'TheVerge', 'Engadget']
  },
  {
    label: 'Big',
    items: ['Elon Musk', 'Bill Gates', 'Jeff Bezos']
  }
];

// Methods to modify state
window.addReplyCard = (card) => {
  replyCards.unshift(card);
  if (currentTab === 'reply') renderView();
};

window.updateReplyCard = (id, newText) => {
  const card = replyCards.find(c => c.id === id);
  if (card) {
    card.text = newText;
    if (currentTab === 'reply') renderView();
  }
};

// Render Functions
function getReplyHTML() {
  return `
      <div class="reply-view">
          <h2 class="reply-title">Reply</h2>
          ${replyCards.map(card => `
              <div class="card" data-id="${card.id}">
                  <div class="card-header">
                      <div class="card-header-top">
                          <span class="card-title">${card.title}</span>
                          <span class="badge">${card.tag}</span>
                      </div>
                      <span class="card-time">${card.time} ago</span>
                  </div>
                  <div class="reply-arrow">${getArrowTopRightIcon()}</div>
                  <div class="card-body">
                      ${card.text}
                  </div>
                  <div class="card-actions">
                      <button class="action-btn primary btn-draft" data-id="${card.id}">ESS Draft</button>
                      <button class="action-btn secondary btn-copy">Copy Prompt</button>
                  </div>
              </div>
          `).join('')}
      </div>
  `;
}

function getWatchHTML() {
  return `
    <div class="watch-view">
        <h2 class="watch-title">Watch</h2>
        ${watchSections.map(section => `
            <div>
                <div class="watch-section-header">
                     <span class="watch-section-label">${section.label}</span>
                </div>
                <div class="watch-list">
                    ${section.items.map(name => `
                        <div class="watch-item">
                            <span class="watch-name">${name}</span>
                            <div class="watch-controls">
                                <input type="checkbox" class="toggle-switch" checked>
                                <div class="watch-arrow">${getChevronRightIcon()}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <button class="add-btn">
                     ${getPlusIcon()}
                </button>
            </div>
        `).join('')}
    </div>
  `;
}

function renderView() {
  if (currentTab === 'watch') {
    mainView.innerHTML = getWatchHTML();
    attachWatchListeners();
  } else if (currentTab === 'reply') {
    mainView.innerHTML = getReplyHTML();
    attachReplyListeners();
  }
}

function attachReplyListeners() {
  mainView.querySelectorAll('.btn-draft').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.dataset.id;
      window.parent.postMessage({ type: 'REQUEST_DRAFT', id }, '*');
      e.target.textContent = "Drafting...";
      e.target.disabled = true;
    });
  });
}

function attachWatchListeners() {
  mainView.querySelectorAll('.watch-item').forEach(item => {
    item.addEventListener('click', (e) => {
      const checkbox = item.querySelector('.toggle-switch');

      // If clicked directly on the checkbox, avoid double-toggle
      if (e.target === checkbox) {
        // Checkbox handles its own state change
        handleWatchToggle(item, checkbox.checked);
        return;
      }

      // Toggle check state programmatically
      checkbox.checked = !checkbox.checked;
      handleWatchToggle(item, checkbox.checked);
    });
  });
}

function handleWatchToggle(itemDOM, isChecked) {
  const name = itemDOM.querySelector('.watch-name').textContent;
  // Log/Notify Parent
  window.parent.postMessage({ type: 'TOGGLE_WATCH', payload: { name, isChecked } }, '*');
}


// Event Listeners (UI Internal)
toggleBtn.addEventListener('click', () => {
  isCollapsed = !isCollapsed;
  app.classList.toggle('collapsed', isCollapsed);
  toggleBtn.innerHTML = isCollapsed ? getChevronLeftIcon() : getChevronRightIcon();

  window.parent.postMessage({ type: 'RESIZE_SIDEBAR', isCollapsed }, '*');
});

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    currentTab = tab.dataset.tab;
    renderView();
  });
});

window.addEventListener('message', (event) => {
  const { type, payload } = event.data;

  if (type === 'ADD_CARD') {
    const newCard = {
      id: payload.id || Date.now().toString(),
      title: payload.title || "New Reply",
      tag: payload.tag || "Gen",
      time: payload.time || "Now",
      text: payload.text || ""
    };
    addReplyCard(newCard);
  }
  else if (type === 'UPDATE_CARD_TEXT') {
    updateReplyCard(payload.id, payload.text);
  }
});

// Init
renderView();
