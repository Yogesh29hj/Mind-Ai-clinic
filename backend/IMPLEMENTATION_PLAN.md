# Backend Implementation Plan

This document outlines the strategy for implementing the backend API routes for the Dnycare Application, matching the structure of your existing NodeJS/PostgreSQL backend.

## 1. Route Structure Overview
Based on your provided file list, we will organize the backend into the following modular route files:

| Route File | Purpose | Corresponding App Screen |
| :--- | :--- | :--- |
| **`authRoutes.js`** | User authentication (Login, Register, Token Refresh). | **Welcome/Login Screen** |
| **`patientRoutes.js`** | Patient CRUD (Create, Read, Update, List). | **Patient Profile Screen** |
| **`appointmentRoutes.js`** | Scheduling and retrieving appointments. | **Appointment Screen** |
| **`noteRoutes.js`** | Managing clinical session notes (Rich text). | **Session Notes Screen** |
| **`recordingRoutes.js`** | Handling audio file uploads and metadata. | **Session Recording Screen** |
| **`dsm5Routes.js`** | Searching and retrieving DSM-5 criteria | **DSM-5 Reference Screen** |
| **`aiRoutes.js`** | AI processing (Transcription, Summarization, Insights). | **Session Notes / Recording** |
| **`settingsRoutes.js`** | User preferences (Practice info, privacy settings). | **Settings Screen** |
| **`analyticsRoutes.js`** | Dashboard statistics (Time saved, patient counts). | **Home Dashboard** |
| **`activityRoutes.js`** | Logging user actions/audit trails. | *(Background Feature)* |
| **`clinicalRoutes.js`** | Specific clinical data (Diagnoses, Meds, Allergies). | **Patient Profile (Tabs)** |

---

## 2. Implementation Lifecycle

### Phase 1: Core Foundation & Auth
**Goal:** Ensure the server runs and users can log in to get a JWT token.
1.  **Server Setup**: Configure `server.js` with Express, Middleware (CORS, Helmet), and Postgres Layout.
2.  **DB Connection**: Verify `pg` connection to your existing database.
3.  **Auth Routes**:
    *   `POST /api/auth/login`: Verify credentials against `users` table.
    *   `POST /api/auth/register`: Create new user.
    *   **Middleware**: Create `authMiddleware.js` to protect routes using `JWT_SECRET`.

### Phase 2: Essential Data Connectivity
**Goal:** Populate the main screens with real data.
1.  **Patients API** (`patientRoutes.js`):
    *   `GET /api/patients`: List all patients for the dashboard/search.
    *   `GET /api/patients/:id`: Get full profile for **Patient Profile Screen**.
2.  **Appointments API** (`appointmentRoutes.js`):
    *   `GET /api/appointments`: Get upcoming schedule for **Appointment Screen**.
3.  **DSM-5 API** (`dsm5Routes.js`):
    *   `GET /api/dsm5/search`: Search by code or keyword.
    *   `GET /api/dsm5/categories`: List categories for filters.

### Phase 3: Clinical Features & AI
**Goal:** Enable the "Work" features of the app.
1.  **Notes API** (`noteRoutes.js`): 
    *   `POST /api/notes`: Save session notes.
    *   `GET /api/notes/patient/:id`: List history.
2.  **Recordings API** (`recordingRoutes.js`):
    *   `POST /api/recordings/upload`: Handle audio upload (Multer/S3 or Local).
3.  **AI API** (`aiRoutes.js`):
    *   `POST /api/ai/transcribe`: Send audio to OpenAI Whisper -> Return text.
    *   `POST /api/ai/summarize`: Send text to LLM -> Return clinical summary.

### Phase 4: Polish & User Settings
1.  **Settings API** (`settingsRoutes.js`): Save local toggle preferences to DB ( `user_settings` table).
2.  **Analytics API** (`analyticsRoutes.js`): Aggregate SQL queries for the "Stats Cards" on the Home Screen.

---

## 3. Database Schema Alignment
Since we are using your **existing database**, we will inspect the table columns before writing each route to ensure our SQL queries match your schema exactly (e.g., matching `password` vs `password_hash`, `full_name` vs `first_name` + `last_name`).

## 4. Next Steps for Developer (Me)
1.  Create the `routes/` folder structure.
2.  Implement `authRoutes.js` first to secure the API.
3.  Implement `patientRoutes.js` and `appointmentRoutes.js` to connect the main UI.

**Question:** Do you have the `aiRoutes.js` logic for OpenAI already, or should I write a standard implementation for Whisper/GPT-4?
