PayFast sandbox backend (demo)

Quick start:

1. Install dependencies

```bash
npm install
```

2. Start server

```bash
npm start
```

This will run a small Express server on port 3000 (by default) exposing `/payfast/create` which returns a PayFast sandbox redirect URL.

The demo uses PayFast sandbox merchant values. Do not use these in production; replace with your merchant keys in a `.env` file.
