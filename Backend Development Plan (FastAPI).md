# Backend Plan: FastAPI Implementation

## Phase 1: Environment & Multi-tenancy [ ]
* [ ] Initialize FastAPI with `uvicorn`.
* [ ] Set up SQLAlchemy (Async) with PostgreSQL.
* [ ] Implement Tenant Isolation: Use a `TenantMiddleware` to extract `tenant_id` from headers/JWT.
* [ ] Create Database Migrations using Alembic.

## Phase 2: RADIUS Integration [ ]
* [ ] Define RADIUS Schema: `radcheck` (auth), `radreply` (limits), `radacct` (logs).
* [ ] Configure FreeRADIUS Docker container to use the PostgreSQL DB.
* [ ] Implement a "Voucher-to-Radius" sync service that populates `radcheck` when a voucher is created.

## Phase 3: WireGuard & Provisioning [ ]
* [ ] Implement a WireGuard manager using `python-wireguard` or subprocess.
* [ ] Create the **Router Script Generator**: An endpoint that returns a `.rsc` file containing:
    * WireGuard interface setup.
    * RADIUS Client config pointing to the VPN Gateway IP.
    * Firewall NAT rules for the Captive Portal.

## Phase 4: Billing & Workers [ ]
* [ ] Set up Celery for background tasks.
* [ ] Create a task to "Kill Sessions": If a voucher expires, the API sends a `POD` (Packet of Disconnect) to the router.
* [ ] Implement Payment Webhooks (Stripe/M-Pesa).