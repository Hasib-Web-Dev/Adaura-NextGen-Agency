# AdAura Nextgen Agency - Premier Logistics & Parcel Delivery Platform

A premium logistics, shipping, and parcel delivery platform designed with a modern glassmorphic interface, automated carousel banners, real-time OTP tracking updates, and a global share widget.

---

## 🚀 Key Features

* **Redesigned Glassmorphic UI**: Beautiful frosted-glass controls, high-contrast layouts, and dynamic typography that adapt perfectly to **Light Mode** and **Dark Mode**.
* **Automated Banner Carousel**: Banner slides cycle automatically every 4 seconds, pause on mouse hover, support manual navigation (via responsive dots & left/right arrows), and feature a premium slide-up entry animation.
* **Circle Logo Styling**: Circular crop configurations applied dynamically to brand logos across navigation headers, sidebar panels, and auth forms.
* **Global Share Widget**: A floating bottom-left share action button (FAB) that opens a sharing drawer for **Facebook**, **Facebook Messenger**, **WhatsApp**, and **Copy Link** actions (utilizes the native Web Share API on mobile devices).
* **Automated Rider Payouts**: Credits riders with ৳30 earnings per completed delivery run automatically upon successful verification.
* **OTP-Verified Delivery**: Shipments are secured with a 6-digit SMS OTP confirmation flow before riders can mark orders as complete.
* **Dynamic Cost Calculator**: Multi-step booking form that calculates delivery charges instantly based on category, weight, and distance.
* **Real-Time Data Syncing**: Automatic background updates keeping the dashboards for Admins, Riders, and Customers fully synced.

---

## 📂 Project Structure

```text
AdAura Nextgen Agency/
├── BACKEND/                    # Node.js/Express.js Backend Server
│   ├── data/                   # Seed JSON files (Warehouses, Divisions, Reviews)
│   ├── db.js                   # MongoDB connection & local JSON DB fallback seeder
│   ├── index.js                # Express REST API routes & middleware
│   └── package.json
└── FRONTEND/                   # Vite + React Dashboard Client
    ├── public/                 # Static assets and favicon
    ├── src/
    │   ├── assets/             # Branding logo and high-res logistics banner assets
    │   ├── components/         # Reusable widgets (ShareWidget, Modals, Status Badges)
    │   ├── context/            # AuthContext (Mock Authentication & Theme handling)
    │   ├── pages/              # Navigation views and Dashboard panels
    │   ├── App.jsx             # React routing configurations
    │   └── index.css           # Global custom CSS styles (frosted glass, themes, keyframes)
```

---

## 🛠️ Tech Stack

* **Frontend**: React (v19), Vite, React Router, Recharts, SweetAlert2, Lucide Icons, Vanilla CSS
* **Backend**: Node.js, Express.js, JWT, CORS, MongoDB (falls back to local JSON database automatically)

---

## 🏃 How to Run the Project Locally

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed.

### 1. Run the Backend API Server
Open a terminal tab in VS Code and execute:
```bash
cd BACKEND
npm install
node index.js
```
The server will start on port `5000` with the output:
```text
Using Local JSON File Database Fallback.
AdAura Nextgen Agency Server running on port 5000
Server DB initialized in mode: local
```

### 2. Run the Frontend React Client
Open a **new terminal tab** in VS Code and execute:
```bash
cd FRONTEND
npm install

# Use npm.cmd if PowerShell script execution is restricted
npm.cmd run dev
```
Open **`http://localhost:5174/`** in your browser to view the application.

---

## 🔑 Mock Credentials for Local Testing
The database automatically seeds with default accounts. You can log in using any password:

* **System Admin**: `admin@adaura.com`
* **Speedy Rider**: `rider@adaura.com`
* **Regular Customer**: `user@adaura.com`
