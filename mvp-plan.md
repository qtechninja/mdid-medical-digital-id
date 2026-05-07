# MVP Plan: MDID – Medical Digital ID

## Description
A web-based MVP that lets users create a secure medical profile and instantly generate a scannable QR code linking to their emergency health information.

## Tech Stack
- **frontend**: React + Vite + Tailwind CSS
- **backend**: Node.js + Express
- **database**: SQLite (better-sqlite3)
- **testing**: Playwright

## Features
1. Medical profile builder — form to enter blood type, allergies, medications, conditions, and emergency contacts
2. QR code generation — unique token-based QR code generated per profile, downloadable as PNG
3. Public scan view — mobile-friendly read-only page accessible via QR scan, no login required
4. Profile dashboard — view, edit, and manage saved medical ID with last-updated timestamp
5. Privacy toggle — user can mark fields as private so they are hidden from the public QR scan view

## Pages
- Dashboard
- Profile Setup
- My QR Code
- Public Medical ID (scan view)

## API Endpoints
- POST /api/profiles — create new medical profile
- GET /api/profiles/:id — fetch profile by ID
- PUT /api/profiles/:id — update profile fields
- GET /api/profiles/:id/qr — generate and return QR code PNG
- GET /api/scan/:token — public endpoint returning safe fields for QR scan view

## Data Models
### MedicalProfile
Fields: id, name, dateOfBirth, bloodType, allergies, medications, conditions, emergencyContactName, emergencyContactPhone, publicFields, scanToken, createdAt, updatedAt

### ScanLog
Fields: id, profileId, scannedAt, ipHash
