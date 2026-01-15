# Product Requirements Document: CloudLink Hotspot Pro

## 1. Executive Summary
CloudLink is a multi-tenant SaaS platform that allows ISPs and venue owners (Tenants) to manage MikroTik hotspots remotely. It provides centralized billing, voucher generation, and secure router connectivity without requiring public IPs on the hardware.

## 2. Target Audience
* **WISP Owners:** To manage suburban/rural internet distribution.
* **Hospitality Managers:** For hotels, cafes, and co-working spaces.
* **IT Managed Service Providers:** To offer "Hotspot-as-a-Service."

## 3. Functional Requirements
### 3.1 Tenant Management
* Self-service registration and subscription management.
* Multi-site support (one tenant, many locations/routers).
* Role-based access control (Admin, Manager, Staff).

### 3.2 Router & Network Management
* **Zero-Config Tunneling:** Auto-provisioning of WireGuard tunnels.
* **RADIUS Integration:** Centralized AAA (Authentication, Authorization, Accounting).
* **Real-time Monitoring:** Dashboard showing router heartbeat and active session counts.

### 3.3 Hotspot Billing & Vouchers
* **Voucher Engine:** Generate alphanumeric codes based on time, data, or speed.
* **Payment Gateway:** Integration with Stripe, PayPal, and local Mobile Money APIs.
* **Captive Portal:** Customizable, cloud-hosted splash pages for user login.

## 4. Non-Functional Requirements
* **Scalability:** Support for 10,000+ concurrent sessions.
* **Availability:** 99.9% uptime for the RADIUS authentication engine.
* **Security:** Data encryption at rest and WireGuard encryption for all router traffic.