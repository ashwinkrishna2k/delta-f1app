# DELTA — F1 Fan App

A mobile-first F1 fan app: live race countdown, championship standings,
circuit guides, paddock news, and a trivia game.

Built with React + Vite. Deploys free to Vercel.

## Run it on your own computer (optional)

```bash
npm install
npm run dev
```

Then open the link it prints (usually http://localhost:5173).

## Deploy free to Vercel

See the step-by-step guide that came with this project, or in short:

1. Put this folder in a GitHub repository.
2. Go to vercel.com, sign in with GitHub, and import the repository.
3. Vercel auto-detects Vite. Click **Deploy**.
4. You get a live public URL. Every push to GitHub redeploys automatically.

## Project structure

```
delta-deploy/
├── index.html        ← page shell + fonts
├── package.json      ← dependencies
├── vite.config.js    ← build config
└── src/
    ├── main.jsx      ← React entry point
    └── App.jsx       ← the entire app
```
