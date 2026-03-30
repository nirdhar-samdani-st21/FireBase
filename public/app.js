// Import Firebase Modules
import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js';
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  listAll,
  deleteObject,
  connectStorageEmulator,
} from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-storage.js';


//Firebase Configuration & Emulator Setup

const firebaseConfig = {
  apiKey: 'demo',
  authDomain: 'demo.firebaseapp.com',
  projectId: 'demo-project',
  storageBucket: 'demo-project.appspot.com',
};

const app = initializeApp(firebaseConfig);
const storage = getStorage(app);
const emulatorHost = window.location.hostname || 'localhost';
connectStorageEmulator(storage, emulatorHost, 9199);


//Select DOM Elements
const fileInput = document.getElementById('fileInput');
const uploadBtn = document.getElementById('uploadBtn');
const refreshBtn = document.getElementById('refreshBtn');
const fileList = document.getElementById('fileList');
const selectedPath = document.getElementById('selectedPath');
const downloadBtn = document.getElementById('downloadBtn');
const deleteBtn = document.getElementById('deleteBtn');
const logEl = document.getElementById('log');
const storagePathInput = document.getElementById('storagePath');
const statusText = document.getElementById('statusText');


//Helper Functions
function setStatus(message) {
  if (statusText) {
    statusText.textContent = message;
  }
}

function log(message) {
  const timestamp = new Date().toLocaleTimeString();
  logEl.textContent += `[${timestamp}] ${message}\n`;
  logEl.scrollTop = logEl.scrollHeight;
}

function setActionButtons(enabled) {
  downloadBtn.disabled = !enabled;
  deleteBtn.disabled = !enabled;
}

function normalizePath(path) {
  if (!path) return '';
  return path.startsWith('ecom-demo/') ? path : `ecom-demo/${path}`;
}

//File Input Handling

fileInput.addEventListener('change', () => {
  uploadBtn.disabled = !fileInput.files.length;
});
//Upload File
uploadBtn.addEventListener('click', async () => {
  const file = fileInput.files[0];
  if (!file) return;

  let path = normalizePath(storagePathInput.value.trim());
  if (!path) {
    path = `ecom-demo/${file.name}`;
  }
  storagePathInput.value = path;

  const storageRef = ref(storage, path);
  try {
    await uploadBytes(storageRef, file);
    log(`Uploaded ${file.name} to ${path}`);
    setStatus('Upload successful');
    await refreshFiles();
  } catch (error) {
    log(`Upload failed: ${error.message}`);
    setStatus('Upload failed');
    console.error(error);
  }
});

refreshBtn.addEventListener('click', () => refreshFiles());
//Download File

downloadBtn.addEventListener('click', async () => {
  const path = selectedPath.value.trim();
  if (!path) return;
  const storageRef = ref(storage, path);
  try {
    const url = await getDownloadURL(storageRef);
    const link = document.createElement('a');
    link.href = url;
    link.download = path.split('/').pop();
    link.target = '_blank';
    link.textContent = `Download ${path}`;
    link.click();
    log(`Download URL created for ${path}`);
  } catch (error) {
    log(`Download failed: ${error.message}`);
    console.error(error);
  }
});



//Delete File

deleteBtn.addEventListener('click', async () => {
  const path = selectedPath.value.trim();
  if (!path) return;
  const storageRef = ref(storage, path);
  try {
    await deleteObject(storageRef);
    log(`Deleted ${path}`);
    await refreshFiles();
  } catch (error) {
    log(`Delete failed: ${error.message}`);
    console.error(error);
  }
});
//Refresh File List
async function refreshFiles() {
  fileList.innerHTML = '';
  const prefix = 'ecom-demo/';
  const listRef = ref(storage, prefix);

  try {
    const result = await listAll(listRef);
    if (result.items.length === 0) {
      fileList.textContent = 'No files found under ecom-demo/';
      setStatus('Connected — no files yet');
      return;
    }

    const ul = document.createElement('ul');
    for (const itemRef of result.items) {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = itemRef.name;
      button.addEventListener('click', () => {
        selectedPath.value = itemRef.name;
        setActionButtons(true);
        log(`Selected ${itemRef.name}`);
      });
      li.appendChild(button);
      ul.appendChild(li);
    }
    fileList.appendChild(ul);
    setStatus('Connected to emulator');
    log(`Loaded ${result.items.length} file(s)`);
  } catch (error) {
    fileList.textContent = 'Unable to list files. Check emulator connection.';
    setStatus('Emulator connection error');
    log(`List failed: ${error.message}`);
    console.error(error);
  }
}

//Handle Manual File Path Input

selectedPath.addEventListener('input', () => {
  setActionButtons(Boolean(selectedPath.value.trim()));
});


//Initial Load

refreshFiles().catch((error) => log(`Startup list failed: ${error.message}`));
