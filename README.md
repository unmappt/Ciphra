<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/ciphra-logo-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./assets/ciphra-logo-light.svg" />
  <img alt="Ciphra" src="./assets/ciphra-logo-dark.svg" width="260" />
</picture>

**Zero-knowledge, end-to-end encrypted knowledge management.**
A privacy-first Markdown workspace with client-side cryptography, interactive 2D knowledge graphs, encrypted version history, and secure project collaboration.

[![React](https://img.shields.io/badge/React_19-18181b?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-18181b?style=for-the-badge&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite_7-18181b?style=for-the-badge&logo=vite&logoColor=646CFF)](https://vite.dev/)
[![.NET 10](https://img.shields.io/badge/.NET_10-18181b?style=for-the-badge&logo=dotnet&logoColor=512BD4)](https://dotnet.microsoft.com/)
[![MySQL](https://img.shields.io/badge/MySQL-18181b?style=for-the-badge&logo=mysql&logoColor=4479A1)](https://www.mysql.com/)
[![Web Crypto API](https://img.shields.io/badge/Web_Crypto_API-AES--256--GCM_%7C_RSA--OAEP-10b981?style=for-the-badge)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)

[Overview](#overview) · [Screenshots](#-screenshots) · [Encryption Architecture](#-cryptographic-architecture) · [Features](#-key-features) · [Tech Stack](#-tech-stack) · [Getting Started](#-getting-started)

<br />

<img src="./assets/screenshots/hero-preview.png" alt="Ciphra Encrypted Markdown Workspace" width="100%" />

<sub><i>Encrypted Markdown workspace with LaTeX math, syntax-highlighted code, version history, outline, tags, and external references.</i></sub>

</div>

---

## Overview
**Ciphra** is a full-stack personal and collaborative knowledge base where **the server never sees plaintext user data**. All notes, folder structures, project names, tags, and revision snapshots are encrypted directly in the browser using the native **Web Crypto API** before being transmitted to the backend.
Built for people who want the interconnected workflow of modern PKM tools — bi-directional links, tags, force-directed graph visualization, and version history — without compromising on cryptographic privacy.

---

## 📸 Screenshots

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="./assets/screenshots/knowledge-graph.png" alt="Interactive 2D Knowledge Graph" width="100%" />
      <br />
      <b>Interactive 2D Knowledge Graph</b>
      <br />
      <sub>Force-directed graph of projects, notes, and <code>#tags</code> with real-time physics controls.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="./assets/screenshots/markdown-editor.png" alt="CodeMirror 6 Markdown Editor" width="100%" />
      <br />
      <b>CodeMirror 6 Markdown Editor</b>
      <br />
      <sub>Distraction-free writing with floating formatting toolbar and live metadata sidebar.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="./assets/screenshots/project-settings.png" alt="Project Settings and Access Control" width="100%" />
      <br />
      <b>Project Settings & Access Control</b>
      <br />
      <sub>Encrypted project metadata, status & priority tracking, and private/public visibility toggle.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="./assets/screenshots/vault-start.png" alt="Zero-Knowledge Vault Start Screen" width="100%" />
      <br />
      <b>Zero-Knowledge Vault Start</b>
      <br />
      <sub>Clean E2EE onboarding canvas with AES-256-GCM readiness status and syntax shortcuts.</sub>
    </td>
  </tr>
</table>

---

## 🔐 Cryptographic Architecture
All cryptographic operations execute client-side inside the browser (`react/src/services/cryptoService.ts`).

### How It Works
- **Master Key Derivation:** Derived client-side from the user's password and a unique salt via **PBKDF2** (`100,000` iterations, `SHA-256`) into a 256-bit **AES-GCM** key. Stored locally in browser **IndexedDB** (`CryptoDB`) and never sent to the server.
- **Per-Project Symmetric Keys:** Each workspace generates an independent 256-bit **AES-GCM** Project Key. Project titles, filenames, Markdown note bodies, revision history entries, and tags are encrypted with random 96-bit IVs prior to upload.
- **Multi-User Key Exchange (`RSA-OAEP`):** Every account generates a 2048-bit **RSA-OAEP** (`SHA-256`) key pair. Private keys are exported in `PKCS#8` format and encrypted with the user's Master Key; public keys (`SPKI`) allow project owners to securely wrap and share Project Keys with collaborators.
- **Zero-Knowledge Link Sharing:** Read-only share links pass the project key inside the URL hash fragment (`#<base64Key>`), which browsers never transmit in HTTP requests to the server.
- **Privacy-Preserving Tag Hashing:** Tag labels are encrypted for display and hashed via `SHA-256(tag + salt + projectId)` to support structured indexing without exposing plaintext metadata.

---

## ✨ Key Features

### 📝 Encrypted Markdown Workspace
- **Hierarchical file tree** with nested folders and Markdown documents.
- **CodeMirror 6 editor** with live preview supporting GitHub Flavored Markdown (GFM), syntax-highlighted code blocks (`rehype-highlight`), LaTeX math (`rehype-katex`), GitHub alerts, and custom Markdown toolbar commands.

### 🕸️ Interactive 2D Knowledge Graph
- Force-directed knowledge graph powered by `react-force-graph-2d` and `d3-force`.
- Visualizes connections between **projects**, **notes**, **bi-directional links** (backlinks & outgoing links), and **tags**.
- Real-time simulation controls (charge strength, gravity, collision radius, particle speed) and toggleable graph layers.

### 🕒 Encrypted Version History
- Stores encrypted historical snapshots (`FileHistory`) for notes with timestamps and author metadata.
- Browse past revisions and restore previous document states seamlessly on the client.

### 🤝 Collaboration & Project Management
- Invite collaborators to encrypted workspaces via RSA key wrapping with role-based access (`Viewer`, etc.).
- Project metadata tracking with **statuses** (`Planning`, `Active`, `Hold`, `Completed`) and **priorities** (`Low`, `Medium`, `High`).
- One-click zero-knowledge public/read-only sharing.

### 🎨 Customization & Performance
- Built with **Material UI 7** and smooth **Framer Motion** transitions.
- Custom accent & ambient orb color picker (`react-colorful`), switchable application themes, and a dedicated **Performance Mode** for lightweight rendering.

---

## 🛠 Tech Stack
| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript 5.9, Vite 7, React Router 7, Axios |
| **UI & Animation** | Material UI (MUI) 7, Emotion, Framer Motion 12, `react-colorful` |
| **Editor & Graph** | CodeMirror 6 (`@uiw/react-codemirror`), `@uiw/react-md-editor`, `rehype-highlight`, `rehype-katex`, `react-force-graph-2d`, `d3-force` |
| **Client Cryptography** | Native Web Crypto API (`AES-GCM`, `RSA-OAEP`, `PBKDF2`, `SHA-256`), IndexedDB |
| **Backend** | ASP.NET Core (.NET 10), C#, Entity Framework Core 9, Swashbuckle (Swagger) |
| **Auth & Database** | ASP.NET Core Identity, JWT Bearer Authentication, MySQL (`Pomelo.EntityFrameworkCore.MySql`) |

---

## 📂 Project Structure

```text
ciphra/
├── react/                              # Frontend SPA (React + TypeScript + Vite)
│   └── src/
│       ├── api/                        # Axios HTTP client configuration
│       ├── components/
│       │   ├── auth/                   # Route guards (RequireAuth / RequireUnAuth)
│       │   ├── context/                # Application state, themes, notifications
│       │   ├── motion/                 # Framer Motion animated UI primitives
│       │   ├── special components/     # Interactive 2D Force Graph (GraphView)
│       │   └── widgets/                # Sidebars, CodeMirror editor, preview, dialogs, history/links/tags
│       ├── hooks/                      # Graph loading, file upload, Markdown command hooks
│       ├── pages/                      # Home, Login, Register, User, Workspace, SharePage
│       └── services/                   # Crypto engine (DCrypto), Auth, Projects, Files, Tags, Users
└── ASP_Server/
    └── ASP_Server/                     # Backend Web API (.NET 10)
        ├── Controllers/                # AuthController, ProjectsController, FilesController
        ├── Data/                       # EF Core ApplicationDbContext
        ├── DTOs/                       # Request & response contracts
        ├── Migrations/                 # MySQL database migrations
        └── Models/                     # ApplicationUser, Project, ProjectMember, File, FileHistory, FileLink, Tag
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js 20+](https://nodejs.org/) & `npm`
- [.NET 10 SDK](https://dotnet.microsoft.com/)
- [MySQL 8+](https://www.mysql.com/)
  
### 1. Clone the repository

```bash
git clone https://github.com/unmappt/ciphra.git
cd ciphra
```

### 2. Configure and run the backend
Update the MySQL connection string and JWT signing key in `ASP_Server/ASP_Server/appsettings.json` (or configure them via `dotnet user-secrets` / environment variables):

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=AppDB;User=root;Password=your_password;"
  },
  "Jwt": {
    "Site": "https://localhost:7173",
    "SigningKey": "replace-with-a-strong-secret-key-at-least-32-chars",
    "ExpiryInDays": "30"
  }
}
```

Apply EF Core migrations and start the API with the `https` launch profile:

```bash
cd ASP_Server/ASP_Server
dotnet ef database update
dotnet run --launch-profile https
```

The backend API will be available at `https://localhost:7173` (and `http://localhost:5269`).
### 3. Install and run the frontend

```bash
cd react
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.
> **Note:** The frontend Axios client (`react/src/api/axios.ts`) points to `https://localhost:7173/api` by default, and backend CORS is configured for `http://localhost:5173`. If you run the backend with a self-signed dev certificate, make sure it is trusted (`dotnet dev-certs https --trust`).

---

## ⚠️ Security Notice
Ciphra implements client-side end-to-end encryption using standard Web Crypto API primitives (`PBKDF2`, `AES-256-GCM`, `RSA-OAEP`). However, it has **not** undergone an independent third-party cryptographic security audit and should be evaluated accordingly before storing highly sensitive production secrets.

---

<div align="center">
  <sub>© 2026 Ciphra · Built with privacy in mind</sub>
</div>
