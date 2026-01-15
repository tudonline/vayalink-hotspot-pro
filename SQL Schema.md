CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

---

-- APPLICATION LAYER (Multi-Tenancy & Business Logic)

---

-- 1. Tenants (The ISP/Business Owners)
CREATE TABLE tenants (
id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
name VARCHAR(255) NOT NULL,
slug VARCHAR(100) UNIQUE NOT NULL, -- e.g., 'star-coffee-shop'
email VARCHAR(255) UNIQUE NOT NULL,
created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Staff/Admin Users (Login to Dashboard)
CREATE TABLE dashboard_users (
id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
email VARCHAR(255) UNIQUE NOT NULL,
password_hash VARCHAR(255) NOT NULL,
role VARCHAR(50) DEFAULT 'admin', -- 'admin', 'staff'
created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Internet Plans (Product Definitions)
CREATE TABLE plans (
id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
name VARCHAR(100) NOT NULL, -- e.g., '1GB Daily', '5Mbps Monthly'
download_rate_limit VARCHAR(50), -- e.g., '5M' (for Mikrotik-Rate-Limit)
upload_rate_limit VARCHAR(50), -- e.g., '2M'
data_quota_bytes BIGINT, -- Total bytes allowed (e.g., 1073741824 for 1GB)
time_limit_seconds INT, -- Total time allowed (e.g., 86400 for 24h)
price DECIMAL(10, 2),
created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Routers (NAS - Network Access Servers)
-- Linked to 'nas' table below for FreeRADIUS
CREATE TABLE routers (
id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
name VARCHAR(255) NOT NULL,
nasname VARCHAR(128) UNIQUE NOT NULL, -- WireGuard Internal IP of the Router
secret VARCHAR(60) NOT NULL, -- RADIUS Shared Secret
wg_config TEXT, -- Store the WireGuard Private/Public Key info
status VARCHAR(20) DEFAULT 'offline',
last_heartbeat TIMESTAMP WITH TIME ZONE
);

-- 5. Vouchers (The codes customers buy)
CREATE TABLE vouchers (
id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
plan_id UUID REFERENCES plans(id),
code VARCHAR(20) UNIQUE NOT NULL, -- The high-entropy code
status VARCHAR(20) DEFAULT 'available', -- 'available', 'used', 'expired'
created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
used_at TIMESTAMP WITH TIME ZONE,
expires_at TIMESTAMP WITH TIME ZONE
);

---

-- RADIUS LAYER (Standard FreeRADIUS Schema)

---

-- NAS Table: Authorized routers that can talk to RADIUS
CREATE TABLE nas (
id SERIAL PRIMARY KEY,
nasname VARCHAR(128) NOT NULL,
shortname VARCHAR(32),
type VARCHAR(30) DEFAULT 'other',
ports INT,
secret VARCHAR(60) NOT NULL,
server VARCHAR(64),
community VARCHAR(50),
description VARCHAR(200) DEFAULT 'RADIUS Client'
);
CREATE INDEX nas_nasname ON nas (nasname);

-- RadCheck: Credentials lookup (FastAPI populates this from 'vouchers')
CREATE TABLE radcheck (
id SERIAL PRIMARY KEY,
username VARCHAR(64) NOT NULL DEFAULT '',
attribute VARCHAR(64) NOT NULL DEFAULT '',
op VARCHAR(2) NOT NULL DEFAULT '==',
value VARCHAR(253) NOT NULL DEFAULT ''
);
CREATE INDEX radcheck_username ON radcheck (username, attribute);

-- RadReply: User-specific reply attributes (e.g. static IPs or disconnects)
CREATE TABLE radreply (
id SERIAL PRIMARY KEY,
username VARCHAR(64) NOT NULL DEFAULT '',
attribute VARCHAR(64) NOT NULL DEFAULT '',
op VARCHAR(2) NOT NULL DEFAULT '=',
value VARCHAR(253) NOT NULL DEFAULT ''
);
CREATE INDEX radreply_username ON radreply (username, attribute);

-- RadGroupReply: Plan-level attributes (Speed limits go here)
-- Example: attribute='Mikrotik-Rate-Limit', value='5M/5M'
CREATE TABLE radgroupreply (
id SERIAL PRIMARY KEY,
groupname VARCHAR(64) NOT NULL DEFAULT '',
attribute VARCHAR(64) NOT NULL DEFAULT '',
op VARCHAR(2) NOT NULL DEFAULT '=',
value VARCHAR(253) NOT NULL DEFAULT ''
);
CREATE INDEX radgroupreply_groupname ON radgroupreply (groupname, attribute);

-- RadUserGroup: Links Vouchers to Plans
CREATE TABLE radusergroup (
id SERIAL PRIMARY KEY,
username VARCHAR(64) NOT NULL DEFAULT '',
groupname VARCHAR(64) NOT NULL DEFAULT '',
priority INT NOT NULL DEFAULT 1
);
CREATE INDEX radusergroup_username ON radusergroup (username);

-- RadAcct: Real-time accounting logs (FreeRADIUS populates this)
CREATE TABLE radacct (
radacctid BIGSERIAL PRIMARY KEY,
acctsessionid VARCHAR(64) NOT NULL DEFAULT '',
acctuniqueid VARCHAR(32) NOT NULL DEFAULT '',
username VARCHAR(64) NOT NULL DEFAULT '',
groupname VARCHAR(64) NOT NULL DEFAULT '',
realm VARCHAR(64) DEFAULT '',
nasipaddress INET NOT NULL,
nasportid VARCHAR(32) DEFAULT NULL,
nasporttype VARCHAR(32) DEFAULT NULL,
acctstarttime TIMESTAMP WITH TIME ZONE,
acctupdatetime TIMESTAMP WITH TIME ZONE,
acctstoptime TIMESTAMP WITH TIME ZONE,
acctinterval INT DEFAULT NULL,
acctsessiontime BIGINT DEFAULT NULL,
acctauthentic VARCHAR(32) DEFAULT NULL,
connectinfo_start VARCHAR(50) DEFAULT NULL,
connectinfo_stop VARCHAR(50) DEFAULT NULL,
acctinputoctets BIGINT DEFAULT NULL,
acctoutputoctets BIGINT DEFAULT NULL,
calledstationid VARCHAR(50) NOT NULL DEFAULT '',
callingstationid VARCHAR(50) NOT NULL DEFAULT '',
acctterminatecause VARCHAR(32) NOT NULL DEFAULT '',
servicetype VARCHAR(32) DEFAULT NULL,
framedprotocol VARCHAR(32) DEFAULT NULL,
framedipaddress INET DEFAULT NULL
);
CREATE INDEX radacct_active_session_idx ON radacct (acctuniqueid) WHERE acctstoptime IS NULL;

-- RadPostAuth: Log of every authentication attempt
CREATE TABLE radpostauth (
id BIGSERIAL PRIMARY KEY,
username VARCHAR(64) NOT NULL DEFAULT '',
pass VARCHAR(64) NOT NULL DEFAULT '',
reply VARCHAR(32) NOT NULL DEFAULT '',
authdate TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
