# MedFlow ClinicOS

**Independent Full-Stack Medical SaaS & Clinic Booking Concept (AereoStack Portfolio Showcase)**

> **Portfolio Disclaimer:** MedFlow ClinicOS is an independent technical showcase built for the AereoStack portfolio. It does not represent any real clinic or hospital. All physician profiles, patients, appointments, prescriptions, and analytics are 100% synthetic demonstration data.

---

## Core Architecture & Features

1. **Marketing & MDX Content Layer (`/`, `/pricing`, `/blog`, `/blog/[slug]`, `/changelog`, `/privacy`, `/terms`, `/refund`)**
   - Bilingual **Arabic (RTL)** & **English (LTR)** interface with **Light / Dark** theme switching.
   - Hero quick booking search strip, asymmetric Bento Grid capabilities, specialties & physician directory, and pricing comparison matrix with Monthly/Annual toggle.
   - MDX medical operations articles in `/content/blog/*.mdx` with automatic reading-time estimation and sticky Table of Contents (TOC).
2. **Authentication & 4-Role RBAC (`/login`, `/register`, `/reset-password`, `/onboarding`)**
   - Powered by **NextAuth.js** (`CredentialsProvider` with `scrypt` password hashing + optional `GoogleProvider`) and server-verified RBAC roles:
     - `CLINIC_OWNER` (`owner@medflow.demo`)
     - `DOCTOR` (`doctor@medflow.demo`)
     - `RECEPTIONIST` (`reception@medflow.demo`)
     - `PATIENT` (`patient@medflow.demo`)
   - Instant **1-Click 4-Role RBAC Demo Switcher** on `/login` for zero-friction evaluation.
   - **3-Step Clinic Onboarding Wizard** (`/onboarding`) for clinic identity, currency, operating hours, and default consultation slot length.
3. **Public 4-Step Booking Engine (`/book`)**
   - Specialty → Physician → Live Date & Slot Picker (automatically locking booked hours and respecting physician leave dates) → Confirmation with unique reference code, scannable **QR ticket**, printable stylesheet, and 1-tap **WhatsApp (`wa.me`)** sharing.
4. **Clinic ERP Dashboard & Patient Portal (`/dashboard`, `/dashboard/appointments`, `/dashboard/doctors`, `/patient`)**
   - Live KPI cards & interactive **Recharts** visualizations.
   - **TanStack Table** appointment queue with live search, status filtering, 1-click progression (`Waiting` → `In Consultation` → `Completed`), and UTF-8 **CSV export**.
   - Physician weekly roster & leave-date editor synced live with `/book`.
   - Patient portal with live slot-validated appointment rescheduling and **PDF prescription downloads** (`jsPDF`).

---

## Zero-Config Demo Fallback & Supabase PostgreSQL Integration

MedFlow ClinicOS inspects `process.env.DATABASE_URL` before instantiating Prisma (`lib/prisma.ts` & `lib/data-service.ts`):

- **Without `DATABASE_URL` (Zero-Config Mode):** Prisma is never invoked; all API routes seamlessly operate on a rich bilingual in-memory store returning valid HTTP 200/201 JSON with zero database setup errors.
- **With Supabase PostgreSQL:** Supply `DATABASE_URL` and `DIRECT_URL` to switch automatically to persistent PostgreSQL via Prisma ORM.

### Connecting Supabase PostgreSQL

1. Create a new project on [Supabase](https://supabase.com/).
2. Copy the **Transaction Pooler** (`DATABASE_URL`) and **Session / Direct** (`DIRECT_URL`) PostgreSQL connection strings from **Project Settings → Database**.
3. Create `.env` from `.env.example` and populate:
   ```env
   DATABASE_URL="postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres?pgbouncer=true"
   DIRECT_URL="postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres"
   NEXTAUTH_URL="https://your-domain.vercel.app"
   NEXTAUTH_SECRET="generate-a-32-byte-random-secret"
   ```
4. Generate Prisma client and push the schema (`ClinicWorkspace`, `User`, `Specialty`, `DoctorProfile`, `ScheduleSlot`, `Appointment`, `MedicalPrescription`, `Subscription`):
   ```bash
   npx prisma generate
   npx prisma db push
   ```
5. Deploy directly to Vercel or run locally:
   ```bash
   npm install
   npm run build
   npm run start
   ```
