// ============================================================
// Button Unlocker - Content Script
// ============================================================

let isEnabled = true;
let unlockCount = 0;
let observer = null;
let intervalId = null;

// Injeta os estilos de notificação na página
function injectStyles() {
  if (document.getElementById('bu-styles')) return;
  const style = document.createElement('style');
  style.id = 'bu-styles';
  style.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap');

    #bu-toast-container {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 999999;
      display: flex;
      flex-direction: column;
      gap: 10px;
      pointer-events: none;
    }

    .bu-toast {
      display: flex;
      align-items: center;
      gap: 12px;
      background: #0d0d0d;
      border: 1px solid #00ff9d33;
      border-left: 3px solid #00ff9d;
      color: #e0e0e0;
      font-family: 'Space Mono', monospace;
      font-size: 12px;
      padding: 12px 16px;
      border-radius: 6px;
      box-shadow: 0 0 20px #00ff9d22, 0 4px 24px rgba(0,0,0,0.6);
      min-width: 260px;
      max-width: 340px;
      animation: bu-slide-in 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
      pointer-events: auto;
      backdrop-filter: blur(12px);
    }

    .bu-toast.fade-out {
      animation: bu-slide-out 0.3s ease forwards;
    }

    .bu-toast-icon {
      width: 28px;
      height: 28px;
      background: #00ff9d18;
      border: 1px solid #00ff9d55;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      font-size: 13px;
    }

    .bu-toast-content {
      flex: 1;
    }

    .bu-toast-title {
      color: #00ff9d;
      font-weight: 700;
      font-size: 11px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-bottom: 2px;
    }

    .bu-toast-body {
      color: #aaa;
      font-size: 11px;
      line-height: 1.4;
    }

    .bu-toast-count {
      font-size: 18px;
      font-weight: 700;
      color: #00ff9d;
      font-family: 'Space Mono', monospace;
    }

    .bu-pulse {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #00ff9d;
      animation: bu-pulse-anim 1.5s ease infinite;
      flex-shrink: 0;
    }

    @keyframes bu-slide-in {
      from { opacity: 0; transform: translateX(60px) scale(0.9); }
      to   { opacity: 1; transform: translateX(0) scale(1); }
    }

    @keyframes bu-slide-out {
      from { opacity: 1; transform: translateX(0) scale(1); }
      to   { opacity: 0; transform: translateX(60px) scale(0.9); }
    }

    @keyframes bu-pulse-anim {
      0%, 100% { opacity: 1; transform: scale(1); }
      50%       { opacity: 0.4; transform: scale(0.7); }
    }
  `;
  document.head.appendChild(style);
}

// Cria o container de toasts
function getToastContainer() {
  let container = document.getElementById('bu-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'bu-toast-container';
    document.body.appendChild(container);
  }
  return container;
}

// Mostra uma notificação toast
function showToast(title, body, count) {
  injectStyles();
  const container = getToastContainer();

  const toast = document.createElement('div');
  toast.className = 'bu-toast';
  toast.innerHTML = `
    <div class="bu-toast-icon">🔓</div>
    <div class="bu-toast-content">
      <div class="bu-toast-title">${title}</div>
      <div class="bu-toast-body">${body}</div>
    </div>
    ${count !== undefined ? `<div class="bu-toast-count">#${count}</div>` : ''}
    <div class="bu-pulse"></div>
  `;

  container.appendChild(toast);

  // Remove após 3.5s
  setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => toast.remove(), 350);
  }, 3500);
}

// Lógica de desbloqueio
function unlockSendButton() {
  if (!isEnabled) return;

  const button = document.getElementById('composer-submit-button');
  if (button && button.hasAttribute('disabled')) {
    button.removeAttribute('disabled');
    unlockCount++;

    showToast(
      'BOTÃO DESBLOQUEADO',
      `ID: <b style="color:#fff">composer-submit-button</b><br>Encontrado e desbloqueado com sucesso`,
      unlockCount
    );

    // Notifica o popup
    chrome.runtime.sendMessage({
      type: 'UNLOCK_EVENT',
      count: unlockCount,
      timestamp: Date.now()
    }).catch(() => {});
  }
}

// Inicia o observador de DOM
function startObserver() {
  if (observer) return;
  observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === 'childList' || mutation.type === 'attributes') {
        unlockSendButton();
        break;
      }
    }
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['disabled']
  });
}

// Para o observador
function stopObserver() {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

// Ativa a extensão
function enable() {
  isEnabled = true;
  unlockSendButton();
  startObserver();
  if (!intervalId) {
    intervalId = setInterval(unlockSendButton, 500);
  }
}

// Desativa a extensão
function disable() {
  isEnabled = false;
  stopObserver();
  showToast('EXTENSÃO PAUSADA', 'O monitoramento foi desativado', undefined);
}

// Escuta mensagens do popup
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === 'SET_STATE') {
    if (msg.enabled) {
      enable();
    } else {
      disable();
    }
    sendResponse({ ok: true });
  }
  if (msg.type === 'GET_STATE') {
    sendResponse({ enabled: isEnabled, count: unlockCount });
  }
});

// Carrega estado salvo
chrome.storage.local.get(['enabled'], (result) => {
  isEnabled = result.enabled !== false;
  if (isEnabled) {
    enable();
  }
});

// ── Intercepta Enter para acionar o botão ──────────────────
document.addEventListener('keydown', (e) => {
  if (!isEnabled) return;
  if (e.key !== 'Enter') return;

  // Ignora shift+enter (quebra de linha)
  if (e.shiftKey) return;

  const button = document.getElementById('composer-submit-button');
  if (button) {
    e.preventDefault();
    e.stopPropagation();
    button.removeAttribute('disabled');
    button.click();
  }
}, true); // true = capture phase, roda antes dos listeners da página