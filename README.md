# SHOPNEST — Full-Stack E-Commerce Store

A complete e-commerce site built with **React** (frontend), **Node.js + Express** (backend API), and plain **HTML/CSS** (no CSS framework — a hand-built design system).

---

## 📁 What's inside this 





nexus-fullstack/
├── backend/     ← Node.js + Express API (products, auth, orders)
└── frontend/    ← React + Vite website (what the user sees)
```

The frontend talks to the backend over HTTP. You run **both** at the same time — one in each terminal tab.

---

## ▶️ How to run it (simple steps)

**Requirement:** [Node.js](https://nodejs.org) installed (version 18 or newer). Check with `node -v`.

### 1. Start the backend (the API)

Open a terminal:

```bash
cd nexus-fullstack/backend
npm install
npm start
```

You should see:
```
NEXUS API running at http://localhost:5000
```

Leave this terminal running.

### 2. Start the frontend (the website)

Open a **second** terminal (don't close the first one):

```bash
cd nexus-fullstack/frontend
npm install
npm run dev
```


---

## What each part does

| Part | Technology | Job |
|---|---|---|
| `frontend/` | React + Vite, HTML, CSS | The website UI — pages, cart, product grid |
| `backend/` | Node.js + Express | API that serves products, handles signup/login, and creates orders |
| `backend/data/db/` | JSON files (auto-created) | Stores users and orders — created the first time you sign up |



