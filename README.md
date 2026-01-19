# VayaLink Hotspot Pro 📡

VayaLink is a premium, cloud-managed hotspot solution designed for seamless internet access management. It features a robust FastAPI backend, a modern Next.js dashboard, and integrated billing via Netcash.

![VayaLink Logo](./frontend/public/logo-transparent.png)

## 🚀 Key Features

- **🌐 Captive Portal**: A beautiful, glassmorphic login and purchase experience for hotspot users.
- **💳 Integrated Billing**: Real-time payment processing via **Netcash Pay Now**.
- **📊 Admin Dashboard**: Comprehensive management of routers, vouchers, and users.
- **📈 Analytics & Reporting**: Track revenue, active sessions, and data usage in real-time.
- **📱 Mobile First**: Fully responsive design with dedicated mobile navigation.
- **🔐 Radius Authentication**: Powered by FreeRADIUS for secure voucher-based access.
- **🏢 Multi-tenancy**: Built-in support for multiple hotspot locations/tenants.

## 🛠️ Technology Stack

- **Frontend**: Next.js 14 (App Router), Tailwind CSS, Shadcn/UI, Lucide React.
- **Backend**: FastAPI, SQLAlchemy (Async), Pydantic, PostgreSQL.
- **Infrastructure**: Docker & Docker Compose, FreeRADIUS.
- **Payments**: Netcash Pay Now API.

## 🏗️ Project Structure

```text
/
├── backend/            # FastAPI application
├── frontend/           # Next.js web application
├── radius/             # FreeRADIUS configuration & Docker setup
└── docker-compose.yml  # Local development orchestration
```

## 🚦 Getting Started

### Prerequisites

- Docker & Docker Compose
- Node.js 18+
- Python 3.10+

### Local Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/tudonline/vayalink-hotspot-pro.git
   cd vayalink-hotspot-pro
   ```

2. **Configure Environment**:
   - Create `backend/.env` based on `backend/.env.example` (or provided keys).
   - Create `frontend/.env.local` for the `NEXT_PUBLIC_API_URL`.

3. **Start the Stack**:
   ```bash
   docker-compose up -d
   ```

4. **Run Development Servers**:
   - **Backend**: `cd backend && uvicorn app.main:app --reload`
   - **Frontend**: `cd frontend && npm run dev`

## 📱 Mobile Testing

To test on a mobile device on the same WiFi network, ensure the backend is running with `--host 0.0.0.0` and use your local machine's IP (e.g., `http://192.168.100.5:3000`).

---

© 2026 VayaLink Solutions. All rights reserved.
