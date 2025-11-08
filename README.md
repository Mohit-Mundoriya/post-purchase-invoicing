# 🧾 Post-Purchase Invoicing System (Mock)

A **Next.js (App Router + TypeScript)** based mock invoicing system that generates invoices for confirmed orders with **tiered fees**, **tax calculation**, and **status tracking**.  
Built to demonstrate practical full-stack capabilities with **Next.js**, **Prisma**, and **SQLite**.

---

## Tech Stack

| Layer          | Technology                                        |
| -------------- | ------------------------------------------------- |
| **Frontend**   | Next.js 16 (App Router), React 19, Tailwind CSS 4 |
| **Backend**    | Next.js API Routes                                |
| **Database**   | SQLite (via Prisma ORM)                           |
| **Validation** | Zod                                               |
| **Language**   | TypeScript                                        |

---

## ⚙️ Getting Started

### Install dependencies

```bash
npm install


Database setup

Generate Prisma client and apply schema:

npx prisma migrate dev --name init
```

(Optional) Seed mock data
npm run seed
or
npx prisma db seed

Run the development server
npm run dev

Project Structure

invoicing-system/
├── prisma/
│ ├── schema.prisma # Models: Order, Invoice, LineItem
│ └── seed.js # Mock data for quick setup
├── src/
│ ├── app/
│ │ ├── orders/ # Orders listing page (Generate Invoice)
│ │ ├── invoices/ # Invoices list and details pages
│ │ └── api/
│ │ ├── orders/route.ts # Fetch confirmed orders
│ │ └── invoices/ # Invoice creation + status routes
│ ├── components/
│ │ └── InvoiceDetail.tsx # Detailed invoice with print layout
│ └── lib/
│ └── invoice.ts # Fee ladder, rounding, and calculation logic
├── .env.example
├── package.json
└── README.md

Core Features

Generate invoices from confirmed orders
Compute subtotal + tiered fees + tax + rounding difference
Maintain invoice statuses — Draft / Unpaid / Paid
Display detailed invoice breakdown with line items
Server-side validation using Zod
Printable invoice layout using CSS @media print
Secure and minimal API routes

Invoice Calculation Logic
file : src/lib/invoice.ts

Default Fee Ladder
Threshold Fee
₹0 ₹20
₹500 ₹35
₹1000 ₹50

Example Calculation
calculateInvoice(1200, 0.18);
Output:
{ subtotal: 1200, fee: 50, tax: 216, total: 1466, rounding: 0 }

Tax = subtotal × taxRate

Fee = based on ladder

Rounding = half-away-from-zero rule (2 decimals)

Total = subtotal + fee + tax

API Endpoints
Method Route Description
GET /api/orders Fetch confirmed orders
POST /api/invoices Create new invoice
GET /api/invoices Fetch all invoices
PATCH /api/invoices/[id]/status Update invoice status (Paid / Unpaid / Draft)

pp Flow

/ — List confirmed orders → “Generate Invoice” button
/orders/[id] order
/invoices — Shows all invoices with current status
/invoices/[id] — Detailed invoice view
Displays breakdown (subtotal, fee, tax, rounding, total)
Mark as Paid button
Print invoice option with print-optimized layout

Printable Layout

The Invoice Detail Page includes a clean print view.
Hidden: navigation buttons, paid button
Visible: only invoice header + breakdown + line items
CSS controlled using @media print rules
You can directly print using the Print Invoice button.

Validation & Security
Input validated using Zod on the server
Numeric and percentage fields strictly validated
Prevents invoice generation for unconfirmed orders
Avoids PII leaks in API responses
Client contains no secret keys
Status updates only via secure API mutation

Testing
Includes unit tests for:
Core logic (calculateInvoice)
Invoice API routes (creation, status updates)
Run tests
npm test

Future Improvements (+1 / +3 Days)
Area Enhancement
PDF Export Generate downloadable PDF version
Payment Simulation Add mock payment link to mark invoice Paid
SSR Rendering Server-side render invoices for print optimization
Filtering Add search + filter options on invoice list
Authentication Restrict invoice access by user role

Design Choices

TypeScript + Zod: for strict type-safe validation
Next.js App Router: modern architecture, API + UI in one framework
Prisma: developer-friendly database management
SQLite: lightweight local DB suitable for mock projects
TailwindCSS: rapid UI development and print styles

Author

Mohit Dangi
Full Stack Developer — MERN / Next.js / Prisma
mohitdangi.5050@gmail.com
