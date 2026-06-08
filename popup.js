// ============================================================
// Button Unlocker - Popup Script
// ============================================================

const toggle      = document.getElementById('mainToggle');
const toggleLabel = document.getElementById('toggleLabel');
const toggleSub   = document.getElementById('toggleSub');
const countVal    = document.getElementById('countVal');
const statusVal   = document.getElementById('statusVal');
const statusSub   = document.getElementById('statusSub');
const statusDot   = document.getElementById('statusDot');
const statusBarText = document.getElementById('statusBarText');
const statusBarRight = document.getElementById('statusBarRight');
const targetDot   = document.getElementById('targetDot');
const logList     = document.getElementById('logList');
const logEmpty    = document.getElementById('logEmpty');

let logEntries = [];

// ── Helpers ────────────────────────────────────────────────

function timeStr() {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

function updateUI(enabled, count) {
  toggle.checked = enabled;

  if (enabled) {
    toggleLabel.textContent = 'Monitoramento ativo';
    toggleSub.textContent = 'Observando mutações no DOM';
    statusVal.textContent = 'ON';
    statusVal.className = 'stat-value';
    statusSub.textContent = 'monitorando';
    statusDot.className = 'status-dot on';
    statusBarText.textContent = 'ATIVO — aguardando botão';
    statusBarText.className = 'status-text on';
    statusBarRight.textContent = 'observer + interval';
    targetDot.style.animationPlayState = 'running';
  } else {
    toggleLabel.textContent = 'Monitoramento pausado';
    toggleSub.textContent = 'Clique para reativar';
    statusVal.textContent = 'OFF';
    statusVal.className = 'stat-value inactive';
    statusSub.textContent = 'inativo';
    statusDot.className = 'status-dot off';
    statusBarText.textContent = 'PAUSADO';
    statusBarText.className = 'status-text off';
    statusBarRight.textContent = '—';
    targetDot.style.animationPlayState = 'paused';
    targetDot.style.opacity = '0.3';
  }

  if (enabled) targetDot.style.opacity = '';

  const prev = parseInt(countVal.textContent);
  countVal.textContent = count;
  if (count !== prev && count > 0) {
    countVal.classList.remove('flash');
    void countVal.offsetWidth;
    countVal.classList.add('flash');
  }
}

function addLogEntry(text) {
  if (logEmpty) logEmpty.style.display = 'none';

  const item = document.createElement('div');
  item.className = 'log-item';
  item.innerHTML = `
    <div class="log-dot"></div>
    <div class="log-time">${timeStr()}</div>
    <div>${text}</div>
  `;
  logList.prepend(item);

  logEntries.unshift({ time: timeStr(), text });
  if (logEntries.length > 10) {
    logEntries.pop();
    const items = logList.querySelectorAll('.log-item');
    if (items.length > 10) items[items.length - 1].remove();
  }
}

// ── Load current state from content script ─────────────────

function loadState() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs[0]) return;
    chrome.tabs.sendMessage(tabs[0].id, { type: 'GET_STATE' }, (resp) => {
      if (chrome.runtime.lastError || !resp) {
        updateUI(false, 0);
        return;
      }
      updateUI(resp.enabled, resp.count);
    });
  });
}

// ── Toggle change ────────────────────────────────────────── 

toggle.addEventListener('change', () => {
  const enabled = toggle.checked;

  chrome.storage.local.set({ enabled });

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs[0]) return;
    chrome.tabs.sendMessage(tabs[0].id, { type: 'SET_STATE', enabled }, () => {
      if (chrome.runtime.lastError) return;
      loadState();
      addLogEntry(enabled ? 'Monitoramento ativado' : 'Monitoramento pausado');
    });
  });
});

// ── Listen for unlock events from content script ────────────

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'UNLOCK_EVENT') {
    updateUI(true, msg.count);
    addLogEntry(`#${msg.count} — botão desbloqueado`);
  }
});

// ── Init ────────────────────────────────────────────────────

loadState();
