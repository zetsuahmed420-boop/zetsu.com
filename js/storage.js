/* IndexedDB storage and portable backup helpers for user-uploaded portfolio files. */
(function () {
  "use strict";

  const DATABASE_NAME = "faisal-portfolio-storage";
  const DATABASE_VERSION = 1;
  const STORE_NAME = "uploads";
  const VALID_CATEGORIES = ["profile", "about", "mentor", "skill", "gallery", "certificate"];

  let databasePromise;

  // Open the database once per page and create its file store on first use.
  function openDatabase() {
    if (!("indexedDB" in window)) {
      return Promise.reject(new Error("IndexedDB is not available in this browser."));
    }

    if (!databasePromise) {
      databasePromise = new Promise(function (resolve, reject) {
        const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

        request.onupgradeneeded = function () {
          const database = request.result;
          if (!database.objectStoreNames.contains(STORE_NAME)) {
            const store = database.createObjectStore(STORE_NAME, { keyPath: "id" });
            store.createIndex("category", "category", { unique: false });
            store.createIndex("createdAt", "createdAt", { unique: false });
          }
        };

        request.onsuccess = function () {
          const database = request.result;
          database.onversionchange = function () {
            database.close();
            databasePromise = undefined;
          };
          resolve(database);
        };

        request.onerror = function () {
          databasePromise = undefined;
          reject(request.error || new Error("Could not open the upload database."));
        };

        request.onblocked = function () {
          reject(new Error("The upload database is blocked by another open portfolio tab."));
        };
      });
    }

    return databasePromise;
  }

  // Resolve only after a transaction commits, so a reported save is durable in IndexedDB.
  function transactionComplete(transaction) {
    return new Promise(function (resolve, reject) {
      transaction.oncomplete = function () {
        resolve();
      };
      transaction.onerror = function () {
        reject(transaction.error || new Error("The upload database transaction failed."));
      };
      transaction.onabort = function () {
        reject(transaction.error || new Error("The upload database transaction was aborted."));
      };
    });
  }

  function makeId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return "upload-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  }

  function getAllFiles() {
    return openDatabase().then(function (database) {
      return new Promise(function (resolve, reject) {
        const transaction = database.transaction(STORE_NAME, "readonly");
        const request = transaction.objectStore(STORE_NAME).getAll();
        request.onsuccess = function () {
          resolve(request.result);
        };
        request.onerror = function () {
          reject(request.error || new Error("Could not read saved uploads."));
        };
      });
    });
  }

  function saveFile(fileRecord) {
    return openDatabase().then(function (database) {
      return new Promise(function (resolve, reject) {
        const transaction = database.transaction(STORE_NAME, "readwrite");
        const done = transactionComplete(transaction);
        const request = transaction.objectStore(STORE_NAME).put(fileRecord);

        request.onerror = function () {
          reject(request.error || new Error("Could not save this upload."));
        };
        done.then(function () {
          resolve(fileRecord);
        }).catch(reject);
      });
    });
  }

  function deleteFile(id) {
    return openDatabase().then(function (database) {
      return new Promise(function (resolve, reject) {
        const transaction = database.transaction(STORE_NAME, "readwrite");
        const done = transactionComplete(transaction);
        const request = transaction.objectStore(STORE_NAME).delete(id);

        request.onerror = function () {
          reject(request.error || new Error("Could not delete this upload."));
        };
        done.then(resolve).catch(reject);
      });
    });
  }

  function blobToDataUrl(blob) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function () {
        resolve(reader.result);
      };
      reader.onerror = function () {
        reject(reader.error || new Error("Could not read a saved file for backup."));
      };
      reader.readAsDataURL(blob);
    });
  }

  function dataUrlToBlob(dataUrl) {
    const match = /^data:([^;,]+);base64,([A-Za-z0-9+/=\r\n]+)$/.exec(dataUrl);
    if (!match) {
      throw new Error("The backup contains a file with invalid data.");
    }

    const binary = window.atob(match[2].replace(/\s/g, ""));
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    return new Blob([bytes], { type: match[1] });
  }

  // Export every saved upload as base64 data inside one downloadable JSON document.
  async function exportBackup() {
    const files = await getAllFiles();
    const backupFiles = [];

    for (const file of files) {
      backupFiles.push({
        id: file.id,
        category: file.category,
        slot: file.slot || null,
        name: file.name,
        type: file.type,
        title: file.title || "",
        issuer: file.issuer || "",
        date: file.date || "",
        createdAt: file.createdAt,
        data: await blobToDataUrl(file.blob)
      });
    }

    return new Blob([JSON.stringify({
      format: "faisal-portfolio-upload-backup",
      version: 1,
      exportedAt: new Date().toISOString(),
      files: backupFiles
    }, null, 2)], { type: "application/json" });
  }

  function validateBackupFile(file) {
    if (!file || !VALID_CATEGORIES.includes(file.category)) {
      throw new Error("The backup contains an unsupported file category.");
    }
    if (typeof file.name !== "string" || typeof file.data !== "string") {
      throw new Error("The backup contains an incomplete file record.");
    }

    const blob = dataUrlToBlob(file.data);
    const mime = blob.type.toLowerCase();
    const isImage = ["image/jpeg", "image/png", "image/webp"].includes(mime);
    const isPdf = mime === "application/pdf";

    if (!isImage && !(file.category === "certificate" && isPdf)) {
      throw new Error("The backup contains an unsupported file type.");
    }

    return blob;
  }

  // Restore backup records as fresh entries; never clear or replace existing uploads.
  async function importBackup(file) {
    let backup;
    try {
      backup = JSON.parse(await file.text());
    } catch (error) {
      throw new Error("This backup is not valid JSON.");
    }

    if (!backup || backup.format !== "faisal-portfolio-upload-backup" ||
        backup.version !== 1 || !Array.isArray(backup.files)) {
      throw new Error("This file is not a supported portfolio backup.");
    }

    const imported = [];
    for (let index = 0; index < backup.files.length; index += 1) {
      const source = backup.files[index];
      const blob = validateBackupFile(source);
      imported.push({
        id: makeId(),
        category: source.category,
        slot: source.category === "gallery" ? makeId() :
          (typeof source.slot === "string" ? source.slot : null),
        name: source.name,
        type: blob.type,
        blob: blob,
        title: typeof source.title === "string" ? source.title : "",
        issuer: typeof source.issuer === "string" ? source.issuer : "",
        date: typeof source.date === "string" ? source.date : "",
        createdAt: Date.now() + index
      });
    }

    if (imported.length > 0) {
      const database = await openDatabase();
      const transaction = database.transaction(STORE_NAME, "readwrite");
      const done = transactionComplete(transaction);
      const store = transaction.objectStore(STORE_NAME);
      imported.forEach(function (record) {
        store.add(record);
      });
      await done;
    }

    return imported.length;
  }

  // Ask the browser to preserve this origin's IndexedDB data where supported.
  async function requestPersistentStorage() {
    if (!navigator.storage || typeof navigator.storage.persist !== "function") {
      return { supported: false, persisted: false };
    }
    return {
      supported: true,
      persisted: await navigator.storage.persist()
    };
  }

  window.PortfolioStorage = {
    getAllFiles: getAllFiles,
    saveFile: saveFile,
    deleteFile: deleteFile,
    exportBackup: exportBackup,
    importBackup: importBackup,
    requestPersistentStorage: requestPersistentStorage,
    makeId: makeId
  };
}());
