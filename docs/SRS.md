# Software Requirements Specification (SRS)
## CollectFlow — Intelligent Collection Operations and Recovery Management Platform

**Version:** 1.0 (Final Release — Phase 3)  
**Author:** Diether F. Ocampo  
**Course:** Advanced Software Engineering — Semester Project  
**Implementation Target:** `phase3/` (Python 3.12 + MySQL 8.4 + Docker Compose)

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the functional, non-functional, security, and data requirements for **CollectFlow**, a web-based collection operations and recovery management platform for multi-client collection agencies. It establishes full traceability from the Phase 1 Project Proposal (`collectflow-proposal.txt`) to the implemented Phase 3 application (`phase3/`).

### 1.2 Scope
CollectFlow centralizes the lifecycle of delinquent collection accounts across five organizational roles:
- **System Administrator (`admin`)**
- **Collection Supervisor (`supervisor`)**
- **Collector (`collector`)**
- **Client (`client`)**
- **Management (`management`)**

The platform supports client portfolio separation, automated account numbering, collector queue prioritization, promise-to-pay (PTP) lifecycle monitoring, payment recording, broken-promise follow-up task generation, local AI-assisted interaction summarization with human review, strategy simulation, and immutable audit logging.

### 1.3 Definitions and Acronyms
- **PTP (Promise-to-Pay):** A debtor commitment to pay a specified amount by a due date.
- **DPD (Days Past Due):** Number of days an account has been overdue.
- **RBAC (Role-Based Access Control):** Server-enforced permission model restricting routes and data scopes by user role.
- **AIS (Audit/Interaction Summary):** Structured local summary draft generated from collector notes prior to human confirmation.

---

## 2. System Stakeholders and Role Matrix

| Role | Code | Read Scope | Write / Mutation Scope |
| --- | --- | --- | --- |
| **System Administrator** | `admin` | All agency accounts, promises, payments, activities, tasks, clients, users, audit logs, reports, strategy simulator | Create/update/delete accounts, promises, payments, activities, tasks, clients, users; manage user activation; change password |
| **Collection Supervisor** | `supervisor` | All agency accounts, promises, payments, activities, tasks, clients, collector queues, reports, strategy simulator | Create/assign/update accounts; create/update promises, payments, activities, tasks; create clients |
| **Collector** | `collector` | Only accounts assigned to their `full_name`, and associated promises, payments, activities, and tasks | Update assigned account status; create promises, payments, activities, and self-assigned tasks; update own tasks |
| **Client** | `client` | Only accounts, activities, and reports linked to their assigned `client_name` portfolio | None (Read-only) |
| **Management** | `management` | Organization-level dashboard metrics, reports, and strategy simulator | None (Read-only) |

---

## 3. Functional Requirements

### 3.1 Authentication, Session Management, and RBAC
- **FR-01 — User Authentication:** Users shall authenticate via `POST /api/login` using username and password. Passwords shall be verified against PBKDF2-SHA256 salted hashes.
- **FR-02 — Session Lifecycle:** Successful login shall issue an `HttpOnly` session cookie backed by a SHA-256 hashed token in the `sessions` table with an expiration timestamp. `POST /api/logout` shall revoke the active session.
- **FR-03 — Password Management:** Authenticated users shall be able to update their own password via `POST /api/password`.
- **FR-04 — Server-Enforced RBAC:** Every `/api/*` endpoint (except `/health`, `/api/login`, `/api/logout`) shall verify a valid session and check role permissions (`ROLE_PERMISSIONS` in `logic.py` and route guards in `server.py`).
- **FR-05 — Data Scoping:**
  - `collector` queries shall filter accounts, promises, payments, activities, and tasks to records assigned to the authenticated user's `full_name`.
  - `client` queries shall filter accounts and metrics to records matching the authenticated user's `client_name`.

### 3.2 User and Client Portfolio Management
- **FR-06 — User Administration (`admin` only):** Administrators shall create users (`POST /api/users`) with role (`admin`, `supervisor`, `collector`, `client`, `management`), optional `client_name` association, activate/deactivate accounts (`PATCH /api/users/<id>`), and delete users (`DELETE /api/users/<id>`).
- **FR-07 — Client Portfolio Management:** Administrators and Supervisors shall create client portfolios (`POST /api/clients`) with unique names and industry classifications. Empty client portfolios may be deleted by `admin`.

### 3.3 Collection Account Management and Queue Prioritization
- **FR-08 — Account Creation & Auto-Numbering:** Administrators and Supervisors shall create accounts (`POST /api/accounts`) assigned to active `collector` users. Account numbers shall be generated automatically by MySQL via `account_number_sequence` in `ACC-<year>-<sequence>` format.
- **FR-09 — Account Updates & Reassignment:** Supervisors and Administrators may update account status, balance, aging (`days_past_due`), and collector assignment (`PATCH /api/accounts/<id>`). Collectors may update status on their assigned accounts.
- **FR-10 — Priority Classification:** The system shall classify account priority (`get_priority(days_past_due)`) as:
  - `High`: `days_past_due >= 60`
  - `Medium`: `30 <= days_past_due < 60`
  - `Low`: `days_past_due < 30`
- **FR-11 — Collector Workload Calculation:** The system shall compute per-collector account counts (`calculate_workload`) and expose active collector lists (`GET /api/collectors`).

### 3.4 Promise-to-Pay (PTP), Payments, and Follow-Up Tasks
- **FR-12 — Promise-to-Pay Lifecycle:** Users with write access shall create promises (`POST /api/promises`) linked to an account with amount, due date, and payment method. `refresh_promise_lifecycle()` shall transition overdue pending promises to `Broken` and automatically generate an `Open` follow-up task in `follow_up_tasks` assigned to the account's collector (enforcing `uq_follow_up_promise` idempotency).
- **FR-13 — Payment Recording & Balance Reduction:** Recording a payment (`POST /api/payments`) shall reduce the linked account's `balance` and mark a linked promise as `Fulfilled` when cumulative linked payments satisfy the promise amount. Admin deletion of a payment (`DELETE /api/payments/<id>`) shall reverse the balance deduction and recalculate promise status.
- **FR-14 — Follow-Up Task Management:** Supervisors/Admins may assign tasks to active collectors (`POST /api/tasks`); Collectors receive auto-assigned tasks on their own accounts and may update task status (`PATCH /api/tasks/<id>`).

### 3.5 Activities, AI-Assisted Summarization, Analytics, and Audit
- **FR-15 — Activity Timeline & Assisted Summary:** Users shall record interaction logs (`POST /api/activities`). The frontend provides a local structured interaction-summary helper that drafts a summary from collector notes and requires explicit human review before submission.
- **FR-16 — Operational Analytics & Strategy Simulator:**
  - `GET /api/metrics` shall compute portfolio totals, recovery/overdue rate (`calculate_recovery_rate`), aging distribution, and collector workload scoped to the user's role.
  - The Strategy Simulator (`app.js`) shall reorder the accessible account queue by aging, balance, or upcoming promises for planning comparison.
- **FR-17 — Audit Trail:** Authentication events (`login`, `logout`) and all business/admin mutations (create, update, delete) shall write immutable records to `audit_logs`, viewable by `admin` via `GET /api/audit`.

---

## 4. Non-Functional Requirements

- **NFR-01 — Security:** Passwords shall use PBKDF2-SHA256 with per-password random salts. Sessions shall use cryptographically random tokens stored as SHA-256 hashes. Parameterized SQL queries shall be used across all database operations to prevent SQL injection.
- **NFR-02 — Data Integrity:** Foreign key constraints (`ON DELETE CASCADE` / `ON DELETE SET NULL`) and unique constraints (`account_number`, `username`, `uq_follow_up_promise`) shall be enforced in MySQL 8.4.
- **NFR-03 — Availability & Health Monitoring:** The application shall expose `GET /health` for container orchestration health checks, and Docker Compose shall enforce `mysql` health readiness before starting `collectflow`.
- **NFR-04 — Persistence:** Database state shall persist across container restarts via the named Docker volume `collectflow_mysql_data`.
- **NFR-05 — Portability & Deployment:** The full stack shall deploy cleanly via `docker compose up --build -d` with environment-variable configuration (`.env`).
- **NFR-06 — Maintainability:** Business logic (`logic.py`), persistence/HTTP routing (`server.py`), SQLite migration (`migrate_sqlite_to_mysql.py`), and frontend UI (`app.js`) shall remain modularly separated.
- **NFR-07 — Auditability:** Every state-changing API operation shall record actor identity, action name, details, and timestamp.
- **NFR-08 — Out-of-Scope / Future Modules:** Bulk CSV import, external LLM API calls, and outbound SMS/email delivery are explicitly deferred to post-coursework phases and documented as such.

---

## 5. Requirements Traceability Matrix

| Req ID | Module / File | API / Function | Verification |
| --- | --- | --- | --- |
| FR-01, FR-02, FR-03 | `phase3/server.py` | `hash_password`, `verify_password`, `login_user`, `revoke_session`, `change_password` | `test_password_hash_is_salted_and_verified` (`test_server.py`) |
| FR-04, FR-05 | `phase3/logic.py`, `phase3/server.py` | `ROLE_PERMISSIONS`, `role_can_access`, `account_scope`, `_authorize` | `test_role_permission_checks`, `test_*_rejects_anonymous_request` |
| FR-06, FR-07 | `phase3/server.py`, `phase3/app.js` | `add_user`, `set_user_active`, `add_client`, `delete_record` | Admin & Supervisor UI screenshots + API checks |
| FR-08, FR-09 | `phase3/server.py` | `add_account`, `generate_account_number`, `update_account` | Admin, Supervisor, Collector UI screenshots |
| FR-10, FR-11 | `phase3/logic.py`, `phase3/app.js` | `get_priority`, `calculate_workload`, `get_collectors` | `test_priority_ranking`, `test_workload_distribution`, `tests.js` |
| FR-12, FR-13, FR-14 | `phase3/server.py` | `add_promise`, `refresh_promise_lifecycle`, `add_payment`, `add_task`, `update_task` | Role workflow screenshots (`*-promises.png`, `*-tasks.png`) |
| FR-15, FR-16 | `phase3/app.js`, `phase3/server.py`, `phase3/logic.py` | `add_activity`, `get_metrics`, `calculate_recovery_rate`, Strategy Simulator | `test_recovery_rate`, `*-reports.png`, `*-strategy.png` |
| FR-17 | `phase3/server.py` | `create_audit_entry`, `get_audit_logs` | `admin-audit.png` |
| NFR-03, NFR-04, NFR-05 | `phase3/Dockerfile`, `phase3/docker-compose.yml` | `/health`, `collectflow_mysql_data` | `install_test_environment.sh` & Compose healthcheck |
