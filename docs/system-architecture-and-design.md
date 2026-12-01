# System Design and Architecture Document (Final Release)
## CollectFlow — Multi-Client Collection Operations Platform

**Version:** 2.0 (Updated for Phase 3 Production Prototype)  
**Author:** Diether F. Ocampo  
**Supersedes:** [phase2/system-design.md](../phase2/system-design.md) (Week 4–6 Initial Prototype Design)

---

## 1. Architectural Evolution (Proposal → Phase 2 → Phase 3)

| Aspect | Phase 1 Proposal | Phase 2 Initial Prototype | Phase 3 Final Implementation |
| --- | --- | --- | --- |
| **Backend** | FastAPI | Static HTML/JS + in-memory demo data | Python 3.12 `ThreadingHTTPServer` (`server.py`) + `logic.py` |
| **Database** | PostgreSQL + Redis | Browser memory | MySQL 8.4 (`mysql:8.4`) with 10 normalized tables + persistent volume |
| **Auth & Security** | JWT + RBAC | Role switcher UI only | PBKDF2-SHA256 salted passwords, DB-backed `HttpOnly` sessions, server-enforced RBAC |
| **Deployment** | Docker + Cloud VM | Local browser open | Multi-container Docker Compose (`collectflow` + `mysql`) with healthchecks |
| **AI Documentation** | External LLM API | Simulated UI draft | Local structured template requiring human review before saving |

**Design Rationale:** Consolidating on Python's standard-library `ThreadingHTTPServer` with `mysql-connector-python` eliminated external framework/build-pipeline friction while keeping strict layered separation, zero-dependency frontend delivery, and full containerized MySQL 8 persistence.

---

## 2. Layered & Component Architecture

```mermaid
flowchart TB
    subgraph Client["Presentation Layer (Browser SPA)"]
        UI["index.html + styles.css"]
        SPA["app.js (Role Views, Forms, Strategy Simulator, Local Summary Helper)"]
    end

    subgraph AppContainer["Application Container (collectflow:8001)"]
        HTTP["CollectFlowHandler (ThreadingHTTPServer)"]
        RBAC["RBAC & Session Guard (ROLE_PERMISSIONS, account_scope)"]
        Logic["Domain Logic (logic.py: priority, recovery rate, workload)"]
        Svc["Application Services (Accounts, Promises, Payments, Tasks, Audit)"]
        DBWrap["DatabaseConnection Wrapper (Parameterized SQL)"]
    end

    subgraph DataContainer["Data Container (mysql:8.4)"]
        MySQL[("MySQL 8.4 (collectflow_mysql_data volume)")]
    end

    UI --> SPA
    SPA -->|"REST/JSON + HttpOnly Session Cookie"| HTTP
    HTTP --> RBAC
    RBAC --> Logic
    RBAC --> Svc
    Svc --> DBWrap
    DBWrap -->|"TCP 3306 (mysql-connector-python)"| MySQL
```

---

## 3. Database Design (Entity-Relationship Diagram)

The Phase 3 MySQL schema in `phase3/server.py` (`init_db()`) consists of **10 tables**:

```mermaid
erDiagram
    clients {
        BIGINT id PK
        VARCHAR name UK
        VARCHAR industry
        TIMESTAMP created_at
    }
    accounts {
        BIGINT id PK
        VARCHAR account_number UK
        VARCHAR client
        DECIMAL balance
        INT days_past_due
        VARCHAR collector
        VARCHAR status
        TIMESTAMP created_at
    }
    account_number_sequence {
        BIGINT id PK
        TIMESTAMP created_at
    }
    promises {
        BIGINT id PK
        VARCHAR account_number FK
        DECIMAL amount
        DATE due_date
        VARCHAR payment_method
        VARCHAR status
        TIMESTAMP created_at
    }
    follow_up_tasks {
        BIGINT id PK
        VARCHAR account_number FK
        BIGINT promise_id FK
        VARCHAR assigned_to
        VARCHAR title
        DATE due_date
        VARCHAR status
        TIMESTAMP created_at
    }
    payments {
        BIGINT id PK
        VARCHAR account_number FK
        BIGINT promise_id FK
        DECIMAL amount
        VARCHAR payment_method
        VARCHAR reference
        DATETIME paid_at
        BIGINT recorded_by
        TIMESTAMP created_at
    }
    activities {
        BIGINT id PK
        VARCHAR account_number FK
        VARCHAR title
        TEXT detail
        TIMESTAMP created_at
    }
    users {
        BIGINT id PK
        VARCHAR username UK
        VARCHAR password
        VARCHAR full_name
        VARCHAR role
        VARCHAR client_name
        BOOLEAN is_active
        TIMESTAMP created_at
    }
    sessions {
        BIGINT id PK
        CHAR token_hash UK
        BIGINT user_id FK
        DATETIME expires_at
        TIMESTAMP created_at
    }
    audit_logs {
        BIGINT id PK
        BIGINT actor_user_id FK
        VARCHAR actor_username
        VARCHAR action
        TEXT details
        TIMESTAMP created_at
    }

    accounts ||--o{ promises : "has"
    accounts ||--o{ follow_up_tasks : "tracks"
    accounts ||--o{ payments : "receives"
    accounts ||--o{ activities : "logs"
    promises ||--o| follow_up_tasks : "triggers on break"
    promises ||--o{ payments : "settled by"
    users ||--o{ sessions : "authenticates"
    users ||--o{ audit_logs : "performs"
```

---

## 4. Key Sequence Diagrams

### 4.1 Authenticated Request & RBAC Scoping
```mermaid
sequenceDiagram
    actor User
    participant UI as app.js
    participant Handler as CollectFlowHandler
    participant Auth as get_session_user / _authorize
    participant DB as MySQL 8.4

    User->>UI: Open module (e.g., Accounts)
    UI->>Handler: GET /api/accounts (Cookie: session_token)
    Handler->>Auth: Hash token -> lookup sessions + users
    Auth->>DB: SELECT user WHERE token_hash=? AND expires_at > NOW()
    DB-->>Auth: User(role, full_name, client_name)
    Auth->>Auth: role_can_access(role, "accounts")
    alt Unauthorized
        Auth-->>UI: 401 / 403 JSON Error
    else Authorized
        Handler->>DB: SELECT * FROM accounts + account_scope(user)
        DB-->>Handler: Scoped account rows
        Handler-->>UI: 200 OK JSON
    end
```

### 4.2 Promise-to-Pay Lifecycle & Payment Settlement
```mermaid
sequenceDiagram
    actor Collector
    participant UI as app.js
    participant API as server.py
    participant DB as MySQL 8.4

    Collector->>API: POST /api/promises (account, amount, due_date)
    API->>DB: INSERT INTO promises (status='Pending')
    Note over API,DB: On subsequent promise reads, refresh_promise_lifecycle() checks due_date
    alt due_date < TODAY and status='Pending'
        API->>DB: UPDATE promises SET status='Broken'
        API->>DB: INSERT IGNORE INTO follow_up_tasks (uq_follow_up_promise)
    end
    Collector->>API: POST /api/payments (account, promise_id, amount)
    API->>DB: INSERT INTO payments
    API->>DB: UPDATE accounts SET balance = GREATEST(0, balance - amount)
    alt Sum(linked payments) >= promise.amount
        API->>DB: UPDATE promises SET status='Fulfilled'
    end
    API->>DB: INSERT INTO audit_logs
```

---

## 5. Design Patterns Applied

1. **Front Controller / Request Dispatcher (`CollectFlowHandler`):** Centralizes HTTP method routing (`do_GET`, `do_POST`, `do_PATCH`, `do_DELETE`), JSON serialization, error mapping (`ValueError` → `400`, `IntegrityError` → `409`), and auth enforcement.
2. **Data Access / Connection Wrapper (`DatabaseConnection`):** Wraps `mysql-connector-python` cursors and translates query execution into a consistent `execute` / `fetchone` / `fetchall` / `commit` interface.
3. **Policy-Based RBAC (`ROLE_PERMISSIONS` + `account_scope`):** Separates permission declarations (`logic.py`) from route handlers (`server.py`), enforcing both module-level access and row-level ownership.
4. **Strategy Pattern (Queue Prioritization & Simulator):** `app.js` evaluates interchangeable prioritization strategies (by aging/DPD, outstanding balance, or upcoming promises) over the user's accessible account set without mutating persisted records.
5. **Template Method / Human-in-the-Loop Builder:** The local interaction-summary helper builds structured activity drafts from collector notes, requiring explicit user confirmation before persisting to `activities`.
6. **Idempotent Event Generation (`uq_follow_up_promise`):** Ensures broken promises generate at most one automatic follow-up task even across repeated lifecycle refreshes.

---

## 6. Deployment Architecture

```mermaid
flowchart LR
    Browser["User Browser (http://localhost:8001)"] -->|"Port 8001"| App["Container: collectflow (python:3.12-slim, non-root uid 10001)"]
    App -->|"Port 3306 (depends_on: service_healthy)"| DB["Container: mysql (mysql:8.4)"]
    DB --> Vol["Named Volume: collectflow_mysql_data"]
    HostDB["./collectflow.db (ro)"] -.->|"Optional one-time migration"| App
```

- **Health Checks:** `mysql` uses `mysqladmin ping` (5s interval, 20 retries); `collectflow` exposes `/health` checked every 30s.
- **Security Hardening:** Non-root container user (`app`, UID 10001), secrets injected via `.env` (excluded from Git), `HttpOnly` session cookies, and optional `SESSION_COOKIE_SECURE=true` behind TLS.
