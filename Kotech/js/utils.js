/**
 * KOTECH - Utility Functions
 */

const Utils = {
  /* ── Toast Notifications ── */
  toast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icons = { success: '<span class="material-symbols-outlined">check_circle</span>', error: '<span class="material-symbols-outlined">cancel</span>', warning: '<span class="material-symbols-outlined">warning</span>', info: '<span class="material-symbols-outlined">info</span>' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || '<span class="material-symbols-outlined">info</span>'}</span>
      <span class="toast-msg">${message}</span>
      <div class="toast-progress"></div>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 350);
    }, duration);
  },

  /* ── Format file size ── */
  formatSize(bytes) {
    if (!bytes || bytes === 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
  },

  /* ── Format date ── */
  formatDate(isoString) {
    if (!isoString) return '';
    const d = new Date(isoString);
    return d.toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' });
  },

  formatDateTime(isoString) {
    if (!isoString) return '';
    const d = new Date(isoString);
    return d.toLocaleDateString('en-PH', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  },

  /* ── Time ago ── */
  timeAgo(isoString) {
    const d = new Date(isoString);
    const diff = Date.now() - d.getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return this.formatDate(isoString);
  },

  /* ── Generate unique token ── */
  generateToken() {
    return 'kt_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
  },

  /* ── Get file type emoji ── */
  getFileEmoji(mimeType, fileName) {
    if (!mimeType && !fileName) return '<span class="material-symbols-outlined">insert_drive_file</span>';
    const ext = fileName ? fileName.split('.').pop().toLowerCase() : '';
    const mime = mimeType || '';

    if (mime.startsWith('image/')) return '<span class="material-symbols-outlined">image</span>';
    if (mime.startsWith('video/')) return '<span class="material-symbols-outlined">movie</span>';
    if (mime.startsWith('audio/')) return '<span class="material-symbols-outlined">music_note</span>';
    if (mime === 'application/pdf') return '<span class="material-symbols-outlined">picture_as_pdf</span>';
    if (mime.includes('word') || ext === 'doc' || ext === 'docx') return '<span class="material-symbols-outlined">description</span>';
    if (mime.includes('excel') || ext === 'xls' || ext === 'xlsx') return '<span class="material-symbols-outlined">table_view</span>';
    if (mime.includes('powerpoint') || ext === 'ppt' || ext === 'pptx') return '<span class="material-symbols-outlined">slideshow</span>';
    if (mime.includes('zip') || mime.includes('rar') || ext === 'zip' || ext === 'rar' || ext === '7z') return '<span class="material-symbols-outlined">folder_zip</span>';
    if (ext === 'exe' || ext === 'msi' || ext === 'apk') return '<span class="material-symbols-outlined">settings</span>';
    if (ext === 'html' || ext === 'css' || ext === 'js' || ext === 'ts') return '<span class="material-symbols-outlined">code</span>';
    if (ext === 'py' || ext === 'java' || ext === 'cpp' || ext === 'c') return '<span class="material-symbols-outlined">terminal</span>';
    if (ext === 'txt' || ext === 'md') return '<span class="material-symbols-outlined">description</span>';
    if (ext === 'game' || ext === 'unity' || ext === 'gbx') return '<span class="material-symbols-outlined">sports_esports</span>';
    return '<span class="material-symbols-outlined">insert_drive_file</span>';
  },

  /* ── Get file category ── */
  getFileCategory(mimeType, fileName) {
    const ext = fileName ? fileName.split('.').pop().toLowerCase() : '';
    const mime = mimeType || '';
    if (mime.startsWith('image/')) return 'image';
    if (mime.startsWith('video/')) return 'video';
    if (mime.startsWith('audio/')) return 'audio';
    if (mime === 'application/pdf') return 'pdf';
    if (['doc','docx','xls','xlsx','ppt','pptx'].includes(ext)) return 'document';
    if (['zip','rar','7z','tar','gz'].includes(ext)) return 'archive';
    if (['exe','msi','apk','ipa'].includes(ext)) return 'app';
    if (['html','css','js','ts','py','java','cpp','c','php','rb'].includes(ext)) return 'code';
    return 'other';
  },

  /* ── Read file as Data URL ── */
  readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => resolve(e.target.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  },

  /* ── Get initials from name ── */
  getInitials(name) {
    if (!name) return '?';
    return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
  },

  /* ── Debounce ── */
  debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  },

  /* ── Sanitize HTML ── */
  sanitize(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  /* ── Deep clone ── */
  clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  },

  /* ── Confirm modal helper ── */
  confirm(message, onConfirm, options = {}) {
    const modal = document.getElementById('delete-confirm-modal');
    const msg   = document.getElementById('delete-confirm-message');
    const titleEl = document.getElementById('delete-confirm-title');
    const confirmBtn = document.getElementById('confirm-delete-btn');
    const cancelBtn  = document.getElementById('cancel-delete-btn');
    const closeBtn   = document.getElementById('close-delete-modal');
    if (!modal) return;

    // Preserve originals so we can restore after
    const originalTitle = titleEl ? titleEl.innerHTML : null;
    const originalConfirmText = confirmBtn ? confirmBtn.textContent : null;
    const originalConfirmClasses = confirmBtn ? confirmBtn.className : null;

    msg.textContent = message;
    if (titleEl) titleEl.innerHTML = options.title ? options.title : (options.icon ? `${options.icon} Confirm` : originalTitle || 'Confirm');
    if (confirmBtn) {
      confirmBtn.textContent = options.confirmText || originalConfirmText || 'Confirm';
      if (options.confirmClass) confirmBtn.className = options.confirmClass;
    }

    modal.classList.remove('hidden');

    const cleanup = () => {
      modal.classList.add('hidden');
      // restore title and button text/classes
      if (titleEl && originalTitle !== null) titleEl.innerHTML = originalTitle;
      if (confirmBtn) {
        const newBtn = confirmBtn.cloneNode(true);
        newBtn.textContent = originalConfirmText;
        newBtn.className = originalConfirmClasses;
        confirmBtn.replaceWith(newBtn);
      }
      if (cancelBtn) cancelBtn.replaceWith(cancelBtn.cloneNode(true));
    };

    document.getElementById('confirm-delete-btn').addEventListener('click', () => {
      onConfirm();
      cleanup();
    }, { once: true });

    document.getElementById('cancel-delete-btn').addEventListener('click', () => cleanup(), { once: true });
    closeBtn.addEventListener('click', () => cleanup(), { once: true });
  },

  /* ── Calculate storage used ── */
  async calcStorageUsed() {
    const files = await KotechDB.getAll(KotechDB.STORES.FILES);
    return files.reduce((acc, f) => acc + (f.size || 0), 0);
  },

  /* ── Total storage (5 GB simulated limit) ── */
  STORAGE_LIMIT: 5 * 1024 * 1024 * 1024, // 5 GB

  /* ── Theme management ── */
  getTheme() {
    return localStorage.getItem('kotech_theme') || 'light';
  },
  setTheme(theme) {
    localStorage.setItem('kotech_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    
    // Re-render modal borders if it is open
    const modal = document.getElementById('global-theme-modal');
    if (modal && !modal.classList.contains('hidden')) {
      modal.querySelectorAll('.theme-card').forEach(c => {
        c.style.border = c.dataset.theme === theme ? '2px solid var(--primary)' : '1px solid var(--border)';
      });
    }

    // Refresh icon in dropdown if any
    const themeIcon = document.getElementById('theme-icon');
    if (themeIcon) {
      themeIcon.textContent = theme.includes('dark') ? 'dark_mode' : 'light_mode';
    }
  },
  toggleTheme() {
    const current = this.getTheme();
    this.setTheme(current === 'light' ? 'dark' : 'light');
    return this.getTheme();
  },
  applyStoredTheme() {
    document.documentElement.setAttribute('data-theme', this.getTheme());
  },
  
  openThemeModal() {
    let modal = document.getElementById('global-theme-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'global-theme-modal';
      modal.className = 'modal-overlay hidden';
      modal.innerHTML = `
        <div class="modal-box" style="padding:0;max-width:500px;">
          <div class="modal-header">
            <h3><span class="material-symbols-outlined">palette</span> Select Theme</h3>
            <button class="btn-icon" onclick="document.getElementById('global-theme-modal').classList.add('hidden')">✕</button>
          </div>
          <div class="modal-body" style="padding:24px;">
            <h4 style="font-size:0.8rem;text-transform:uppercase;color:var(--text-muted);margin-bottom:12px;font-weight:700;">Light Themes</h4>
            <div style="gap:12px;margin-bottom:24px;display:grid;grid-template-columns:repeat(2, 1fr);">
              ${this._renderThemeCard('light', 'Classic Red', 'linear-gradient(135deg, #fff1f1, #ffc5c5)', '#e63535')}
              ${this._renderThemeCard('ocean-light', 'Ocean Breeze', 'linear-gradient(135deg, #f0f7ff, #cce4fc)', '#0284c7')}
              ${this._renderThemeCard('forest-light', 'Forest Green', 'linear-gradient(135deg, #f0fdf4, #bbf7d0)', '#16a34a')}
              ${this._renderThemeCard('amethyst-light', 'Amethyst', 'linear-gradient(135deg, #faf5ff, #e9d5ff)', '#9333ea')}
              ${this._renderThemeCard('sunset-light', 'Sunset Amber', 'linear-gradient(135deg, #fff7ed, #ffedd5)', '#ea580c')}
              ${this._renderThemeCard('slate-light', 'Silver Slate', 'linear-gradient(135deg, #f8fafc, #e2e8f0)', '#475569')}
            </div>
            <h4 style="font-size:0.8rem;text-transform:uppercase;color:var(--text-muted);margin-bottom:12px;font-weight:700;">Dark Themes</h4>
            <div style="gap:12px;display:grid;grid-template-columns:repeat(2, 1fr);">
              ${this._renderThemeCard('dark', 'Classic Dark', 'linear-gradient(135deg, #2a1010, #6b2020)', '#e63535')}
              ${this._renderThemeCard('ocean-dark', 'Deep Ocean', 'linear-gradient(135deg, #0c1a2c, #1a365d)', '#38bdf8')}
              ${this._renderThemeCard('forest-dark', 'Deep Forest', 'linear-gradient(135deg, #0d2215, #14532d)', '#4ade80')}
              ${this._renderThemeCard('amethyst-dark', 'Deep Amethyst', 'linear-gradient(135deg, #211333, #4c1d95)', '#c084fc')}
              ${this._renderThemeCard('sunset-dark', 'Deep Fire', 'linear-gradient(135deg, #431407, #7c2d12)', '#fb923c')}
              ${this._renderThemeCard('slate-dark', 'Midnight Slate', 'linear-gradient(135deg, #0f172a, #1e293b)', '#94a3b8')}
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }
    
    const current = this.getTheme();
    modal.querySelectorAll('.theme-card').forEach(c => {
      c.style.border = c.dataset.theme === current ? '2px solid var(--primary)' : '1px solid var(--border)';
    });
    
    modal.classList.remove('hidden');
  },

  _renderThemeCard(themeId, title, bgGrad, dotColor) {
    return `
      <div class="theme-card" data-theme="${themeId}" onclick="Utils.setTheme('${themeId}')" style="border:1px solid var(--border);border-radius:12px;padding:12px;cursor:pointer;display:flex;align-items:center;gap:12px;transition:all 0.2s;background:var(--bg-surface);">
        <div style="width:36px;height:36px;border-radius:50%;background:${bgGrad};display:flex;align-items:center;justify-content:center;flex-shrink:0;border:2px solid ${dotColor}">
          <div style="width:12px;height:12px;border-radius:50%;background:${dotColor};"></div>
        </div>
        <div style="font-weight:600;font-size:0.95rem;color:var(--text-primary);">${title}</div>
      </div>
    `;
  }
};

window.Utils = Utils;
