# 🎨 Prompt-Gallery

[![Build & Test](https://github.com/DerJanniku/prompt-gallery/actions/workflows/ci.yml/badge.svg)](https://github.com/DerJanniku/prompt-gallery/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Powered by Vite](https://img.shields.io/badge/Powered%20by-Vite-646CFF?logo=vite)](https://vitejs.dev/)
[![Backend: Node.js](https://img.shields.io/badge/Backend-Node.js-339933?logo=node.js)](https://nodejs.org/)

**A premium web-based gallery for curating, managing, and sharing high-performance AI prompts.**

Prompt-Gallery is a sophisticated tool designed for prompt engineers and AI enthusiasts. It provides a centralized, secure environment to store complex prompts, version them, and organize them by domain or model compatibility.

---

## 🏗 Technical Architecture

Prompt-Gallery is built with a focus on speed, modularity, and data integrity.

```mermaid
graph LR
    subgraph Frontend
        A[Vanilla JS / Vite] --> B[Theme Engine]
        B --> C[State Management]
    end
    subgraph Backend
        D[Node.js Express] --> E[Prisma ORM]
        E --> F[(SQLite / PostgreSQL)]
    end
    Frontend <-->|REST API| Backend
```

### Key Technical Pillars:
- **Prisma Integration:** Type-safe database access and automated migrations.
- **Vite Build Pipeline:** Optimized asset bundling and fast HMR during development.
- **Dockerized Environment:** Reliable orchestration for both database and application layers.

---

## ✨ Features

- **📂 Organized Repository:** Categorize prompts with custom metadata and tags.
- **🌓 Adaptive UI:** Native support for Dark/Light modes with a custom smart-variables system.
- **🚀 One-Click Deployment:** Full Docker Compose support for instant self-hosting.
- **📝 Live Previews:** Markdown-based prompt previews with syntax highlighting support.
- **🔒 Secure by Design:** Local-first data management with optional cloud synchronization.

---

## 🛠 Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Vanilla JavaScript (ES6+), CSS3 (Smart Vars), Vite |
| **Backend** | Node.js, Express |
| **Database** | Prisma ORM, SQLite |
| **Infrastructure** | Docker, Docker Compose |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js 20+**
- **Docker** (optional, for full stack)

### Local Development
```bash
# Clone the repository
git clone https://github.com/DerJanniku/prompt-gallery.git
cd prompt-gallery

# Install dependencies
npm install

# Run database migration
npx prisma generate

# Start development server
npm run dev
```

### Docker Deployment
```bash
docker-compose up --build
```

---

## 🤝 Contribution Guidelines

We follow strict engineering standards to ensure project stability.

- **Coding Standard:** Clean ES6+ JavaScript and component-based CSS.
- **Workflow:** All feature updates must pass CI checks and be reviewed via Pull Requests.
- **Documentation:** Inline documentation and updated READMEs are mandatory for new modules.

For detailed instructions, see [CONTRIBUTING.md](CONTRIBUTING.md).

---

<p align="center">
  <b>Designed and engineered by DerJanniku</b><br>
  <i>Empowering the next generation of prompt engineering.</i>
</p>
