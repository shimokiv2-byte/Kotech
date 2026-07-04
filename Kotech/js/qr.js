/**
 * KOTECH - QR Code Module
 * Handles QR generation and scanning
 */

const QRManager = {
  _scanner: null,
  _scanCallback: null,

  /* ── Generate QR Code ── */
  generate(containerId, text, size = 220) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = '';
    return new QRCode(el, {
      text,
      width: size,
      height: size,
      colorDark: '#1a0a0a',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H,
    });
  },

  /* ── Show QR Display Modal ── */
  showQRModal(token, name, type = 'file') {
    const modal = document.getElementById('qr-display-modal');
    const title = document.getElementById('qr-display-title');
    const nameEl = document.getElementById('qr-display-name');
    if (!modal) return;
    title.textContent = type === 'quiz' ? 'Quiz QR Code' : 'File QR Code';
    // replace static name text with editable input so teacher can rename before download
    if (nameEl) {
      nameEl.innerHTML = `<input id="qr-download-name" value="${Utils.sanitize(name)}" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--border);box-sizing:border-box;" />`;
    }
    modal.classList.remove('hidden');

    // Generate QR (preview)
    setTimeout(() => {
      this.generate('qr-display-code', token, 320);

      // Download button uses editable name and generates a high-res QR for reliability
      const dlBtn = document.getElementById('download-qr-btn');
      if (dlBtn) {
        dlBtn.onclick = () => {
          const input = document.getElementById('qr-download-name');
          const outName = input ? (input.value || name) : name;
          this.downloadQRWithName(token, outName);
        };
      }
    }, 50);

    document.getElementById('close-qr-display').onclick = () => {
      modal.classList.add('hidden');
      const codeEl = document.getElementById('qr-display-code');
      if (codeEl) codeEl.innerHTML = '';
    };
  },

  /* ── Download QR as PNG ── */
  downloadQR(containerId, name) {
    // legacy: keep behavior but prefer using downloadQRWithName for reliable results
    const el = document.getElementById(containerId);
    if (!el) return;
    const img = el.querySelector('img') || el.querySelector('canvas');
    if (!img) return;

    const canvas = document.createElement('canvas');
    const padding = 24;
    const size = img.width || 240;
    canvas.width = size + padding * 2;
    canvas.height = size + padding * 2;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (img.tagName === 'CANVAS') {
      ctx.drawImage(img, padding, padding);
      this._doDownload(canvas, name);
    } else {
      const tempImg = new Image();
      tempImg.onload = () => {
        ctx.drawImage(tempImg, padding, padding, size, size);
        this._doDownload(canvas, name);
      };
      tempImg.crossOrigin = 'anonymous';
      tempImg.src = img.src;
    }
  },

  /* ── Download high-resolution QR using token and custom name ── */
  downloadQRWithName(token, name) {
    // sanitize filename
    let safeName = (name || 'kotech-qr').replace(/[\\/:*?"<>|]+/g, '').trim();
    if (!safeName) safeName = 'kotech-qr';

    // create a temporary container and generate a large QR for crispness
    const tempId = `qr-download-temp-${Date.now()}`;
    const tempDiv = document.createElement('div');
    tempDiv.id = tempId;
    tempDiv.style.position = 'fixed';
    tempDiv.style.left = '-9999px';
    tempDiv.style.top = '-9999px';
    document.body.appendChild(tempDiv);

    // generate large QR (1024px) for good resolution
    try {
      this.generate(tempId, token, 1024);
    } catch (e) {
      // fallback to smaller generation
      this.generate(tempId, token, 480);
    }

    // wait briefly for QR lib to render
    setTimeout(() => {
      const container = document.getElementById(tempId);
      if (!container) return;
      const img = container.querySelector('img') || container.querySelector('canvas');
      if (!img) {
        container.remove();
        Utils.toast('Could not generate QR for download.', 'error');
        return;
      }

      const padding = 48;
      const size = img.width || 1024;
      const canvas = document.createElement('canvas');
      canvas.width = size + padding * 2;
      canvas.height = size + padding * 2;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (img.tagName === 'CANVAS') {
        ctx.drawImage(img, padding, padding, size, size);
        this._doDownload(canvas, safeName);
        container.remove();
        return;
      }

      const tempImg = new Image();
      tempImg.onload = () => {
        ctx.drawImage(tempImg, padding, padding, size, size);
        this._doDownload(canvas, safeName);
        container.remove();
      };
      tempImg.crossOrigin = 'anonymous';
      tempImg.src = img.src;
    }, 120);
  },

  _doDownload(canvas, name) {
    const a = document.createElement('a');
    a.download = `kotech-qr-${name.replace(/\s+/g, '-')}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  },

  /* ── Start QR Scanner ── */
  startScanner(onResult) {
    this._scanCallback = onResult;
    const modal = document.getElementById('qr-scanner-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
    
    setTimeout(() => {
      if (!this._scanner) {
        this._scanner = new Html5Qrcode('qr-reader');
      }
      
      const uploader = document.getElementById('qr-image-upload');
      if (uploader) {
        uploader.onchange = async (e) => {
          const file = e.target.files[0];
          if (!file || !this._scanner) return;
          try {
            const decodedText = await this._scanner.scanFile(file, true);
            this.stopScanner();
            if (this._scanCallback) this._scanCallback(decodedText);
          } catch (err) {
            // html5-qrcode failed to decode - try a canvas-based fallback using jsQR
            try {
              const fallback = await QRManager._decodeImageWithJsQR(file);
              if (fallback) {
                this.stopScanner();
                if (this._scanCallback) this._scanCallback(fallback);
                e.target.value = '';
                return;
              }
            } catch (e2) {
              console.warn('jsQR fallback error', e2);
            }
            Utils.toast('Could not find a valid QR code in the image.', 'error');
          }
          e.target.value = '';
        };
      }
      
      this._startCamera();
    }, 100);

    document.getElementById('close-qr-scanner').onclick = () => this.stopScanner();
  },
  
  async _startCamera() {
    try {
      await this._scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          this.stopScanner();
          if (this._scanCallback) this._scanCallback(decodedText);
        },
        (err) => { /* ignore */ }
      );
    } catch (e) {
      Utils.toast('Camera not accessible. You can upload an image instead.', 'warning');
    }
  },

  /* ── Fallback: decode image file using jsQR on canvas ── */
  _decodeImageWithJsQR(file) {
    return new Promise((resolve, reject) => {
      if (typeof jsQR !== 'function') return resolve(null);
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            const max = 1600; // cap size to avoid huge canvases
            let w = img.width, h = img.height;
            if (w > max || h > max) {
              const ratio = Math.min(max / w, max / h);
              w = Math.floor(w * ratio);
              h = Math.floor(h * ratio);
            }
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            const imageData = ctx.getImageData(0, 0, w, h);
            const code = jsQR(imageData.data, imageData.width, imageData.height);
            if (code && code.data) return resolve(code.data);
            return resolve(null);
          } catch (err) {
            return reject(err);
          }
        };
        img.onerror = () => resolve(null);
        img.src = reader.result;
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  },

  /* ── Stop QR Scanner ── */
  async stopScanner() {
    const modal = document.getElementById('qr-scanner-modal');
    if (modal) modal.classList.add('hidden');
    if (this._scanner) {
      try {
        await this._scanner.stop();
        this._scanner.clear();
      } catch (e) { /* ignore */ }
      this._scanner = null;
    }
    document.getElementById('qr-reader').innerHTML = '';
  },

  /* ── Check if student has scanned a token ── */
  async hasScanned(studentId, token) {
    const all = await KotechDB.getAll(KotechDB.STORES.QR_ACCESS);
    return all.some(r => r.studentId === studentId && r.token === token);
  },

  /* ── Record a scan ── */
  async recordScan(studentId, token) {
    const already = await this.hasScanned(studentId, token);
    if (already) return;
    await KotechDB.add(KotechDB.STORES.QR_ACCESS, {
      studentId,
      token,
      scannedAt: new Date().toISOString(),
    });
  },
};

window.QRManager = QRManager;
