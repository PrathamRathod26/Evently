# 🎉 Evently - Event Management and RSVP Platform

**Evently** is a full-stack web application that allows users to create, manage, and RSVP to events. It includes secure authentication, real-time RSVP updates, dynamic slug-based routing, and a rich text description editor with **Quill.js**.

---

## ✨ Features

- 🔐 User Authentication with **JWT & Refresh Tokens**
- 📝 Create, Edit, and Delete Events
- 📍 Google Maps Integration for Event Location
- 🖊️ Rich Text Event Description with **Quill.js**
- ⚡ Real-time RSVP Updates
- 🌐 REST API built with **Node.js & Express**
- 📦 **PostgreSQL** database integration
- 🎨 Responsive UI with **React + Material UI**

---

## 🛠️ Tech Stack

**Frontend:**
- React.js
- Material UI
- React Router
- Quill.js

**Backend:**
- Node.js
- Express.js
- PostgreSQL (via [`postgres.js`](https://www.npmjs.com/package/postgres))
- JWT (Authentication & Refresh Tokens)

---

## 🚀 Getting Started

Follow these steps to run **Evently** locally:

### 1. Clone the Repository

```bash
git clone [https://github.com/PrathamRathod26/Evently.git](https://github.com/PrathamRathod26/Evently.git)
cd Evently
```

### 2. Setup Environment Variables

You will need two `.env` files — one in the `backend` and one in the `frontend`.

Copy the example files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Fill in the values as explained inside each `.env.example`.

### 3. Install Dependencies

**Backend**
```bash
cd backend
npm install
```

**Frontend**
```bash
cd ../frontend
npm install
```

### 4. Run the Application

**Backend**
```bash
cd backend
npm run dev
```

**Frontend**
```bash
cd ../frontend
npm run dev
```

The backend will typically run on `http://localhost:5001`.
The frontend will typically run on `http://localhost:5173` (Vite default).

---

## 📂 Project Structure

```
Evently/
├── backend/           # Express + PostgreSQL REST API
│   ├── controllers/
│   ├── routes/
│   ├── models/
│   └── ...
├── frontend/          # React + Material UI client
│   ├── src/
│   ├── public/
│   └── ...
├── .gitignore
├── README.md
└── package.json
```

---

## 📝 Environment Variables

**Backend .env**
```
PORT=5001
PGUSER=your_postgres_username
PGPASSWORD=your_postgres_password
PGHOST=localhost
PGDATABASE=your_database_name
JWT_SECRET=your_jwt_secret_key
REFRESH_TOKEN_SECRET=your_refresh_token_secret_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
MAIL_USER=your_email@example.com
MAIL_PASS=your_email_password
```

**Frontend .env**
```
VITE_GOOGLE_MAP_API_KEY=your_google_map_api_key
```

---

## 📖 Usage

- Register a new account or login.
- Create events with a title, description, date, time, and location.
- Share the event link with others.
- Users can RSVP to events, and the host can see real-time updates.
- Edit or delete events as the event owner.

---

## 🌍 Deployment

- The frontend can be deployed on Vercel/Netlify.
- The backend can be deployed on Render/Heroku/AWS.

---

## 🤝 Contributing

Contributions are welcome!

If you'd like to contribute, fork the repo and submit a pull request.

## 🙏 Acknowledgements
- [Quill.js](https://quilljs.com/)
- [Material UI](https://mui.com/)
- [Postgres.js](https://www.npmjs.com/package/postgres)
