# 🛡️ Phishing Detection — Node.js Backend

## Folder Structure
```
fyp_node/
├── server.js              ← Entry point
├── .env                   ← Environment variables
├── package.json
├── config/
├── controllers/
│   ├── authController.js
│   ├── detectController.js
│   ├── historyController.js
│   ├── adminController.js
│   ├── blogController.js
│   └── feedbackController.js
├── middleware/
│   └── authMiddleware.js
├── models/
│   ├── User.js
│   ├── Detection.js
│   ├── Blog.js
│   └── Feedback.js
└── routes/
    ├── authRoutes.js
    ├── detectRoutes.js
    ├── historyRoutes.js
    ├── adminRoutes.js
    ├── blogRoutes.js
    └── feedbackRoutes.js
```

## Setup

### 1. Dependencies install karo
```bash
npm install
```

### 2. .env file update karo
```
MONGODB_URI=mongodb://localhost:27017/phishing_detection
JWT_SECRET=koi_bhi_secret_string
FLASK_API_URL=http://localhost:5000
FRONTEND_URL=http://localhost:3000
```

### 3. MongoDB install/start karo
```bash
# Windows: MongoDB service start karo
# Ya MongoDB Atlas free cloud use karo
```

### 4. Admin user banao (ek baar)
```bash
node createAdmin.js
```

### 5. Server start karo
```bash
npm run dev    # Development
npm start      # Production
```

Server: http://localhost:4000

---

## API Endpoints

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | /api/auth/register | Public | Register |
| POST | /api/auth/login | Public | Login |
| GET | /api/auth/me | Private | Profile |
| POST | /api/detect | Private | URL check |
| GET | /api/history | Private | History |
| GET | /api/history/stats | Private | Stats |
| DELETE | /api/history/:id | Private | Delete |
| GET | /api/blogs | Public | All blogs |
| POST | /api/feedback | Public | Submit feedback |
| GET | /api/admin/stats | Admin | Dashboard |
| GET | /api/admin/users | Admin | All users |
| PUT | /api/admin/users/:id/block | Admin | Block user |
| DELETE | /api/admin/users/:id | Admin | Delete user |
