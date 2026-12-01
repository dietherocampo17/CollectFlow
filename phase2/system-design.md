# CollectFlow System Design and Initial Prototype

## 1. Project Context

CollectFlow is an intelligent collection operations and recovery management platform for multi-client collection agencies. The system centralizes account management, collector assignments, promises-to-pay, collection activities, reporting, audits, and operational analytics.

The goal of the Week 4–6 phase is to define the architecture and create the first usable prototype that demonstrates the operational workflow of the platform.

---

## 2. System Design Goals

### Functional goals

- manage multiple client portfolios
- import and monitor collection accounts
- assign accounts to collectors
- record collection activities and notes
- create and monitor promises-to-pay
- detect overdue commitments
- generate operational reports and dashboards
- maintain audit logs
- support AI-assisted documentation
- allow strategy simulation for workload prioritization

### Non-functional goals

- secure role-based access
- maintain data integrity and auditability
- support scalability for large account portfolios
- provide fast dashboard response times
- ensure maintainability through modular design
- support future integration with AI and notification services

---

## 3. Target Users and Roles

### System Administrator
- manages users, roles, clients, configurations
- configures system settings and permissions

### Collection Supervisor
- monitors team performance
- assigns collection workloads
- reviews escalations and portfolio trends

### Collector
- works assigned accounts
- records activities and promises-to-pay
- updates follow-up tasks and customer notes

### Client
- views portfolio progress
- reviews collection status and recovery reports

### Management
- reviews dashboard metrics
- monitors agency performance and strategy outcomes

---

## 4. Use Case Overview

### Core use cases

1. User login with role-based access
2. View portfolio dashboard
3. Manage client profiles
4. Import collection accounts
5. Assign accounts to collectors
6. Record collection activity
7. Create promises-to-pay
8. Monitor broken promises and overdue follow-ups
9. Generate reports and analytics
10. View audit trail
11. Summarize interactions using AI assistance
12. Simulate strategy impact before deployment

### Example use case narrative

A collector logs in, opens the assigned work queue, reviews an overdue account, records a call result, creates a promise-to-pay due date, and schedules a follow-up. The supervisor monitors team queue volume, while management sees recovery performance change across client portfolios.

---

## 5. System Architecture

### Recommended architecture: modular, layered web application

The platform can be implemented as a modular monolith in the prototype phase, with a clear separation of responsibilities that supports later migration to microservices if needed.

#### Layers

1. Presentation Layer
   - web dashboard
   - role-based pages and workflows
   - charts, tables, task queues, forms

2. Application Layer
   - account services
   - workflow services
   - promise-to-pay service
   - assignment engine
   - reporting service
   - AI summarization service

3. Domain Layer
   - client domain
   - collection account domain
   - collector domain
   - activity and promise domain
   - audit domain

4. Data Layer
   - relational database for accounts, users, tasks, payments, and invoices
   - reporting tables and activity logs
   - optional document storage for notes and attachments

### High-level architecture diagram

```mermaid
flowchart LR
    UI[Web Frontend / Dashboard] --> APP[Application Services]
    APP --> DOMAIN[Domain Logic]
    DOMAIN --> DB[(Relational Database)]
    APP --> AI[AI Notes Service]
    APP --> NOTIF[Notification Service]
    APP --> AUDIT[Audit Log Module]
    UI --> RBAC[Role-Based Access Control]
```

---

## 6. Core Modules

### 6.1 Client Management Module
- stores client organization profile
- separates each client portfolio logically
- supports recovery metrics by client

### 6.2 Collection Account Management Module
- stores account details, balances, aging, status, collector assignment
- supports search, filtering, and status updates

### 6.3 Work Queue Module
- creates daily queue for each collector
- prioritizes high-risk accounts and follow-ups
- shows tasks and due dates

### 6.3 Promise-to-Pay Management Module
- tracks promised payment amount, due date, and status
- alerts when due date is missed
- requires follow-up action when a promise is broken

### 6.4 Reporting and Analytics Module
- calculates success rate, aging buckets, recovery rate
- provides supervisor and management dashboards

### 6.5 Audit and Security Module
- logs changes to account status, assignments, and payment actions
- records who performed which action and when

### 6.6 AI-Assisted Documentation Module
- summarises collection calls and notes
- extracts action items and next follow-up suggestions

### 6.7 Strategy Simulation Module
- tests different account prioritization strategies
- compares expected results for recoveries and team workload

---

## 7. Data Model

### Main entities

- User
- Role
- Client
- CollectionAccount
- CollectorAssignment
- CollectionActivity
- PromiseToPay
- Payment
- Task
- AuditLog
- PortfolioReport

### Example relationships

```mermaid
erDiagram
    CLIENT ||--o{ COLLECTION_ACCOUNT : owns
    USER ||--o{ COLLECTION_ACCOUNT : assigned_to
    USER ||--o{ COLLECTION_ACTIVITY : records
    COLLECTION_ACCOUNT ||--o{ PROMISE_TO_PAY : has
    COLLECTION_ACCOUNT ||--o{ PAYMENT : receives
    COLLECTION_ACCOUNT ||--o{ TASK : triggers
    USER ||--o{ AUDIT_LOG : performs
```

### Example account data

- account number
- client name
- principal amount
- outstanding balance
- days past due
- aging bucket
- collector
- status
- last contact date
- next follow-up date

---

## 8. System Workflow

### Typical collector workflow

1. login
2. open work queue
3. select high-priority account
4. review account profile and history
5. add call/activity note
6. update status or create promise-to-pay
7. set follow-up task
8. save audit event
9. continue to next account

### Typical supervisor workflow

1. view team productivity and aging summaries
2. review escalated accounts
3. reassign accounts based on queue balance
4. compare collection performance by client

---

## 9. Proposed Technology Stack

### Frontend
- HTML5
- CSS3
- JavaScript
- Chart library for dashboard metrics

### Backend
- Node.js or Java Spring Boot (recommended for enterprise architecture)
- REST API
- JWT authentication

### Database
- PostgreSQL or MySQL
- relational structure for users, accounts, tasks, payments, logs

### Additional tools
- Git and GitHub
- Postman for API testing
- JUnit / Vitest / Jest for testing
- GitHub Actions or CI pipeline

---

## 10. Design Patterns

### Repository Pattern
Used to abstract access to persistence logic for clients, accounts, tasks, and audit records.

### Service Layer Pattern
Application logic is separated from controllers and database access, making the code easier to test and scale.

### Factory Pattern
Used for creating different user roles or task types.

### Observer / Event Pattern
Used for notifications and follow-up trigger events when a promise-to-pay is broken or an account becomes overdue.

---

## 11. Security Design

- enforce role-based access control
- restrict client access to only their own portfolio
- validate all user input on the server side
- hash and protect stored passwords
- log every important modification to account and portfolio data
- maintain records for audit and compliance

---

## 12. Prototype Scope for Week 4–6

The initial prototype focuses on the following interface flows:

- login screen
- dashboard with KPI cards
- collector queue list
- account detail panel
- promise-to-pay form
- activity history timeline
- report summary charts

### Prototype pages

1. Login Page
2. Supervisor Dashboard
3. Collector Work Queue
4. Account Detail View
5. Promise-to-Pay Tracking Panel
6. Portfolio Analytics Panel

---

## 13. Initial Prototype Features

- dynamic account cards with due dates and aging status
- priority queue classification
- promise-to-pay recording and status badges
- visual dashboard cards for total accounts, outstanding balance, active collectors, and overdue items
- sample performance overview for management
- interactive action buttons for follow-up, reassign, and review

---

## 14. Risks and Considerations

- large portfolios can increase dataset complexity
- missed promises can cause reporting inconsistencies if not tracked well
- user permissions require careful access validation
- AI summarization should assist rather than replace human review

---

## 15. Deliverable Summary for Week 4–6

The system design and prototype for Week 4–6 should establish the following:

- clear architecture based on enterprise web application patterns
- role-based system design for all actors
- data model for collection operations
- initial working UI demonstrating the essential workflow
- technical plan for the development phase in Weeks 7–10

This provides a solid platform for implementation, testing, and later deployment in subsequent phases.
