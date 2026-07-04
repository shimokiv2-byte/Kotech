/**
 * KOTECH - File Management Module
 */

const FileManager = {
  /* ── Upload files ── */
  async uploadFiles(fileList, folderId = null, onProgress) {
    const results = [];
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      if (onProgress) onProgress(i, fileList.length, file.name, 0);

      try {
        const dataURL = await this._readWithProgress(file, (pct) => {
          if (onProgress) onProgress(i, fileList.length, file.name, pct);
        });

        const record = {
          name: file.name,
          size: file.size,
          type: file.type,
          dataURL: dataURL,
          qrToken: Utils.generateToken(),
          folderId: folderId,
          uploadedAt: new Date().toISOString(),
          category: Utils.getFileCategory(file.type, file.name),
        };

        const id = await KotechDB.add(KotechDB.STORES.FILES, record);
        results.push({ id, ...record });
        if (onProgress) onProgress(i, fileList.length, file.name, 100);
      } catch (e) {
        console.error('Upload error:', e);
        Utils.toast(`Failed to upload ${file.name}`, 'error');
      }
    }
    return results;
  },

  /* ── Read file with progress simulation ── */
  _readWithProgress(file, onProgress) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      let pct = 0;
      const interval = setInterval(() => {
        pct = Math.min(pct + Math.random() * 20, 90);
        onProgress(Math.floor(pct));
      }, 80);

      reader.onload = (e) => {
        clearInterval(interval);
        onProgress(100);
        resolve(e.target.result);
      };
      reader.onerror = () => { clearInterval(interval); reject(reader.error); };
      reader.readAsDataURL(file);
    });
  },

  /* ── Get all files ── */
  async getAll(folderId = undefined) {
    const all = await KotechDB.getAll(KotechDB.STORES.FILES);
    let filtered = all;
    if (folderId !== undefined) {
      filtered = all.filter(f => (f.folderId || null) === (folderId || null));
    }
    return filtered.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
  },

  /* ── Get file by token ── */
  async getByToken(token) {
    return KotechDB.getOneByIndex(KotechDB.STORES.FILES, 'qrToken', token);
  },

  /* ── Delete file ── */
  async delete(id) {
    await KotechDB.delete(KotechDB.STORES.FILES, id);
  },

  /* ── Rename file ── */
  async rename(id, newName) {
    const file = await KotechDB.get(KotechDB.STORES.FILES, id);
    if (!file) return;
    file.name = newName;
    await KotechDB.put(KotechDB.STORES.FILES, file);
  },

  /* ── Download file ── */
  downloadFile(file) {
    const a = document.createElement('a');
    a.href = file.dataURL;
    a.download = file.name;
    a.click();
  },

  /* ── Render file preview ── */
  renderPreview(file, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const cat = file.category || Utils.getFileCategory(file.type, file.name);

    if (cat === 'image') {
      container.innerHTML = `<img src="${file.dataURL}" alt="${Utils.sanitize(file.name)}" />`;
    } else if (cat === 'video') {
      container.innerHTML = `<video controls src="${file.dataURL}"></video>`;
    } else if (cat === 'audio') {
      container.innerHTML = `
        <div style="padding:40px;text-align:center;">
          <div style="font-size:4rem;margin-bottom:16px;">🎵</div>
          <p style="font-weight:600;margin-bottom:16px;color:var(--text-primary);">${Utils.sanitize(file.name)}</p>
          <audio controls src="${file.dataURL}" style="width:100%;"></audio>
        </div>`;
    } else if (cat === 'pdf') {
      container.innerHTML = `<iframe src="${file.dataURL}" style="width:100%;height:60vh;border:none;border-radius:8px;"></iframe>`;
    } else {
      container.innerHTML = `
        <div class="preview-unsupported">
          <div class="preview-unsupported-icon">${Utils.getFileEmoji(file.type, file.name)}</div>
          <p style="font-weight:600;color:var(--text-primary);">${Utils.sanitize(file.name)}</p>
          <p>Preview not available for this file type.</p>
          <p style="color:var(--text-muted);font-size:0.8rem;">${Utils.formatSize(file.size)} • ${file.type || 'Unknown type'}</p>
        </div>`;
    }
  },

  /* ── Show file preview modal ── */
  async showPreview(file) {
    const modal   = document.getElementById('file-preview-modal');
    const title   = document.getElementById('preview-file-title');
    const content = document.getElementById('preview-content');
    if (!modal) return;

    title.textContent = file.name;
    modal.classList.remove('hidden');
    content.innerHTML = '<div class="loading-screen"><div class="spinner"></div></div>';

    setTimeout(() => {
      this.renderPreview(file, 'preview-content');
    }, 100);

    document.getElementById('download-file-preview-btn').onclick = () => this.downloadFile(file);
    document.getElementById('close-file-preview').onclick = () => { modal.classList.add('hidden'); content.innerHTML = ''; };
    document.getElementById('close-preview-btn').onclick  = () => { modal.classList.add('hidden'); content.innerHTML = ''; };
  },
};

window.FileManager = FileManager;

const FolderManager = {
  async createFolder(name, parentId = null) {
    const record = {
      name,
      parentId,
      createdAt: new Date().toISOString()
    };
    const id = await KotechDB.add(KotechDB.STORES.FOLDERS, record);
    return { id, ...record };
  },
  async getFolders(parentId = null) {
    const all = await KotechDB.getAll(KotechDB.STORES.FOLDERS);
    return all.filter(f => (f.parentId || null) === (parentId || null)).sort((a,b) => a.name.localeCompare(b.name));
  },
  async getFolderPath(folderId) {
    if (!folderId) return [];
    let path = [];
    let currentId = folderId;
    while (currentId) {
      const folder = await KotechDB.get(KotechDB.STORES.FOLDERS, currentId);
      if (!folder) break;
      path.unshift(folder);
      currentId = folder.parentId || null;
    }
    return path;
  },
  async rename(id, newName) {
    const f = await KotechDB.get(KotechDB.STORES.FOLDERS, id);
    if (f) { f.name = newName; await KotechDB.put(KotechDB.STORES.FOLDERS, f); }
  },
  async delete(id) {
    await KotechDB.delete(KotechDB.STORES.FOLDERS, id);
    const files = await FileManager.getAll(id);
    for (const file of files) {
      await FileManager.delete(file.id);
    }
    const subfolders = await this.getFolders(id);
    for (const sub of subfolders) {
      await this.delete(sub.id);
    }
  }
};
window.FolderManager = FolderManager;
