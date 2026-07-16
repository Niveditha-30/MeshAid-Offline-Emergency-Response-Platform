# 🚨 MeshAid — Decentralized Offline Emergency Response Hub

MeshAid is a resilient, full-stack, offline-first crisis management platform designed to coordinate localized disaster relief, peer-to-peer resource sharing, and emergency diagnostics during cellular blackout events.

### 🌐 Live Deployments
* **Client Frontend (Netlify):** [https://meshaid.netlify.app/](https://meshaid.netlify.app/)
* **API Backend (Render):** [https://meshaid-backend.onrender.com](https://meshaid-backend.onrender.com)

---

## ⚡ Core Resiliency Features

### 📡 1. Decentralized SOS Broadcast
* **Hop-by-Hop Propagation:** Automatically packages victim GPS coordinates, battery diagnostic levels, emergency descriptions, audio recordings, and photo attachments.
* **Offline Cache:** Queue distress telemetry locally inside IndexedDB during complete cellular blackouts. Telemetry automatically syncs to the server the moment a network link is re-established.

### 🗺️ 2. Disaster Map Cache (Leaflet Offline)
* **Local Cache Storage:** Leverages browser Cache Storage to download and serve OpenStreetMap tiles without an internet connection.
* **Triangulation Routing:** Dynamically calculates routes from the responder's current location to emergency markers (Hospitals, shelters, police centers) using offline math coordinates.

### 🩺 3. Paramedic Emergency QR HUD
* **Scannable Medical Card:** Generates a custom offline QR card. Paramedics and triage personnel can scan the card using any QR camera to instantly read critical health fields (Blood type, drug allergies, DNR status, primary physician, and ICE contacts).
* **IndexedDB Encryption:** Keeps sensitive health metrics locked locally to the browser data store.

### 🏥 4. Indian Localized Helplines & First Aid
* **Triage Index:** Fully localized to Indian emergency standards, replacing `911` with the National Emergency Number `112`.
* **Click-to-Call Helplines:** Quick directory to key Indian services including Ambulance (108 & 102), State Health Line (104), NHP support, and Red Cross Blood Banks.
* **Animated CPR & Trauma Guides:** Step-by-step instructions for CPR, heart attacks, bleeding, burns, and fractures.

### 🍎 5. Peer-to-Peer Resource Hub & Bulletins
* **Supplies Registry:** Post listings for clean drinking water, medical kits, shelter vacancies, and transport.
* **Missing Persons Board:** Post bulletins of missing loved ones with status markers, last-seen locations, and contact photos.

---

## 🛠️ Technology Stack
* **Frontend:** React 19, TypeScript, Vite, Tailwind CSS (Glassmorphism design, radial glows, and mount animations).
* **Backend:** Node.js, Express.js (Includes custom CORS header middleware for external domains).
* **Storage:** Client-side IndexedDB (offline-first state management) + Server-side `db.json` database.

---

## 🚀 Run Locally

### Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher)
* [Bun](https://bun.sh/) (Optional but recommended)

### Setup Instructions
1. **Clone the repository:**
   ```bash
   git clone https://github.com/Niveditha-30/MeshAid-Offline-Emergency-Response-Platform.git
   cd MeshAid-Offline-Emergency-Response-Platform
   ```
2. **Install dependencies:**
   ```bash
   npm install
   # Or using Bun:
   bun install
   ```
3. **Configure Environment Variables:**
   Create a `.env` file in the root directory:
   ```env
   GEMINI_API_KEY="your_api_key_here"
   JWT_SECRET="your_custom_jwt_secret"
   ```
4. **Start the development server:**
   ```bash
   npm run dev
   # Or:
   bun run dev
   ```
5. Open your browser and navigate to `http://localhost:3000`.

---

## ☁️ Production Deployment

### Frontend (Netlify)
1. Import this repository into Netlify.
2. Set the Build Command to `npm run build` and the Publish Directory to `dist`.
3. Add the following environment variable to link your backend:
   * **Key:** `VITE_API_URL`
   * **Value:** `https://your-backend.onrender.com`

### Backend (Render)
1. Create a **Web Service** on Render pointing to this repository.
2. Choose **Node** runtime.
3. Set Build Command to `npm install && npm run build` and Start Command to `npm start`.
4. Add the following Environment Variable under Settings:
   * **Key:** `DATABASE_FILE`
   * **Value:** `/opt/meshaid-db/db.json` *(Or omit if running on Render's stateless Free plan)*
