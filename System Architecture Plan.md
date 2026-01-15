# System Architecture Plan

## 1. High-Level Diagram
The system follows a "Cloud-Control" pattern where the router is a thin client and the cloud handles all logic.



## 2. Component Stack
* **Core API:** FastAPI (Asynchronous Python).
* **Database:** PostgreSQL (Relational data + RADIUS tables).
* **Cache/Queue:** Redis (Session caching + Celery background tasks).
* **Auth Engine:** FreeRADIUS (Using `rlm_sql` to connect to PostgreSQL).
* **VPN Gateway:** WireGuard (Installed on the API host or a dedicated gateway).
* **Reverse Proxy:** Nginx (Handling SSL and routing).

## 3. Data Flow
1.  **Connection:** User connects to Hotspot Wi-Fi.
2.  **Redirect:** Router redirects User to the Cloud Captive Portal.
3.  **Auth Request:** User enters voucher; Router sends RADIUS Access-Request via WireGuard Tunnel.
4.  **Verification:** FreeRADIUS queries PostgreSQL `vouchers` table via FastAPI logic.
5.  **Response:** FreeRADIUS sends Access-Accept with `Mikrotik-Rate-Limit` attributes.
6.  **Accounting:** Router sends periodic usage data to FreeRADIUS to track data/time limits.