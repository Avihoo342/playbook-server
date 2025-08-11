#Security Automation Playbook App

A minimal full-stack application that allows users to create and simulate simple security automation playbooks. The system supports user registration/login, playbook management, and event simulation.

## Features

### Core Capabilities

- **User Authentication**
  - Email/password login & registration
  - JWT-based token authentication
- **Playbooks Management**
  - Add playbooks with:
    - A **name**
    - A **trigger** (e.g., Malware Detected, Login Attempt, Phishing Alert)
    - A list of **actions** (1–3, selected from: Isolate Host, Notify Admin, Block IP)
  - View existing playbooks
  - Delete (and optionally update) playbooks
- **Trigger Simulation**
  - Select a trigger on the dashboard to simulate an event
  - Display matching playbooks and their configured actions
- **Monitoring**
  - Basic Prometheus metrics via `express-prom-bundle`
  - Rate limiting on all endpoints (60 req/min per IP)

---

## 🖥️ Tech Stack

| Layer        | Tech                     |
| ------------ | ------------------------ |
| Frontend     | React                    |
| Backend      | Node.js + Express        |
| DB           | SQLite via `better-sqlite3` |
| Auth         | JWT                      |
| Tests        | Playwright (e2e tests) + vitest (Backend)   |
| Monitoring   | Prometheus Middleware    |
| CORS         | Configured for `localhost:3005` |

Tools:
If you're using VS Code, install:
SQLite Viewer
and go to data.db -> you will see all the tables

Middleware:
authMiddleware - added for each request as a validation to the jwt token before running the request

How to run:

npm install

creat .env file with JWT_SECRET=your_super_secret_key (if not exist)

npm start