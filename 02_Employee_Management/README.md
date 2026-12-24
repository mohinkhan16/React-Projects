# EmployeeHub — Employee Management System

A responsive React application for managing employee records, built with Vite, React-Bootstrap, Formik, Yup, and Axios.

## Live Demo

**[https://employeemanagement-fullstack.vercel.app/](https://employeemanagement-fullstack.vercel.app/)**

## Features

- **Employee Directory**: View all employees in a responsive table showing initials avatar, name, email, employee ID, designation, department badge, salary (formatted in `₹`), employment status badge, and mobile number.
- **Search & Filter**: Filter records in real time by name, email, designation, or employee ID, as well as by department (`HR`, `IT`, `Finance`, `Security`) and status (`Active`, `Terminated`).
- **Add Employee**: Dedicated form powered by Formik and Yup validation for creating new employee records, with feedback alerts and automatic redirect back to the directory on success.
- **View Details Modal**: Inspect an employee's full profile in a centered modal, with a quick shortcut to edit.
- **Edit Employee Modal**: Update employee `name`, `email`, and `mobile` with inline validation while preserving department and designation (matching backend `PATCH` constraints).
- **Delete Confirmation**: Permanently delete an employee after confirming inside a modal dialog.
- **State & Error Handling**: Includes refresh support, loading spinner cards, dismissible alert banners, and a route error boundary page.

## Tech Stack

| Category | Technology |
| --- | --- |
| Frontend | React `19`, React DOM `19` |
| Build Tool | Vite `8` |
| Routing | React Router DOM `7` |
| UI & Styling | Bootstrap `5`, React-Bootstrap `2`, Bootstrap Icons |
| Forms & Validation | Formik `2`, Yup `1` |
| HTTP Client | Axios `1` |
| Linting | ESLint `10` |

## Routes

| Path | Component | Description |
| --- | --- | --- |
| `/` | `Employee` | Employee directory (default view) |
| `/employee` | `Employee` | Employee directory |
| `/add-employee` | `AddEmployee` | Form to add a new employee |

## Project Structure

```text
02_Employee_Management/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── API/
│   │   ├── EmployeeApi.js
│   │   ├── EmployeeAxios.js
│   │   └── EmployeeAxious.js
│   ├── assets/
│   ├── components/
│   │   ├── AddEmployee.jsx
│   │   └── Employee.jsx
│   ├── routes/
│   │   └── MainLayout.jsx
│   ├── ui/
│   │   ├── Error.jsx
│   │   ├── Loading.jsx
│   │   └── Navbar.jsx
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── eslint.config.js
├── index.html
├── package.json
└── vite.config.js
```

## API Configuration

API calls are handled via Axios in `src/API/EmployeeAxios.js`. The base URL is read from the `VITE_BASE_URL` environment variable, with a fallback to the hosted backend API:

```env
VITE_BASE_URL=https://backend-projects-x8ut.onrender.com/employee
```

### Endpoints Used

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/allEmployee` | Fetch all employees |
| `GET` | `/:id` | Fetch a single employee by ID |
| `POST` | `/add` | Add a new employee |
| `PATCH` | `/:id` | Update employee `name`, `email`, and `mobile` |
| `DELETE` | `/:id` | Delete an employee by ID |

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment (optional)**

   Create a `.env` file in the project root if you want to point to a custom backend URL:

   ```env
   VITE_BASE_URL=https://your-backend-url/employee
   ```

3. **Start the development server**

   ```bash
   npm run dev
   ```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the app for production into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the project |
