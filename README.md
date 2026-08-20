# 🏛️ ATHENA — Enterprise Library Management & Automation System (LMS)

[![Java 21](https://img.shields.io/badge/Java-21%20LTS-orange.svg)](https://openjdk.org/)
[![Spring Boot 3.3.4](https://img.shields.io/badge/Spring%20Boot-3.3.4-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![Spring Security 6](https://img.shields.io/badge/Spring%20Security-6.3-blue.svg)](https://spring.io/projects/spring-security)
[![React 18](https://img.shields.io/badge/React-18.3-61DAFB.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue.svg)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC.svg)](https://tailwindcss.com/)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

> A production-grade, multi-branch, high-throughput Library Management & Circulation Automation System designed for universities, colleges, research institutes, schools, and large public libraries.

---

## 📑 Table of Contents
1. [Core Features & Functional Modules](#-core-features--functional-modules)
2. [Technology Architecture](#-technology-architecture)
3. [Quick Start & Local Execution](#-quick-start--local-execution)
4. [Default Seed Credentials](#-default-seed-credentials)
5. [Docker Compose Deployment](#-docker-compose-deployment)
6. [Business Rules & Policy Engine](#-business-rules--policy-engine)
7. [REST API Documentation & Swagger](#-rest-api-documentation--swagger)
8. [Database Schema & Migrations](#-database-schema--migrations)

---

## 🌟 Core Features & Functional Modules

### 1. 🔄 Automated Circulation Desk
- **Barcode & QR Scanner Terminal**: Single-screen high-speed check-in, checkout, and renewal workflows.
- **Physical Condition Inspection**: Inspect book wear (`NEW`, `GOOD`, `FAIR`, `POOR`, `DAMAGED`) on return with automatic damage penalty calculation.
- **Lost Book Settlement**: Automatic 1.5x replacement fee computation with instant receipt generation.
- **Hold Redirection**: Automatically detects reservations upon return and places physical copies into 48-hour patron hold status.
- **Printable Circulation Slips**: Instant printable issue and return slips with transaction barcodes.

### 2. 📚 Book Catalog & Physical Copy Management
- **Hierarchical Asset Hierarchy**: Title metadata decoupled from individual physical copies.
- **Automated Accessioning**: Custom format (`ACC-YYYY-XXXX`) and unique barcode/QR code generation for every copy.
- **Thermal Spine Label Printing**: Ready-to-print 2"x3" library spine stickers with QR and barcodes.
- **Multi-Branch & Shelf Hierarchy**: Floor -> Section -> Rack -> Shelf tracking with capacity monitoring.
- **Bulk Excel & CSV Tools**: Export entire catalog to Excel (.xlsx) and import titles via CSV.

### 3. 👥 Member Management & Digital ID Cards
- **Role Categories**: Student, Faculty, Researcher, Staff, and Public memberships.
- **Configurable Quotas**: Dynamic limits (e.g. Students: 3 books / 14 days; Faculty: 10 books / 30 days).
- **Digital Library Passes**: Printable membership passes with photo avatar, patron barcode, and verification QR code.
- **Membership Renewals**: 1-click validity extension.

### 4. 💰 Fine & Revenue Engine with Audit Authorization
- **Configurable Daily Rates**: Fine per day (₹2.00 student, ₹1.00 faculty) with configurable grace periods.
- **Multi-Mode Settlement**: Settle fines immediately (Cash, Card, UPI, Net Banking) or defer to patron account.
- **Audited Fine Waivers**: Super Admin and Librarian fine waiver authorization requiring recorded reasons.

### 5. 📦 Procurement & Automated Ingestion
- **Vendor Management**: Supplier directories with GSTIN, contact numbers, and bank settlement details.
- **Purchase Order Workflow**: `DRAFT` -> `SUBMITTED` -> `APPROVED` -> `RECEIVED`.
- **Auto-Accessioning Ingest**: Receiving a PO automatically spawns physical book copies with sequential accession numbers.

### 6. 🔍 Stock Verification & Inventory Audit
- **Live Shelf Scanner**: Session-based stock verification with barcode scanner input.
- **Discrepancy Reporting**: Real-time matched on shelf vs missing vs damaged counts.

### 7. 🎓 Student & Faculty Self-Service Portal
- **Patron Dashboard**: Live view of active loans, due date countdowns, pending fines, and waitlist holds.
- **Self-Service Renewals**: 1-click renewal for eligible loans without visiting circulation desks.
- **Online Holds**: Reserve checked-out titles with queue priority tracking.
- **Personalized Recommendations**: Content-based recommendation engine matching patron disciplines.

### 8. 📊 Analytics, Reports & Audit Trails
- **Interactive Visualizations**: Recharts Area & Bar charts for monthly circulation trends and fine collections.
- **Export Formats**: Professional OpenPDF library reports and CSV exports.
- **Forensic Audit Trail**: Immutable logging of all user activities, status changes, and fine modifications.

---

## 🛠️ Technology Architecture

```
                    ┌──────────────────────────────────────────┐
                    │          React 18 + TypeScript           │
                    │   Tailwind CSS • Lucide • TanStack Query │
                    └────────────────────┬─────────────────────┘
                                         │ JSON / HTTPS
                                         ▼
                    ┌──────────────────────────────────────────┐
                    │      Spring Boot 3.3.4 REST API          │
                    │   Spring Security 6 (Stateless JWT)      │
                    ├──────────────────────────────────────────┤
                    │ • CirculationService  • BookCopyService  │
                    │ • FineService         • SettingService   │
                    │ • AcquisitionService  • InventoryService │
                    │ • BarcodeQrService    • ReportService    │
                    └────────────────────┬─────────────────────┘
                                         │ JPA / Hibernate
                                         ▼
                    ┌──────────────────────────────────────────┐
                    │       MySQL 8.0 / Flyway Migrations      │
                    │     (H2 Database dev fallback)           │
                    └──────────────────────────────────────────┘
```

---

## 🚀 Quick Start & Local Execution

### Prerequisites
- **Java 21 LTS** (`java -version`)
- **Node.js LTS (v20+)** (`node -v`)
- **Apache Maven 3.9+** (`mvn -v`)

### 1. Run Backend Server
```bash
cd backend
mvn spring-boot:run
```
*Backend starts on `http://localhost:8080` with auto-seeded demo data.*

### 2. Run Frontend Client
```bash
cd frontend
npm install
npm run dev
```
*Frontend starts on `http://localhost:5173`.*

---

## 🔑 Default Seed Credentials

Athena comes pre-populated with realistic demo accounts:

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin@library.com` | `Admin@123` | Full system control, rule configuration, user administration |
| **Librarian** | `librarian@library.com` | `Librarian@123` | Circulation desk, book catalog, fines collection, acquisitions |
| **Assistant Librarian** | `assistant@library.com` | `Assistant@123` | Circulation desk issue, return, and reservations |
| **Member (Student)** | `student@library.com` | `Student@123` | Student portal, loan tracking, self-service renewals |
| **Member (Faculty)** | `faculty@library.com` | `Faculty@123` | Faculty portal, high quota loans, online hold requests |

---

## 🐳 Docker Compose Deployment

To launch the complete multi-container production stack with MySQL 8.0:

```bash
docker-compose up --build -d
```

- **Frontend Application**: `http://localhost`
- **Backend API**: `http://localhost:8080`
- **Swagger API Docs**: `http://localhost:8080/swagger-ui.html`

---

## ⚖️ Business Rules & Policy Engine

All business rules are dynamically evaluated via `SettingService` and `HolidayService`:

- **Student Loan Duration**: `14 Days`
- **Faculty Loan Duration**: `30 Days`
- **Student Daily Fine**: `₹2.00 / day`
- **Faculty Daily Fine**: `₹1.00 / day`
- **Grace Period**: `1 Day`
- **Max Renewals Allowed**: `2 Times`
- **Max Fine Threshold**: `₹500.00` *(Borrowing blocked when exceeded)*
- **Lost Book Charge**: `1.5x Book Purchase Price`
- **Reservation Hold Window**: `48 Hours`

---

## 📖 REST API Documentation & Swagger

Interactive Swagger UI is accessible at:
👉 **`http://localhost:8080/swagger-ui.html`**

### Key REST Endpoints Overview:
- `POST /api/v1/auth/login` — Authenticate and receive JWT token
- `POST /api/v1/circulation/issue` — Issue book copy to member
- `POST /api/v1/circulation/return` — Return book copy, assess damage, collect/waive fine
- `POST /api/v1/circulation/renew` — Renew loan period
- `GET  /api/v1/books` — Search catalog with multi-field filters
- `POST /api/v1/book-copies` — Add physical copies with accession barcodes
- `GET  /api/v1/members/{id}/card` — Generate digital membership ID pass
- `POST /api/v1/fines/waive` — Authorize fine waiver with audit reason
- `POST /api/v1/acquisitions/orders/{id}/receive` — Ingest purchase order and auto-generate copies
- `GET  /api/v1/reports/overdue/pdf` — Download overdue report in PDF format

---

## 📄 License
This project is licensed under the **Apache License 2.0**.
