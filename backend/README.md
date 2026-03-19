# X-ray Lab Management System - Backend

This is the backend for the X-ray Lab Management System, built with **Django** and **Django REST Framework (DRF)**.

## Features Included
*   **Custom User Model**: Role-based access control with `Patient`, `Doctor`, and `Admin` roles.
*   **JWT Authentication**: Secure API endpoints using JSON Web Tokens.
*   **Booking APIs**: Patients can create and list their bookings. Admins/Doctors can manage all bookings.
*   **Scan APIs**: Handling file uploads for scan images (`Pillow`) and reports. Patients can view their results, Doctors can upload them.
*   **External Integration API**: An endpoint `/api/external/patient-scans/` available for external clinics to fetch completed scans.
*   **CORS Enabled**: Ready for frontend integration.

## Setup Instructions

### 1. Requirements
Ensure you have Python installed. The project currently uses `SQLite` for development but includes configuration parameters prepared for `PostgreSQL` in `config/settings.py`.

### 2. Environment Setup
```bash
# Navigate to backend directory
cd backend

# Create virtual environment if you haven't
python -m venv venv

# Activate virtual environment
# On Windows:
.\venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies (already installed during setup)
pip install -r requirements.txt # (If provided, otherwise pip install django djangorestframework djangorestframework-simplejwt django-cors-headers Pillow psycopg2-binary)
```

### 3. Database Migrations
Migrations have been applied. If starting fresh:
```bash
python manage.py makemigrations
python manage.py migrate
```

### 4. Running the Development Server
```bash
python manage.py runserver
```

## API Endpoints Overview

### Authentication
*   **POST** `/api/register/` - Register a new user (patient, doctor, admin)
*   **POST** `/api/login/` - Obtain JWT tokens (Access & Refresh)
*   **POST** `/api/login/refresh/` - Refresh JWT access token
*   **GET** `/api/user/` - Fetch the profile of the current logged-in user (requires Bearer token)

### Bookings (Requires Authentication)
*   **GET** `/api/bookings/` - List bookings (Patients see own, Admins/Doctors see all)
*   **POST** `/api/bookings/` - Create a new booking
*   **GET/PUT/DELETE** `/api/bookings/<id>/` - Manage specific booking

### Scans (Requires Authentication)
*   **GET** `/api/scans/` - List scans
*   **POST** `/api/scans/` - Upload a new scan (Can include `multipart/form-data` for `image` and `report`)
*   **GET/PUT/DELETE** `/api/scans/<id>/` - Manage specific scan

### External Integration
*   **GET** `/api/external/patient-scans/` - Public (currently) endpoint for external clinics to fetch completed scans.
    *   *Query Params*: `?patient_id=<id>` or `?patient_username=<username>`

## Postman Testing
When testing in Postman, after logging in to `/api/login/`, copy the `access` token. In your other requests, go to the **Authorization** tab, select **Bearer Token**, and paste your token.
