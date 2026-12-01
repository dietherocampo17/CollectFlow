# Final Presentation & Technical Defense Guide
## CollectFlow — Weeks 14–16 Submission & Demo Script

**Presenter:** Diether F. Ocampo  
**Target URL:** `http://localhost:8001` (via `docker compose up --build -d` in `phase3/`)

---

## 1. Recommended Slide Deck Structure (10–12 Slides)

1. **Title Slide:** CollectFlow — Intelligent Collection Operations & Recovery Management Platform.
2. **Problem Statement:** Fragmented spreadsheets, delayed broken-promise detection, lack of multi-client isolation, and opaque collector workloads.
3. **Solution Overview:** Centralized 5-role platform with automated PTP lifecycle, payment reconciliation, assisted interaction summaries, and strategy simulation.
4. **Requirements & RBAC Model:** Summary of [SRS](SRS.md) and the 5-role permission & scoping matrix (`admin`, `supervisor`, `collector`, `client`, `management`).
5. **System Architecture & Evolution:** Layered architecture ([System Architecture](system-architecture-and-design.md)), explaining the shift from Phase 2 static prototype to Phase 3 Python + MySQL 8 + Docker.
6. **Database Design (ERD):** 10 normalized MySQL 8.4 tables with foreign-key cascades and `account_number_sequence`.
7. **Design Patterns & Security:** Front Controller (`CollectFlowHandler`), `DatabaseConnection` wrapper, Policy RBAC (`ROLE_PERMISSIONS` + `account_scope`), PBKDF2-SHA256 + `HttpOnly` DB sessions, and `audit_logs`.
8. **Live System Demo:** Walkthrough across Admin, Supervisor, Collector, Client, and Management views.
9. **Testing & Quality Assurance:** Unit tests (`test_logic.py`), HTTP auth tests (`test_server.py`), 31-screenshot role verification, and GitHub Actions CI ([ci.yml](../.github/workflows/ci.yml)).
10. **Deployment & DevOps:** Docker Compose multi-container setup with MySQL healthchecks, named volume persistence, and SQLite-to-MySQL migration.
11. **Trade-offs & Future Roadmap:** Local human-in-the-loop summary vs. external LLM API; future CSV bulk import and SMS/email notifications.
12. **Conclusion & Q&A.**

---

## 2. Live System Demo Script (10 Minutes)

### Pre-Demo Checklist
```bash
cd /home/diether/Desktop/CollectFlowProject/phase3
docker compose up --build -d
docker compose ps   # Verify mysql and collectflow are healthy
curl -s http://localhost:8001/health
```

### Step-by-Step Walkthrough
1. **Health & Auth Guard (1 min):**
   - Show `/health` returning OK.
   - Sign in as **System Administrator** (`COLLECTFLOW_ADMIN_USERNAME` from `.env`).
2. **Admin Setup & Governance (2 min):**
   - Open **User Administration**: show role creation (`Collector`, `Supervisor`, `Client` linked to a portfolio, `Management`).
   - Open **Client Portfolios** and **Audit Log** to show login and user-creation traceability.
3. **Supervisor Operations (2 min):**
   - Sign in as **Collection Supervisor**.
   - Create a new account (highlight auto-generated `ACC-YYYY-NNN` ID from MySQL) and assign it to an active Collector.
   - Assign a follow-up task and inspect **Reports** and **Strategy Simulator**.
4. **Collector Execution & PTP Lifecycle (3 min):**
   - Sign in as **Collector**: highlight that only assigned accounts are visible.
   - Log an interaction using the **Assisted Summary Helper** (emphasize human review before saving).
   - Create a **Promise-to-Pay**, then record a **Payment** (show account balance decreasing and promise transitioning to `Fulfilled`).
   - Show an overdue broken promise automatically generating an `Open` follow-up task.
5. **Client & Management Views (2 min):**
   - Sign in as **Client**: show portfolio-only read-only isolation.
   - Sign in as **Management**: show organization-level analytics and **Strategy Simulator** reordering queues by aging, balance, or upcoming promises.

---

## 3. Technical Defense Q&A Preparation

**Q1: Why did you implement Phase 3 with Python `ThreadingHTTPServer` + MySQL 8 instead of Next.js + FastAPI + PostgreSQL from the Phase 1 proposal?**  
> *Answer:* Moving to a zero-build vanilla HTML/CSS/JS frontend and a modular Python 3.12 backend (`server.py` + `logic.py`) with MySQL 8.4 reduced dependency overhead and build complexity while still delivering every core architectural requirement: layered separation, RESTful JSON APIs, PBKDF2-SHA256 authentication, DB-backed sessions, server-enforced RBAC, and containerized deployment.

**Q2: How do you prevent a Collector or Client from accessing another portfolio's data via direct API calls?**  
> *Answer:* The UI hides unauthorized tabs, but enforcement is strictly server-side. Every route calls `_authorize(module)` against `ROLE_PERMISSIONS`, and SQL queries apply `account_scope(user)` to filter rows by `collector = user["full_name"]` for Collectors and `client = user["client_name"]` for Clients.

**Q3: How do you ensure broken promises do not create duplicate follow-up tasks?**  
> *Answer:* The `follow_up_tasks` table defines a `UNIQUE KEY uq_follow_up_promise (promise_id)`, and `refresh_promise_lifecycle()` uses idempotent insertion so repeated refreshes never duplicate tasks for the same broken promise.

**Q4: Is the AI-assisted summary connected to an external LLM?**  
> *Answer:* No—for reliability, data privacy, and offline reproducibility, the prototype implements a local structured template helper with a mandatory human-in-the-loop review step before saving to `activities`. The architecture cleanly supports swapping in an external LLM API in a future release.
