# Firebase Storage Emulator Demo

This sample shows how to use Firebase Storage emulator with Node.js and the Firebase Admin SDK.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start the emulator in a separate terminal:

```bash
npm run emulator
```

3. Start the browser UI in another terminal:

```bash
npm run web
```

4. Open the UI in your browser:

```bash
http://localhost:8080
```

## Browser UI

The `public/` folder contains an HTML app that connects to the Firebase Storage emulator.
It supports:

- uploading files from the browser
- listing files under `ecom-demo/`
- downloading selected files
- deleting selected files

## What it does

- uploads `data/sample-file.txt` to emulator storage
- lists all items under the root folder
- downloads the file back to `downloaded/sample-file.txt`
- deletes the file in emulator storage
- lists again to show deletion

You do not need a real Firebase project or credentials to run this in emulator mode.
