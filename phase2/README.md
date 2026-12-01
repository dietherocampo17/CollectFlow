# CollectFlow — Week 4–6: System Design and Initial Prototype

This phase focuses on the system architecture and the first working prototype for the CollectFlow platform.

## Objective

Design and implement the initial version of the enterprise collection management system described in the project proposal, including:

- role-based access design
- core modules and workflow
- database and service architecture
- initial web prototype screens
- prototype functionality for account queues, promises-to-pay, and reports

## Deliverables

1. System design document
2. Initial prototype dashboard and workflow screens
3. Technical notes for the next development phase

## Files

- `system-design.md` — architecture, use cases, data model, and technical design
- `index.html` — mock prototype interface
- `styles.css` — dashboard styling
- `app.js` — sample data and interactive rendering

## How to view the prototype

Open the HTML file directly in a browser, or run a local server:

```bash
cd /home/diether/Desktop/CollectFlowProject/phase2
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## Scope covered in this phase

- Collection account lifecycle
- Work queue assignment
- Promise-to-pay monitoring
- Client and collector management
- Portfolio dashboard and analytics overview
- Audit trail and security controls
- AI-assisted notes summarization concept

## Notes

This is the initial prototype only. It demonstrates the system flow and user experience while the next phase will focus on full implementation, testing, and deployment.
