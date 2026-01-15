# Frontend Plan: Next.js + Tailwind

## Phase 1: Design System & Auth [ ]
* [ ] Set up Next.js 14 (App Router).
* [ ] Integrate Shadcn/UI and Tailwind CSS for the component library.
* [ ] Build Login/Signup pages using `next-auth` or JWT-based flow.

## Phase 2: Tenant Dashboard [ ]
* [ ] **Overview Page:** Stats cards for "Total Revenue," "Active Users," and "Offline Routers."
* [ ] **Router Management:** List view with "Status Indicators" (Green/Red) based on VPN heartbeat.
* [ ] **Voucher Generator:** A form to create batches (e.g., "Generate 100 vouchers for 1GB/24hrs").

## Phase 3: The User Experience [ ]
* [ ] **Voucher Print View:** A clean, printable CSS layout for physical voucher cards.
* [ ] **External Captive Portal:** A mobile-first landing page that detects the user's MAC address and IP from the URL parameters sent by MikroTik.



## Phase 4: Analytics [ ]
* [ ] Integrate `Recharts` for usage graphs (Data consumed per day/month).
* [ ] Real-time "Active Sessions" table using WebSockets or SWR polling.