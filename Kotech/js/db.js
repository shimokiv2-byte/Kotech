/**
 * KOTECH - IndexedDB Database Layer
 * Handles persistent storage for files & app data
 */

const DB_NAME = 'KotechDB';
const DB_VERSION = 4;

let db = null;

const STORES = {
  USERS: 'users',
  TEACHERS: 'teachers',
  FILES: 'files',
  QUIZZES: 'quizzes',
  QUIZ_RESULTS: 'quiz_results',
  QUIZ_PROGRESS: 'quiz_progress',
  QUIZ_CHEAT: 'quiz_cheat',
  FOLDERS: 'folders',
  QR_ACCESS: 'qr_access',
};

function initDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = (e) => {
      const database = e.target.result;

      if (!database.objectStoreNames.contains(STORES.USERS)) {
        const userStore = database.createObjectStore(STORES.USERS, { keyPath: 'id', autoIncrement: true });
        userStore.createIndex('username', 'username', { unique: true });
        userStore.createIndex('email', 'email', { unique: true });
      }

      if (!database.objectStoreNames.contains(STORES.FILES)) {
        const fileStore = database.createObjectStore(STORES.FILES, { keyPath: 'id', autoIncrement: true });
        fileStore.createIndex('qrToken', 'qrToken', { unique: true });
        fileStore.createIndex('folderId', 'folderId', { unique: false });
        fileStore.createIndex('uploadedAt', 'uploadedAt', { unique: false });
      }

      if (!database.objectStoreNames.contains(STORES.QUIZZES)) {
        const quizStore = database.createObjectStore(STORES.QUIZZES, { keyPath: 'id', autoIncrement: true });
        quizStore.createIndex('qrToken', 'qrToken', { unique: true });
        quizStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      if (!database.objectStoreNames.contains(STORES.QUIZ_RESULTS)) {
        const resultStore = database.createObjectStore(STORES.QUIZ_RESULTS, { keyPath: 'id', autoIncrement: true });
        resultStore.createIndex('quizId', 'quizId', { unique: false });
        resultStore.createIndex('studentId', 'studentId', { unique: false });
      }

          if (!database.objectStoreNames.contains(STORES.QUIZ_PROGRESS)) {
            const progStore = database.createObjectStore(STORES.QUIZ_PROGRESS, { keyPath: 'id', autoIncrement: true });
            progStore.createIndex('quizId', 'quizId', { unique: false });
            progStore.createIndex('studentId', 'studentId', { unique: false });
          }

          if (!database.objectStoreNames.contains(STORES.QUIZ_CHEAT)) {
            const cheatStore = database.createObjectStore(STORES.QUIZ_CHEAT, { keyPath: 'id', autoIncrement: true });
            cheatStore.createIndex('quizId', 'quizId', { unique: false });
            cheatStore.createIndex('studentId', 'studentId', { unique: false });
            cheatStore.createIndex('type', 'type', { unique: false });
          }

      if (!database.objectStoreNames.contains(STORES.FOLDERS)) {
        database.createObjectStore(STORES.FOLDERS, { keyPath: 'id', autoIncrement: true });
      }

      if (!database.objectStoreNames.contains(STORES.TEACHERS)) {
        const teacherStore = database.createObjectStore(STORES.TEACHERS, { keyPath: 'id', autoIncrement: true });
        teacherStore.createIndex('username', 'username', { unique: true });
        teacherStore.createIndex('email', 'email', { unique: false });
      }

      if (!database.objectStoreNames.contains(STORES.QR_ACCESS)) {
        const qrStore = database.createObjectStore(STORES.QR_ACCESS, { keyPath: 'id', autoIncrement: true });
        qrStore.createIndex('studentId_token', ['studentId', 'token'], { unique: true });
      }
    };

    req.onsuccess = (e) => {
      db = e.target.result;
      resolve(db);
    };

    req.onerror = () => reject(req.error);
  });
}

/* ── Generic CRUD helpers ── */
function dbAdd(storeName, data) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.add(data);
    req.onsuccess = () => resolve(req.result);
    req.onerror  = () => reject(req.error);
  });
}

function dbPut(storeName, data) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.put(data);
    req.onsuccess = () => resolve(req.result);
    req.onerror  = () => reject(req.error);
  });
}

function dbGet(storeName, key) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror  = () => reject(req.error);
  });
}

function dbGetAll(storeName) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror  = () => reject(req.error);
  });
}

function dbDelete(storeName, key) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.delete(key);
    req.onsuccess = () => resolve();
    req.onerror  = () => reject(req.error);
  });
}

function dbGetByIndex(storeName, indexName, value) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const index = store.index(indexName);
    const req = index.getAll(value);
    req.onsuccess = () => resolve(req.result);
    req.onerror  = () => reject(req.error);
  });
}

function dbGetOneByIndex(storeName, indexName, value) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const index = store.index(indexName);
    const req = index.get(value);
    req.onsuccess = () => resolve(req.result);
    req.onerror  = () => reject(req.error);
  });
}

window.KotechDB = {
  init: initDB,
  STORES,
  add:   dbAdd,
  put:   dbPut,
  get:   dbGet,
  getAll: dbGetAll,
  delete: dbDelete,
  getByIndex: dbGetByIndex,
  getOneByIndex: dbGetOneByIndex,
};
