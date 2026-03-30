const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');

process.env.FIREBASE_STORAGE_EMULATOR_HOST = 'localhost:9199';

const app = admin.initializeApp({
  projectId: 'demo-project',
  storageBucket: 'demo-project.appspot.com',
});

const bucket = admin.storage().bucket();

async function uploadFile(localPath, storagePath) {
  await bucket.upload(localPath, { destination: storagePath });
  console.log(`Uploaded ${localPath} -> ${storagePath}`);
}

async function downloadFile(storagePath, downloadPath) {
  const file = bucket.file(storagePath);
  await fs.promises.mkdir(path.dirname(downloadPath), { recursive: true });
  await file.download({ destination: downloadPath });
  console.log(`Downloaded ${storagePath} -> ${downloadPath}`);
}

async function deleteFile(storagePath) {
  const file = bucket.file(storagePath);
  await file.delete();
  console.log(`Deleted ${storagePath}`);
}

async function listFiles(prefix = '') {
  const [files] = await bucket.getFiles({ prefix });
  console.log(`Files under prefix '${prefix}':`);
  if (files.length === 0) {
    console.log('  (none)');
    return;
  }
  files.forEach((file) => console.log(`  - ${file.name}`));
}

async function runDemo() {
  const sampleDir = path.join(__dirname, '..', 'data');
  const sampleLocalPath = path.join(sampleDir, 'sample-file.txt');
  const sampleStoragePath = 'todo-samples/sample-file.txt';
  const downloadedPath = path.join(__dirname, '..', 'downloaded', 'sample-file.txt');

  await fs.promises.mkdir(sampleDir, { recursive: true });
  await fs.promises.writeFile(sampleLocalPath, 'Hello Firebase Storage emulator!');

  await uploadFile(sampleLocalPath, sampleStoragePath);
  await listFiles('todo-samples/');
  await downloadFile(sampleStoragePath, downloadedPath);
  await deleteFile(sampleStoragePath);
  await listFiles('todo-samples/');
}

runDemo().catch((err) => {
  console.error('Demo failed:', err);
  process.exit(1);
});
