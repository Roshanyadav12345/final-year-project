# Mero Ghar - Real Estate & Rental Platform

Mero Ghar is a comprehensive platform built to simplify the process of finding, renting, and managing properties in Nepal. It connects Tenants with Property Owners, backed by Super Admins and Inspectors to ensure platform integrity and trust.

## Features

- **Role-Based Workflows**: Tailored experiences for Tenants, Owners, Inspectors, and Super Admins.
- **Property Management**: Owners can list properties with rich descriptions, Cloudinary-backed image galleries, and amenity tags.
- **Interactive Maps**: Full Leaflet.js integration for property location discovery.
- **Booking Engine**: Tenants can request bookings. Owners can review, approve, or decline them.
- **Payments Integration**: Secure payment flows utilizing eSewa (HMAC-SHA256 signature generation) and Khalti gateways for deposits and rent.
- **Complaint Management**: A dedicated channel for tenants to report maintenance issues directly to owners.
- **Inspector Verification**: Super Admins can assign physical site verifications to Inspectors to maintain a high-quality listing standard.
- **Notification System**: Real-time app inbox and SMTP-based email dispatches for critical lifecycle events.
- **Admin Analytics**: High-level tracking of active users, bookings, properties, and revenue.

## Technology Stack

- **Frontend**: React 18, Vite, React Router v6, Tailwind CSS, Axios, Zustand, Leaflet.js
- **Backend**: Spring Boot 3.3, Java 17, Spring Security 6, Spring Data JPA, JavaMailSender
- **Database**: MySQL
- **Cloud Storage**: Cloudinary (Image Hosting)

## Getting Started

### Prerequisites
- Node.js (v18+)
- Java 17
- MySQL Server (running on port 3306)
- Maven

### 1. Database Setup
Ensure MySQL is running. Create the database:
```sql
CREATE DATABASE meroghar;
```

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd mero-ghar-backend
   ```
2. Update the environment variables or `application.yml` with your local credentials for MySQL, SMTP, Cloudinary, eSewa, and Khalti.
3. Run the Spring Boot application:
   ```bash
   mvn spring-boot:run
   ```

### 3. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd mero-ghar-frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## Default Roles & Testing
To fully test the application, register users and manually assign roles (`TENANT`, `OWNER`, `INSPECTOR`, `SUPER_ADMIN`) directly in the MySQL `users` table since registration defaults to `TENANT`.
