## 💻 Frontend Overview
The frontend is a modern React app using:
- React Router for navigation
- Axios for API calls
- Bootstrap 5 + custom styles
- Components organized by feature (Dashboard, Patients, Providers, etc.)
- Responsive design with dark/light theme toggle

Run frontend:
npm install
npm start

Default runs on:
http://localhost:5173

---

## 🔐 Authentication Flow
- /auth/register — creates patient with hashed password
- /auth/login — returns JWT token
- All other routes require Authorization: Bearer <token>

---

## 🧩 API Highlights

| Method | Endpoint | Description |
|--------|-----------|-------------|
| POST | /api/auth/register | Create new patient account |
| POST | /api/auth/login | Authenticate patient |
| GET | /api/patients | List all patients |
| GET | /api/patients/:id | Get patient by ID |
| POST | /api/patients | Create patient |
| PUT | /api/patients/:id | Update patient |
| DELETE | /api/patients/:id | Delete patient |
| GET | /api/providers | List all providers |
| POST | /api/appointments | Create new appointment |
| PUT | /api/appointments/:id/reschedule | Reschedule |
| PUT | /api/appointments/:id/status | Update status |

---

## 🧠 Notes
- DB syncs automatically via Sequelize (sequelize.sync()).
- Passwords are hashed using bcrypt.
- Input validation handled by express-validator.
- Token-based security middleware guards protected routes.

---

## 🧰 Development Tips
- Keep logging: false in Sequelize for clean output.
- For debugging: logging: console.log in utils/db.js.
- Use Postman or Thunder Client for testing endpoints.
- Backend follows clean layering: Controller → Service → Repository → Model.

---