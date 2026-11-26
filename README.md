# Shree Ram Construction Materials Platform (MERN Stack)

A production-ready, enterprise-grade construction material ordering and enquiry platform built for single-supplier building material merchants in Indore, Madhya Pradesh.

---

## 🏗️ 1. Business & Architectural Concept

- **Single Business Authority**: The platform is built exclusively for a single construction supplier merchant. There are no competing third-party vendors.
- **Location & Market Focus**: Pre-configured for Indore and regional hubs (Vijay Nagar, Palasia, Rau, Silicon City, Pithampur bypass, Dewas Naka).
- **Core Product Lines**: OPC/PPC Cement (UltraTech, Ambuja, ACC), Fe 550D TMT Steel (Tata Tiscon, Jindal Panther), River Sand & M-Sand, Red Clay Bricks & AAC Blocks, Blue Metal Gitti Aggregate, Drainage & Plumbing Pipes (Supreme, Astral), and Electrical Cables (Havells).
- **Units Accuracy**: Multi-unit precision with explicit per-unit rates (Bag, Tonne, CFT, Pieces, Bundle, Tractor Load).
- **Persistent WhatsApp Click-to-Chat**: Enquiries are saved in MongoDB first, generating an enquiry reference ID before launching WhatsApp.

---

## 🛠️ 2. Technology Stack

- **Frontend**: React 18, Vite 6, Tailwind CSS, React Router DOM v6, Axios, Lucide React icons.
- **Backend**: Node.js (v22+), Express.js (ES modules), REST APIs.
- **Database**: MongoDB (Local or MongoDB Atlas) via Mongoose with indexes, validations, and auto-decremented inventory.
- **Security**: JWT authentication, HttpOnly cookies, bcryptjs (10 rounds), Helmet HTTP security headers, CORS allowlist, Express Rate Limiter, Express-Validator.
- **Integrations**: WhatsApp Click-to-Chat (`wa.me`), Cash on Delivery / Bank RTGS on site arrival.

---

## 👥 3. Default Login Credentials (Seeded)

| Portal / Role | Email Address | Password | Permissions & Scope |
| :--- | :--- | :--- | :--- |
| **Owner / Super-Admin** | `owner@shreeconstruction.com` | `OwnerSecure#2026` | Complete platform control, staff creation, permission assignment, price updates, business settings. |
| **Staff Member** | `staff@shreeconstruction.com` | `StaffSecure#2026` | Dispatch supervisor permissions (`products:manage`, `inventory:manage`, `enquiries:manage`). |
| **Customer** | `customer@gmail.com` | `Customer#2026` | Public browsing, quotation submission, cart checkout, personal order history. |

---

## 🚀 4. Quick Start Guide

### Prerequisites
- Node.js `v20+` or `v22+`
- MongoDB running locally on `mongodb://127.0.0.1:27017` or a MongoDB Atlas URI in `.env`

### Installation & Setup
```bash
# 1. Install all dependencies (root, server, and client)
npm run install:all

# 2. Seed the database with Indore construction products, categories, and owner
npm run seed

# 3. Run automated backend integration test suite
npm run test:server

# 4. Start both Server (Port 5000) and Client (Port 5173) concurrently
npm run dev
```

Alternatively, on Windows, double-click:
```cmd
start-platform.bat
```

---

## 🔐 5. Role-Based Access Control (RBAC) Matrix

| Module / Action | Owner | Staff (Assigned) | Staff (Unassigned) | Customer / Guest |
| :--- | :---: | :---: | :---: | :---: |
| Browse Products & Filter | ✅ | ✅ | ✅ | ✅ |
| Request WhatsApp Quotation | ✅ | ✅ | ✅ | ✅ |
| Add to Cart & Checkout | ✅ | ✅ | ✅ | ✅ |
| View Personal Orders | ✅ | ✅ | ✅ | ✅ (Own only) |
| Manage Material Prices & Stock | ✅ | ✅ | ❌ | ❌ |
| Update Order Dispatch Status | ✅ | ✅ | ❌ | ❌ |
| Update Enquiry Status Stages | ✅ | ✅ | ❌ | ❌ |
| Create / Deactivate Staff | ✅ | ❌ | ❌ | ❌ |
| Assign Staff Permissions | ✅ | ❌ | ❌ | ❌ |
| Update Business WhatsApp & Address | ✅ | ❌ | ❌ | ❌ |
| View Security Audit Logs | ✅ | ❌ | ❌ | ❌ |

---

## 🌐 6. Production Deployment Guide

### A. Backend (Render / Railway)
1. Push the repository to GitHub.
2. In Render, create a new **Web Service**, set Root Directory to `server`.
3. Build Command: `npm install`
4. Start Command: `node server.js`
5. Configure Environment Variables in Render:
   - `PORT=5000`
   - `NODE_ENV=production`
   - `MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/construction_db?retryWrites=true&w=majority`
   - `JWT_SECRET=<strong_64_char_random_secret>`
   - `FRONTEND_URL=https://your-custom-domain.com`
   - `BUSINESS_WHATSAPP_NUMBER=919826012345`

### B. Frontend (Vercel)
1. In Vercel, import the repository and set Root Directory to `client`.
2. Framework Preset: **Vite**.
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Configure Environment Variables in Vercel:
   - `VITE_API_BASE_URL=https://your-backend-service.onrender.com/api`

### C. Custom Domain & HTTPS
1. In Vercel and Render dashboards, add your custom domain (`shreeconstruction.in` / `.com`).
2. Point your DNS A Records or CNAME records as instructed. SSL certificates are provisioned automatically."# Shivam-Construction-and-Materials" 
