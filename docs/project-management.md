# Project Management Artifacts
## CollectFlow — Agile/Scrum Backlog, Sprint Reports, and Timeline

**Project Manager / Developer:** Diether F. Ocampo  
**Methodology:** Agile/Scrum-inspired iterative delivery across 4 semester milestones (8 Sprints)

---

## 1. Semester Milestone Schedule vs. Completion

| Course Milestone | Target Date | Sprints | Deliverables | Status |
| --- | --- | --- | --- | --- |
| **Weeks 1–3: Proposal + SRS** | Sep 21, 2026 | Sprint 1 | [Project Proposal](../CollectFlow_Project_Proposal-Diether%20F.%20Ocampo.pdf), [SRS](SRS.md) | Completed |
| **Weeks 4–6: System Design + Initial Prototype** | Oct 5, 2026 | Sprint 2 | [Phase 2 System Design](../phase2/system-design.md), [Phase 2 Prototype](../phase2/index.html) | Completed |
| **Weeks 7–10: Development & Testing** | Oct 19, 2026 | Sprints 3–7 | [Phase 3 App](../phase3/server.py), [Logic & Server Tests](../phase3/test_server.py), [Dev & Test Plan](../phase3/development-and-testing.md) | Completed |
| **Weeks 11–13: Deployment + QA Reports** | Nov 9, 2026 | Sprint 8 | [Docker Compose](../phase3/docker-compose.yml), [Role & Workflow Guide](../phase3/docs/roles-and-workflows.md) (31 screenshots), [QA Report](quality-assurance-and-testing.md), [CI Workflow](../.github/workflows/ci.yml) | Completed |
| **Weeks 14–16: Final Presentation & Defense** | Nov 16, 2026 | Release | [Final System Architecture](system-architecture-and-design.md), [Presentation & Defense Guide](final-presentation-guide.md) | Ready |

---

## 2. Product Backlog (Prioritized)

| ID | User Story | Priority | Sprint | Status |
| --- | --- | --- | --- | --- |
| **PB-01** | As a stakeholder, I need a clear proposal and formal SRS defining roles and workflows. | High | 1 | Done |
| **PB-02** | As an architect, I need layered architecture, ERD, and an interactive UI prototype. | High | 2 | Done |
| **PB-03** | As a user, I need secure login, salted password hashing, and session cookies. | High | 3 | Done |
| **PB-04** | As an Admin, I need to create, activate/deactivate, and delete users with role/client scoping. | High | 3 | Done |
| **PB-05** | As a Supervisor/Admin, I need to manage client portfolios and auto-numbered accounts (`ACC-YYYY-NNN`). | High | 4 | Done |
| **PB-06** | As a Supervisor, I need to assign/reassign accounts to active Collectors and monitor workloads. | High | 4 | Done |
| **PB-07** | As a Collector, I need to log activities, create promises-to-pay, and record payments. | High | 5 | Done |
| **PB-08** | As the system, I need to detect overdue broken promises and auto-create follow-up tasks. | High | 5 | Done |
| **PB-09** | As Management/Client/Supervisor, I need role-scoped dashboards and recovery/aging reports. | Medium | 6 | Done |
| **PB-10** | As a Collector, I need an assisted interaction-note summary draft with human review. | Medium | 7 | Done |
| **PB-11** | As Management/Supervisor, I need a Strategy Simulator to compare queue prioritizations. | Medium | 7 | Done |
| **PB-12** | As an Admin, I need an immutable audit log of logins and all mutations. | High | 7 | Done |
| **PB-13** | As DevOps/QA, I need Docker Compose + MySQL 8 deployment, migration script, automated tests, and CI. | High | 8 | Done |
| **PB-14** | As an Agency, I want bulk CSV import, external LLM API, and SMS/email notifications. | Low | Future | Deferred (Backlog) |

---

## 3. Sprint Reports (Sprints 1–8)

### Sprint 1 — Requirements & Proposal
- **Goal:** Define project scope, problem statement, 5 roles, and 12 core capabilities.
- **Outcome:** Delivered `CollectFlow_Project_Proposal-Diether F. Ocampo.pdf` and formalized `SRS.md`.

### Sprint 2 — System Architecture & Initial Prototype
- **Goal:** Establish layered design, data model, and clickable browser prototype.
- **Outcome:** Delivered `phase2/system-design.md`, `phase2/index.html`, `phase2/app.js`, and `phase2/styles.css`.

### Sprint 3 — Authentication, Sessions & User Management
- **Goal:** Replace Phase 2 demo role-switcher with real backend auth and RBAC.
- **Outcome:** Implemented PBKDF2-SHA256 hashing, `sessions` table with SHA-256 token hashes, `ROLE_PERMISSIONS`, and Admin user lifecycle endpoints.

### Sprint 4 — Client Portfolios & Account Management
- **Goal:** Persist clients and accounts in MySQL with automated account numbering.
- **Outcome:** Added `clients`, `accounts`, and `account_number_sequence` tables; implemented `generate_account_number` and `account_scope` filtering.

### Sprint 5 — Collection Activities, PTP, Payments & Tasks
- **Goal:** Implement end-to-end collection workflow and broken-promise automation.
- **Outcome:** Added `promises`, `payments`, `follow_up_tasks`, and `activities` tables; built `refresh_promise_lifecycle()` and balance-reducing payment logic.

### Sprint 6 — Dashboards & Operational Analytics
- **Goal:** Provide real-time metrics, aging breakdowns, and collector workload charts/tables.
- **Outcome:** Implemented `GET /api/metrics`, `calculate_recovery_rate`, `calculate_workload`, and role-scoped report views.

### Sprint 7 — AI-Assisted Summary, Strategy Simulator & Audit Trail
- **Goal:** Deliver decision-support tools and full traceability.
- **Outcome:** Implemented local structured interaction-summary helper (human-in-the-loop), Strategy Simulator in `app.js`, and `audit_logs` recording.

### Sprint 8 — Containerization, Migration, QA & Documentation
- **Goal:** Package for reproducible deployment, migrate SQLite data, and complete QA.
- **Outcome:** Delivered `Dockerfile`, `docker-compose.yml` (MySQL 8.4 + healthcheck), `migrate_sqlite_to_mysql.py`, `install_test_environment.sh`, 31 role-verified screenshots in `phase3/docs/roles-and-workflows.md`, automated test suite, and GitHub Actions CI.
