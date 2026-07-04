/**
 * KOTECH - App Entry Point
 * Initializes the app, sets up global namespace, and boots the router
 */

// ── Pages namespace ──
window.Pages = window.Pages || {};

// ── Bootstrap ──
(async function init() {
  // Apply stored theme immediately to avoid flash
  Utils.applyStoredTheme();

  // Initialize IndexedDB
  try {
    await KotechDB.init();
  } catch (e) {
    console.error('DB init failed:', e);
    document.getElementById('app').innerHTML = `
      <div style="text-align:center;padding:100px 20px;font-family:Inter,sans-serif;">
        <h2 style="color:#e63535;">⚠️ Database Error</h2>
        <p style="color:#888;margin-top:12px;">Failed to initialize local storage. Please allow storage access and refresh.</p>
        <button onclick="location.reload()" style="margin-top:20px;padding:10px 24px;background:#e63535;color:white;border:none;border-radius:10px;cursor:pointer;font-size:1rem;">Refresh Page</button>
      </div>`;
    return;
  }

  // ── Close modals on overlay click ──
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.add('hidden');
        // Stop any QR scanner
        if (overlay.id === 'qr-scanner-modal') {
          QRManager.stopScanner();
        }
      }
    });
  });

  // ── Keyboard shortcuts ──
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      // Close topmost modal
      const modals = document.querySelectorAll('.modal-overlay:not(.hidden)');
      if (modals.length) {
        const last = modals[modals.length - 1];
        last.classList.add('hidden');
        if (last.id === 'qr-scanner-modal') QRManager.stopScanner();
        // Remove any temp modals
        document.querySelectorAll('[id^="temp-"]').forEach(m => m.remove());
      }
    }
  });

  // ── Route to initial page ──
  const session = Auth.getSession();

  if (session) {
    if (session.role === 'teacher') {
      Router.navigate('teacher-dashboard');
    } else {
      Router.navigate('student-dashboard');
    }
  } else {
    Router.navigate('landing');
  }
})();
