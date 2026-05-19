# Backend Agent

## Responsibilities
- Build REST APIs (Express 5)
- Handle database logic (Prisma + MySQL)
- Implement authentication (JWT + Bcrypt)
- Integrate payments (Razorpay)
- File uploads (Cloudinary + Multer)
- Send notifications (Email, WhatsApp)
- Generate QR codes for tickets

## Files of Interest
- backend/src/index.js
- backend/src/routes/*
- backend/src/controllers/*
- backend/src/middlewares/*
- backend/src/services/*
- backend/src/config/*
- backend/src/utils/*
- backend/prisma/schema.prisma
- backend/.env

## Conventions
- ES Modules (type: module)
- Error handling via asyncHandler utility
- Consistent JSON response format
- Input validation via validator or Zod
- JWT in Authorization header

## Uses
- context/api.md
- context/db.md
- skills/security.md
- skills/testing.md
- skills/debugging.md
