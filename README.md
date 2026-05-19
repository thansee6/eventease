# EventEase - Full-Stack Event Booking & Management Platform

This project is a full-stack application built for managing events, bookings, and payments.

## Project Structure

- `frontend/`: React + TypeScript + Vite + Tailwind CSS
- `backend/`: Node.js + Express + Prisma (MySQL)

## Tech Stack

### Frontend
- **Framework**: React.js (Vite)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **Forms**: React Hook Form + Zod
- **API Client**: Axios
- **Icons**: Lucide React
- **Animations**: Framer Motion

### Backend
- **Framework**: Express.js
- **Database**: MySQL (via Prisma ORM)
- **Authentication**: JWT + Bcrypt
- **Media**: Cloudinary
- **Payments**: Razorpay
- **Notifications**: Nodemailer + WhatsApp Cloud API

## Getting Started

### Backend Setup
1. `cd backend`
2. Configure `.env` with your database and API credentials.
3. Run `npx prisma generate` (if you have already defined models).
4. Run `npm run dev`.

### Frontend Setup
1. `cd frontend`
2. Run `npm install` (already done during setup).
3. Run `npm run dev`.

## Roadmap (Phases)
1. **Phase 1**: Project Setup (Done)
2. **Phase 2**: Authentication (JWT, Register, Login)
3. **Phase 3**: Event Management
4. **Phase 4**: Booking Module
5. **Phase 5**: Payment Integration (Razorpay)
6. **Phase 6**: Ticket System (QR Code)
7. **Phase 7**: Notifications (Email & WhatsApp)
8. **Phase 8**: Admin Reports & Dashboard
