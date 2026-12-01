# Software Quality Plan & Testing Reports
## CollectFlow — QA Strategy, CI/CD, and Verification Results

**Author:** Diether F. Ocampo  
**Test Targets:** `phase3/logic.py`, `phase3/server.py`, `phase3/app.js`

---

## 1. Software Quality Plan

### 1.1 Quality Objectives
1. **Correctness:** Priority classification, recovery rate calculations, workload counts, and promise/payment state transitions behave deterministically.
2. **Security & Authorization:** All protected `/api/*` routes reject unauthenticated requests (`401`) and enforce role/portfolio boundaries.
3. **Reliability:** Database constraints and idempotent task generation prevent duplicate follow-up tasks or orphaned records.
4. **Reproducibility:** Containerized deployment passes health checks and automated tests cleanly.

### 1.2 Code Review & Engineering Guidelines
- Keep pure domain calculations (`phase3/logic.py`) decoupled from HTTP/SQL plumbing (`phase3/server.py`).
- Use parameterized SQL queries (`%s` placeholders via `DatabaseConnection`) for all database reads and writes.
- Require explicit audit logging (`create_audit_entry`) on authentication and all state-mutating endpoints.
- Never commit `.env` files, database dumps, or hardcoded admin credentials.
- All PRs/pushes must pass the automated CI pipeline ([.github/workflows/ci.yml](../.github/workflows/ci.yml)).

### 1.3 CI/CD Pipeline Plan
1. **Trigger:** Push or Pull Request to `main`.
2. **Static & Compile Checks:** `python3 -m py_compile phase3/server.py phase3/logic.py phase3/migrate_sqlite_to_mysql.py`.
3. **Automated Unit & API Security Tests:** `python3 -m unittest test_logic.py test_server.py` (in `phase3/`).
4. **JavaScript Logic Tests:** `node phase3/tests.js` (when Node.js is available in CI).
5. **Container Build Verification:** `docker compose -f phase3/docker-compose.yml build` and config validation.

---

## 2. Unit Testing Report

### 2.1 Python Domain & Server Tests (`phase3/test_logic.py`, `phase3/test_server.py`)
**Command Executed:**
```bash
cd phase3 && python3 -m unittest test_logic.py test_server.py
```
**Observed Result:** `Ran 8 tests in 0.688s — OK` (0 failures, 0 errors, 0 skipped).

| Test Case | File | Purpose | Status |
| --- | --- | --- | --- |
| `test_priority_ranking` | `test_logic.py` | Verifies `get_priority` returns `High` (74 DPD), `Medium` (46 DPD), `Low` (18 DPD) | **PASS** |
| `test_recovery_rate` | `test_logic.py` | Verifies `calculate_recovery_rate` returns bounded percentage (0–100) | **PASS** |
| `test_workload_distribution` | `test_logic.py` | Verifies `calculate_workload` aggregates account counts per collector | **PASS** |
| `test_role_permission_checks` | `test_logic.py` | Verifies `role_can_access` across `admin`, `supervisor`, `collector`, `client`, `management` | **PASS** |
| `test_password_hash_is_salted_and_verified` | `test_server.py` | Verifies `hash_password` produces unique salts and `verify_password` validates/rejects accurately | **PASS** |
| `test_account_read_rejects_anonymous_request` | `test_server.py` | Verifies `GET /api/accounts` returns HTTP `401` without session | **PASS** |
| `test_account_write_rejects_anonymous_request` | `test_server.py` | Verifies `POST /api/accounts` returns HTTP `401` without session | **PASS** |
| `test_workflow_and_admin_routes_reject_anonymous_requests` | `test_server.py` | Verifies `/api/tasks`, `/api/payments`, `/api/activities`, `/api/audit` return HTTP `401` without session | **PASS** |

### 2.2 Frontend Logic Tests (`phase3/tests.js`)
- Covers `getPriority`, `calculateRecoveryRate`, and `calculateWorkload` in `phase3/app.js`.
- **Environment Note:** `node` was not installed in the current local sandbox (`node: command not found`), so `tests.js` is scheduled in the GitHub Actions CI job with `actions/setup-node`.

---

## 3. Integration & System Testing Report

### 3.1 API & Database Integration (`phase3/install_test_environment.sh`)
The environment installer provisions Docker + MySQL 8.4, runs `migrate_sqlite_to_mysql.py`, executes the Python `unittest` suite, and performs authenticated API smoke checks against the running container (`http://localhost:8001/health` and authenticated endpoints).

### 3.2 Role-Based End-to-End System Verification
All 5 user roles were verified end-to-end against the live Docker/MySQL deployment, with **31 visual verification screenshots** archived in `phase3/docs/screenshots/` and documented in [phase3/docs/roles-and-workflows.md](../phase3/docs/roles-and-workflows.md):

| Role | Verified Modules & Workflows | Evidence |
| --- | --- | --- |
| **System Administrator** | Dashboard, Accounts (create/delete), Promises, Payments, Activities, Tasks, Reports, Strategy, Clients, Users, Audit Log | `admin-*.png` (10 screenshots) |
| **Collection Supervisor** | Dashboard, Account assignment, Promises/Payments, Activities, Task assignment, Reports, Strategy, Clients | `supervisor-*.png` (8 screenshots) |
| **Collector** | Assigned Dashboard, Assigned Accounts & status update, Promises/Payments, Activities, Self-assigned Tasks, Reports | `collector-*.png` (6 screenshots) |
| **Client** | Portfolio-scoped Dashboard, Accounts, Reports, Client details (read-only verified) | `client-*.png` (4 screenshots) |
| **Management** | Organization Dashboard, Reports, Strategy Simulator (read-only verified) | `management-*.png` (3 screenshots) |

---

## 4. Defect & Risk Mitigation Summary

| Risk / Edge Case | Mitigation Implemented | Verification |
| --- | --- | --- |
| Duplicate follow-up tasks on repeated promise checks | Unique constraint `uq_follow_up_promise` + `INSERT IGNORE` in `refresh_promise_lifecycle()` | Schema & lifecycle logic |
| Deleting accounts with dependent data | Foreign keys with `ON DELETE CASCADE` / `ON DELETE SET NULL` + Admin-only `delete_record` | `admin-accounts.png` |
| Unassigned accounts when no Collectors exist | UI disables account/task creation with setup hint until an active Collector exists | `roles-and-workflows.md` |
| Legacy SQLite plaintext/demo passwords | `migrate_sqlite_to_mysql.py` intentionally excludes legacy `users` rows | `phase3/README.md` |
