# 🏛️ PROJECT REPORT: CM LIBRARY — Enterprise Library Management & Automation System

---

## 📋 Table of Contents
1. [Executive Summary](#1-executive-summary)
2. [Introduction & Problem Statement](#2-introduction--problem-statement)
3. [Project Objectives & Scope](#3-project-objectives--scope)
4. [System Architecture & Technology Stack](#4-system-architecture--technology-stack)
5. [Database Design & Data Model](#5-database-design--data-model)
6. [Core Functional Modules](#6-core-functional-modules)
7. [Security Architecture & Role-Based Access Control (RBAC)](#7-security-architecture--role-based-access-control-rbac)
8. [Testing & Quality Verification](#8-testing--quality-verification)
9. [Deployment & Infrastructure](#9-deployment--infrastructure)
10. [Conclusion & Future Roadmap](#10-conclusion--future-roadmap)

---

## 1. Executive Summary

**CM Library** is an enterprise-grade, production-ready Library Management & Automation Platform engineered for colleges, universities, research institutes, and large-scale public libraries. Unlike basic CRUD demo projects, CM Library delivers a complete operational ERP supporting multi-branch asset management, barcode/QR automated circulation, dynamic business-rule fine computation, physical condition wear tracking, vendor purchase order accessioning, shelf stock audits, and self-service patron web portals.

The solution is architected with a decoupled **Java 21 LTS + Spring Boot 3.3.4** backend offering 23 REST controllers and a **React 18 + TypeScript** Single-Page Application (SPA), all capable of running as a unified single-port application on port `8080` or containerized across multi-container Docker topologies.

---

## 2. Introduction & Problem Statement

### 2.1 Traditional Library Bottlenecks
Traditional library workflows face significant operational friction:
- **Circulation Desk Congestion**: Manual entry of book titles and member details causes long checkout queues.
- **Inaccurate Fine Calculations**: Inflexible fine systems fail to account for institutional holidays, Sundays, or varied member categories (Student vs. Faculty).
- **Physical Asset Discrepancies**: Inability to track wear-and-tear condition across individual copies of the same book title.
- **Stock Audit Inefficiencies**: Manual shelf verification requires closing the library for days.
- **Lack of Patron Independence**: Members must physically visit circulation desks just to renew loans or check availability.

### 2.2 The CM Library Solution
CM Library eliminates these bottlenecks through hardware-integrated barcode/QR scanning, automated date calculation engines, granular physical copy tracking, digital patron ID card generation, and 24/7 self-service online portals.

---

## 3. Project Objectives & Scope

### 3.1 Primary Objectives
1. **High-Throughput Circulation**: Enable sub-second check-in/checkout using barcode and QR scanner terminals.
2. **Normalized Asset Hierarchy**: Decouple bibliographic title metadata from individual physical inventory copies.
3. **Dynamic Policy Engine**: Formulate institutional rules for loan durations, daily fines, grace periods, and holiday exclusions without requiring code recompilation.
4. **End-to-End Procurement**: Facilitate vendor management, purchase orders, and automated copy accessioning upon shipment delivery.
5. **Student & Faculty Empowerment**: Provide a self-service portal for active loan monitoring, 1-click renewals, and queue-priority reservations.

---

## 4. System Architecture & Technology Stack

```
                               ┌───────────────────────────────────────────────┐
                               │           CM LIBRARY FRONTEND CLIENT          │
                               │        React 18 • TypeScript • Tailwind       │
                               │      Lucide Icons • Recharts • TanStack       │
                               └───────────────────────┬───────────────────────┘
                                                       │ JSON / HTTPS (JWT)
                                                       ▼
                               ┌───────────────────────────────────────────────┐
                               │         SPRING BOOT 3.3.4 BACKEND API         │
                               │         Java 21 LTS • Spring Security 6       │
                               ├───────────────────────────────────────────────┤
                               │ • CirculationService    • FinePolicyEngine    │
                               │ • BarcodeQrGenerator    • OpenPdfReportEngine │
                               │ • StockAuditEngine      • AcquisitionEngine   │
                               │ • ReservationScheduler  • AuditLogService     │
                               └───────────────────────┬───────────────────────┘
                                                       │ JPA / Hibernate
                                                       ▼
                               ┌───────────────────────────────────────────────┐
                               │              RELATIONAL DATABASE              │
                               │       MySQL 8.0 / Flyway Schema Engine        │
                               │          (H2 zero-dependency local)           │
                               └───────────────────────────────────────────────┘
```

### 4.1 Technology Stack Matrix

| Layer | Component | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Language** | Java (LTS) | 21.0.x | High-performance, memory-efficient backend runtime |
| **Framework** | Spring Boot | 3.3.4 | Dependency injection, REST API, embedded Tomcat |
| **Security** | Spring Security & JJWT | 6.3 / 0.12.6 | Stateless JWT Bearer token authentication & RBAC |
| **Persistence** | Spring Data JPA / Hibernate | 6.5.3 | Object-Relational Mapping (ORM) & repository abstractions |
| **Database** | MySQL / H2 | 8.0 / 2.2 | Production RDBMS and zero-configuration dev database |
| **Migrations** | Flyway | 10.10 | Version-controlled automated database schema migrations |
| **Barcode/QR** | ZXing (`javase`) | 3.5.3 | Code128 barcode and QR code matrix rendering |
| **Reports** | OpenPDF & Apache POI | 1.3.40 / 5.3.0 | Native PDF reports and Excel (.xlsx) catalog export |
| **Frontend** | React & TypeScript | 18.3 / 5.6 | Strongly-typed Single Page Application (SPA) |
| **Styling** | Tailwind CSS | 3.4.13 | Utility-first responsive design with Dark/Light modes |
| **State/Query**| TanStack Query v5 | 5.56 | Asynchronous server-state synchronization & caching |
| **Data Viz** | Recharts | 2.15 | Responsive SVG charts for circulation and fines metrics |

---

## 5. Database Design & Data Model

The database is normalized to 3NF and comprises **26 relational tables** managed via Flyway (`V1__init_schema.sql`):

```
                                  ┌─────────────┐
                                  │   BRANCH    │
                                  └──────┬──────┘
                                         │ 1:N
                   ┌──────────────┬──────┴───────┬──────────────┐
                   │ 1:N          │ 1:N          │ 1:N          │ 1:N
             ┌─────▼──────┐ ┌─────▼──────┐ ┌─────▼──────┐ ┌─────▼──────┐
             │   MEMBER   │ │  EMPLOYEE  │ │SHELF_LOCAT.│ │    BOOK    │
             └─────┬──────┘ └─────┬──────┘ └─────┬──────┘ └─────┬──────┘
                   │              │              │              │
                   │              └───────┬──────┘              │ 1:N
                   │                      │                     ▼
                   │ 1:N                  │ 1:N           ┌─────────────┐
             ┌─────▼──────────────┐       │               │  BOOK_COPY  │
             │ ISSUE_TRANSACTION  │◄──────┴───────────────┤ (Accession) │
             └─────┬──────────────┘                       └─────────────┘
                   │ 1:N
             ┌─────▼──────┐
             │    FINE    │
             └─────┬──────┘
                   │ 1:N
             ┌─────▼──────┐
             │  PAYMENT   │
             └────────────┘
```

### Key Data Entities:
- **`books`**: Master catalog entity (`title`, `isbn`, `edition`, `category_id`, `publisher_id`).
- **`book_copies`**: Physical asset entity (`accession_number`, `barcode`, `qr_code`, `condition`, `status`, `shelf_location_id`).
- **`issue_transactions`**: Lending ledger (`issue_date`, `due_date`, `return_date`, `renewal_count`, `overdue_days`, `status`).
- **`fines` & `payments`**: Financial penalty ledger (`amount`, `balance`, `status`, `waiver_reason`, `payment_method`).
- **`reservations`**: Queue-priority waitlist ledger (`priority_queue_no`, `hold_expiry_date`, `status`).
- **`library_settings`**: Key-value dynamic rules (`FINE_PER_DAY`, `DEFAULT_BORROW_DAYS`, `MAX_FINE_LIMIT`).
- **`audit_logs`**: Immutable forensic activity logs (`user_email`, `action`, `entity_name`, `timestamp`).

---

## 6. Core Functional Modules

### 6.1 High-Speed Circulation Automation Desk
- **Checkout (Issue)**: Scans patron membership card and book copy accession barcode; evaluates patron eligibility against borrowing limits and existing fine thresholds.
- **Check-in (Return)**: Evaluates return condition (`NEW`, `GOOD`, `FAIR`, `POOR`, `DAMAGED`); computes wear penalties; calculates overdue fines; triggers instant printable return slips.
- **Hold Interception**: If a returned copy has active reservations, the system automatically tags the copy as `RESERVED` and sets a 48-hour pickup window.
- **Self-Service & Desk Renewals**: Allows loan extensions up to institution limits (default 2 times).

### 6.2 Dynamic Fine & Revenue Engine
- **Calculations**: Computes overdue amounts skipping Sundays and listed institutional holidays.
- **Payment Collection**: Collects payments via Cash, Card, UPI, and Bank Transfer with transaction receipt generation.
- **Audited Waivers**: Administrators can waive fines with mandatory justification recording.

### 6.3 Asset Tracking & Thermal Spine Labels
- **Accessioning**: Formats accession numbers (`ACC-YYYY-XXXX`) and generates base64-encoded Code128 barcodes and QR codes.
- **Spine Sticker Generator**: Prints 2"x3" library shelf stickers containing title, author, Dewey class, rack, shelf, and barcode.

### 6.4 Acquisitions & Procurement Life Cycle
- **Supplier Directory**: Manages vendor contacts, GSTIN, and banking info.
- **PO Workflow**: `DRAFT` ➔ `SUBMITTED` ➔ `APPROVED` ➔ `RECEIVED`.
- **Automatic Accessioning**: Receiving an approved PO automatically generates physical copies and accession codes.

### 6.5 Stock Verification & Inventory Audit
- **Session-Based Scanner**: Allows staff to audit shelves using barcode scanners; categorizes items into *Matched on Shelf*, *Missing*, and *Damaged*.

### 6.6 Student & Faculty Self-Service Web Portal
- **Patron Dashboard**: Displays loan countdowns, overdue alerts, and pending fees.
- **Digital Library Pass**: Mobile-friendly ID card with QR code.
- **Catalog Explorer & Reservations**: Search titles and place reservations.
- **AI / Smart Recommendations**: Content-based recommendations matching patron discipline.

---

## 7. Security Architecture & Role-Based Access Control (RBAC)

Authentication is handled via **Spring Security 6 stateless JWT tokens**:

| Role | Permitted Actions |
| :--- | :--- |
| **`SUPER_ADMIN`** | Complete system configuration, fine policy adjustments, staff user creation, forensic audit logs, full circulation |
| **`LIBRARIAN`** | Catalog management, circulation desk, fine collections, acquisitions, stock audit, PDF/CSV reporting |
| **`ASSISTANT_LIBRARIAN`** | Circulation desk check-in, checkout, renewals, reservation hold verification |
| **`MEMBER` (Student/Faculty)** | Personal portal access, loan renewal, reservation placement, digital card access |

---

## 8. Testing & Quality Verification

### 8.1 Automated Test Execution
- **`JwtServiceTest`**: Validates JWT token generation, signature integrity, and claims extraction.
- **`CirculationServiceTest`**: Validates quota enforcement, overdue calculations, and return condition workflows.
- **Result**: `Tests run: 3, Failures: 0, Errors: 0, Skipped: 0` (**`BUILD SUCCESS`**).

### 8.2 Frontend Verification
- TypeScript type-checking and Vite bundling completed across **2,517 modules** (`✓ built in 7.06s`).

---

## 9. Deployment & Infrastructure

### 9.1 Unified Single-Port Execution
The React SPA is bundled into Spring Boot (`/static/`), enabling the entire application to run from **`http://localhost:8080`**.

### 9.2 Multi-Container Docker Deployment
```bash
docker-compose up --build -d
```
Orchestrates:
1. `library-mysql`: MySQL 8.0 RDBMS container
2. `library-backend`: Spring Boot 3.3.4 container
3. `library-frontend`: Nginx Alpine container for SPA proxying

---

## 10. Conclusion & Future Roadmap

**CM Library** delivers an enterprise-grade library management solution combining performance, security, and ease of use.

### Future Roadmap Enhancements:
1. **RFID Smart Gate Integration**: Real-time theft prevention and walk-through checkout.
2. **Kohan / MARC21 & Z39.50 Import**: Direct ingestion from international library cataloging repositories.
3. **SMS & WhatsApp Gateways**: Automated due-date reminder broadcasts.
