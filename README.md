# VyaparSetu — MSME Business Support Services Marketplace

India's trusted MERN-stack B2B marketplace connecting MSMEs with verified CAs, accountants, GST practitioners, and business consultants.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS v4, Flowbite, Framer Motion |
| State | Redux Toolkit, TanStack Query v5 |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT (access tokens) |
| Payments | Razorpay |
| File Storage | Cloudinary |
| Email | Nodemailer (Gmail SMTP) |
| Forms | React Hook Form + Zod |

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Cloudinary account
- Razorpay account

### 1. Clone & Install
```bash
npm run install:all
```

### 2. Configure Backend
Edit `backend/.env`:
```
MONGO_URI=mongodb://localhost:27017/vyaparsetu
JWT_SECRET=your_secret_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

### 3. Seed Database
```bash
npm run seed
```
Creates admin user: `admin@vyaparsetu.in` / `Admin@123` and all 6 service categories.

### 4. Run Development Servers
```bash
npm run dev
```
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

---

## Demo Video

[▶ Watch Demo Video](https://drive.google.com/file/d/1lCadLOMK444vBhvLkLa7cUToE-7y49tr/view?usp=sharing)

## User Roles

| Role | Access |
|------|--------|
| **User** (MSME) | Browse services, book, upload docs, track tasks, manage subscriptions |
| **Provider** (CA/Expert) | Create services, manage client requests, update tasks, upload deliverables |
| **Admin** | Verify providers, manage categories, monitor platform, resolve disputes |

---

## Key Features

- ✅ Multi-role auth (User / Provider / Admin)
- ✅ Service marketplace with search & filters
- ✅ Razorpay payment integration
- ✅ Secure document vault (Cloudinary)
- ✅ Real-time task tracking with milestone updates
- ✅ Recurring subscription management
- ✅ Admin credential verification workflow
- ✅ Notification system
- ✅ Review & rating system
- ✅ Dispute & complaint management
- ✅ Email notifications (Nodemailer)

---

## API Base URL
```
http://localhost:5000/api
```

## Project Structure
```
MSME Project/
├── backend/
│   ├── src/
│   │   ├── config/       # DB, Cloudinary
│   │   ├── controllers/  # Business logic
│   │   ├── middleware/   # Auth, error handler
│   │   ├── models/       # Mongoose schemas
│   │   ├── routes/       # Express routes
│   │   └── utils/        # Email, notifications, JWT
│   ├── server.js
│   └── seed.js
└── frontend/
    └── src/
        ├── api/          # Axios + all API calls
        ├── components/   # UI + Layout components
        ├── pages/        # All page components
        ├── store/        # Redux slices
        └── utils/        # Helpers, formatters
```
