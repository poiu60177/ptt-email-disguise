// popup.js — 讀寫 chrome.storage.sync，控制開關和夜間模式

const togglePlugin = document.getElementById('toggle-plugin');
const toggleDark   = document.getElementById('toggle-dark');
const statusDot    = document.getElementById('status-dot');
const pluginDesc   = document.getElementById('plugin-desc');

// 讀取現有設定
chrome.storage.sync.get({ pluginEnabled: true, darkMode: false }, (settings) => {
  togglePlugin.checked = settings.pluginEnabled;
  toggleDark.checked   = settings.darkMode;
  applyPopupDark(settings.darkMode);
  updateStatusDot(settings.pluginEnabled);
});

togglePlugin.addEventListener('change', () => {
  const enabled = togglePlugin.checked;
  chrome.storage.sync.set({ pluginEnabled: enabled });
  updateStatusDot(enabled);
});

toggleDark.addEventListener('change', () => {
  const dark = toggleDark.checked;
  chrome.storage.sync.set({ darkMode: dark });
  applyPopupDark(dark);
});

function updateStatusDot(enabled) {
  statusDot.className = 'status-dot' + (enabled ? '' : ' off');
  pluginDesc.textContent = enabled ? '偽裝模式已啟用' : '偽裝模式已關閉';
}

function applyPopupDark(dark) {
  document.body.classList.toggle('dark', dark);
}
