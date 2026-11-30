(() => {
  let allowLeave = false;

  // Inject confirmation modal styles + HTML
  const style = document.createElement('style');
  style.textContent = `
    #swiplay-leave-modal {
      position: fixed; inset: 0; z-index: 9999; display: none;
      align-items: center; justify-content: center; padding: 20px;
      background: rgba(8, 10, 16, 0.88); backdrop-filter: blur(10px);
      font-family: 'Inter', sans-serif; color: #fff; text-align: center;
    }
    #swiplay-leave-modal.show { display: flex; }
    .slm-card {
      background: rgba(22, 26, 43, 0.92); border: 1px solid rgba(255,255,255,0.12);
      border-radius: 20px; padding: 24px; width: 100%; max-width: 320px;
      box-shadow: 0 16px 40px rgba(0,0,0,0.6);
    }
    .slm-card h3 { font-size: 1.35rem; font-weight: 900; margin-bottom: 8px; }
    .slm-card p { font-size: 0.88rem; color: #8f96a3; margin-bottom: 20px; }
    .slm-btns { display: flex; gap: 10px; }
    .slm-btn {
      flex: 1; padding: 12px; border-radius: 14px; font-weight: 800;
      font-size: 0.9rem; border: none; cursor: pointer;
    }
    .slm-stay { background: #00ff66; color: #000; }
    .slm-quit { background: rgba(255, 0, 85, 0.18); color: #ff0055; border: 1px solid rgba(255, 0, 85, 0.4); }
  `;
  document.head.appendChild(style);

  const modal = document.createElement('div');
  modal.id = 'swiplay-leave-modal';
  modal.innerHTML = `
    <div class="slm-card">
      <h3>Leave Match?</h3>
      <p>Your current game progress will be lost.</p>
      <div class="slm-btns">
        <button class="slm-btn slm-stay" id="slm-stay">Stay</button>
        <button class="slm-btn slm-quit" id="slm-quit">Leave</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  let targetUrl = 'index.html';

  function openLeaveModal(url) {
    targetUrl = url || 'index.html';
    modal.classList.add('show');
  }

  document.getElementById('slm-stay').onclick = () => {
    modal.classList.remove('show');
  };

  document.getElementById('slm-quit').onclick = () => {
    allowLeave = true;
    location.href = targetUrl;
  };

  // Push a history entry so pressing Back triggers popstate instead of leaving
  history.pushState({ swiplayGuard: true }, '', location.href);

  window.addEventListener('popstate', () => {
    if (allowLeave) return;

    // 1. If match chat is open, just close chat and stay in the game
    const chatPanel = document.getElementById('chat-panel');
    if (chatPanel && chatPanel.classList.contains('open')) {
      chatPanel.classList.remove('open');
      history.pushState({ swiplayGuard: true }, '', location.href);
      return;
    }

    // 2. Otherwise, block back navigation and ask to confirm
    history.pushState({ swiplayGuard: true }, '', location.href);
    openLeaveModal('index.html');
  });

  // Intercept top-bar "← Leave" links so they also ask before quitting
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href="index.html"]');
    if (link && !allowLeave) {
      e.preventDefault();
      openLeaveModal(link.getAttribute('href'));
    }
  });

  // Warn on browser tab close / refresh
  window.addEventListener('beforeunload', (e) => {
    if (!allowLeave) {
      e.preventDefault();
      e.returnValue = '';
    }
  });
})();
