# CollectFlow — Intelligent Collection Operations and Recovery Management Platform

**Author:** Diether F. Ocampo  
**Course:** Advanced Software Engineering — Semester Project  
**Status:** Complete (Phases 1–3 + Final Documentation, QA Reports, and CI/CD)

CollectFlow is a full-stack, multi-client collection operations platform supporting five role-scoped personas (**System Administrator**, **Collection Supervisor**, **Collector**, **Client**, and **Management**) with MySQL 8.4 persistence, PBKDF2-SHA256 authentication, server-enforced RBAC, promise-to-pay lifecycle automation, payment reconciliation, audit logging, and strategy simulation.

---

## Repository Structure

| Path | Phase / Purpose | Key Files |
| --- | --- | --- |
| [CollectFlow_Project_Proposal-Diether F. Ocampo.pdf](CollectFlow_Project_Proposal-Diether%20F.%20Ocampo.pdf) | **Phase 1 (Weeks 1–3):** Project Proposal | [collectflow-proposal.txt](collectflow-proposal.txt) |
| [phase2/](phase2/) | **Phase 2 (Weeks 4–6):** Initial System Design & Prototype | [phase2/system-design.md](phase2/system-design.md), [phase2/index.html](phase2/index.html) |
| [phase3/](phase3/) | **Phase 3 (Weeks 7–13):** Full-Stack App, MySQL 8, Docker, Tests | [phase3/README.md](phase3/README.md), [phase3/server.py](phase3/server.py), [phase3/logic.py](phase3/logic.py) |
| [docs/](docs/) | **Final Documentation Suite (Weeks 11–16)** | See index below |
| [.github/workflows/ci.yml](.github/workflows/ci.yml) | **DevOps / CI:** Automated Python tests & Docker build check | [ci.yml](.github/workflows/ci.yml) |

---

## Final Documentation Suite

1. **Software Requirements Specification (SRS):** [docs/SRS.md](docs/SRS.md)
2. **System Design & Architecture (Updated for Phase 3 + UML/ERD):** [docs/system-architecture-and-design.md](docs/system-architecture-and-design.md)
3. **Project Management Artifacts (Backlog & Sprints 1–8):** [docs/project-management.md](docs/project-management.md)
4. **Software Quality Plan & Testing Reports:** [docs/quality-assurance-and-testing.md](docs/quality-assurance-and-testing.md)
5. **User & Role-Based Workflow Guide (31 Screenshots):** [phase3/docs/roles-and-workflows.md](phase3/docs/roles-and-workflows.md)
6. **Final Presentation & Technical Defense Guide:** [docs/final-presentation-guide.md](docs/final-presentation-guide.md)

---

## Quick Start (Docker Compose)

See [phase3/README.md](phase3/README.md) for full configuration details.

```bash
cd phase3
cp .env.example .env
# Edit .env with strong MYSQL_ROOT_PASSWORD, MYSQL_PASSWORD, and COLLECTFLOW_ADMIN_PASSWORD
docker compose up --build -d
docker compose ps
```

Open <http://localhost:8001> and sign in with the administrator credentials configured in `phase3/.env`.

---

## Running Automated Tests

```bash
cd phase3
python3 -m unittest test_logic.py test_server.py
```
