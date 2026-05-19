# EventEase Architecture

## Tech Stack
- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS
- **Backend:** Node.js + Express 5 + Prisma ORM
- **Database:** MySQL
- **Auth:** JWT + Bcrypt
- **Payments:** Razorpay
- **Media:** Cloudinary + Multer
- **Notifications:** Nodemailer (SMTP) + WhatsApp Cloud API
- **Forms:** React Hook Form + Zod
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Toasts:** React Hot Toast

## Project Structure
```
event/
├── agent.md                  # Brain / Orchestrator
├── context/                  # Knowledge base
├── agents/                   # Role-based workers
├── skills/                   # How-to guides
├── backend/
│   ├── prisma/schema.prisma  # DB schema
│   ├── src/
│   │   ├── index.js          # Express entry point
│   │   ├── config/           # DB, Cloudinary, Razorpay config
│   │   ├── controllers/      # Route handlers
│   │   ├── middlewares/       # Auth, validation, error handling
│   │   ├── routes/           # Express routers
│   │   ├── services/         # Business logic (email, payment, SMS)
│   │   └── utils/            # Helpers (QR, codes, async handler)
│   └── .env                  # Environment variables
└── frontend/
    └── src/
        ├── App.tsx           # Root component + Router
        ├── main.tsx          # Entry point
        ├── components/       # Reusable UI components
        ├── pages/            # Page-level components
        ├── services/         # API client (axios)
        ├── hooks/            # Custom React hooks
        ├── context/          # React context providers
        └── utils/            # Helpers (cn, formatDate)
```

## Data Flow
1. User interacts with React UI
2. Frontend calls backend via Axios (REST API)
3. Express routes -> controllers -> services -> Prisma -> MySQL
4. JWT auth middleware protects routes
5. Cloudinary handles image uploads
6. Razorpay handles payment flow
7. Nodemailer / WhatsApp API send notifications

## Route Design
- Frontend: React Router DOM v7 with BrowserRouter
- Backend: Express routers mounted under /api/
- API base URL: http://localhost:5000 (dev)
