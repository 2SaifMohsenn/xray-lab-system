X-Ray Lab System

This repository contains a Django REST backend and a React Native frontend for an X-Ray Laboratory system with three roles: Patient, Admin, and Doctor. It also includes a mobile flavor.

Quick Overview
- Backend: Django + Django REST Framework (backend/)
- Frontend: React Native / Expo (frontend/, mobile/)

Core features implemented
- JWT authentication (access + refresh)
- Role-based models: `User` with `role` (patient, doctor, admin)
- Appointments, ScanRequests (from Dental system), X-Ray images, Diagnosis reports
- Notification model and optional FCM push helper
- Backwards-compatible endpoints for older frontend: `/bookings/` and `/scans/`

Backend (development) - Run locally
1. Create and activate a Python virtual environment and install dependencies:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
python -m pip install -r requirements.txt
```

2. Configure environment variables (optional):
- `DENTAL_API_KEY` — API key to validate incoming dental scan requests (optional)
- `FCM_SERVER_KEY` — FCM server key if you want server push notifications (optional)

3. Run migrations and start the development server:

```powershell
cd backend
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py runserver
```

4. API root: `http://127.0.0.1:8000/api/`

Key API endpoints (examples)
- `POST /api/register/` — register user
- `POST /api/login/` — obtain JWT pair
- `POST /api/login/refresh/` — refresh access token
- `GET/POST /api/appointments/` — manage appointments (also available at `/api/bookings/` for compatibility)
- `GET/POST /api/scans/` — legacy-compatible scans endpoint (aggregates appointments, images, reports)
- `GET/POST /api/xray-images/` — raw image endpoint
- `GET/POST /api/reports/` — diagnosis reports
- `POST /api/scan-requests/` — external dental system can create scan requests (set `DENTAL_API_KEY` to protect)

Frontend (development)
- The `frontend/` and `mobile/` folders contain React Native projects with an `api/axios.js` client that injects JWT tokens stored in AsyncStorage and supports token refresh.
- Start with your preferred workflow (Expo/CLI) depending on which folder you use.

Notes and Next Steps
- Images and files are stored in `MEDIA_ROOT` by default. For production, configure Cloudinary or S3 in `config/settings.py`.
- For push notifications, provide `FCM_SERVER_KEY` and configure device token registration (AuthContext exposes `setFcmToken`).
- Cross-system integration: use `/api/scan-requests/` to post requests from the Dental Clinic system. The X-Ray system will create Appointments from requests using the shared patient identifier.

If you want, I can:
- Finish UI screens and polish flows for Patient/Admin/Doctor
- Integrate FCM in the mobile app and save device tokens automatically
- Add CI/test coverage and example Postman collection
