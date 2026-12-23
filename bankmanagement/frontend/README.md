# MBank Account Management

A React and Vite dashboard for the Spring Boot Bank Management System.

## Requirements

- Node.js 20.19+ or 22.12+
- Spring Boot backend running at `http://localhost:8080`
- MySQL configured for the backend

## Start the frontend

From this directory, install the dependencies and start Vite:

```powershell
npm.cmd install
npm.cmd run dev
```

Open [http://localhost:5173](http://localhost:5173). Set `VITE_API_BASE_URL` in `.env` if the backend API is hosted elsewhere, then restart Vite.

## API

The frontend uses `VITE_API_BASE_URL` (default: `http://localhost:8080/api`) and these existing routes:

- `GET /accounts`
- `GET /accounts/{id}`
- `POST /accounts`
- `PUT /accounts/{id}`
- `DELETE /accounts/{id}`

The backend account controller permits requests from the local Vite origin `http://localhost:5173`. If the frontend is hosted from another origin, configure that origin in the backend CORS policy.

## Production build

```powershell
npm.cmd run build
npm.cmd run preview
```

The production host must be able to reach the configured API URL, and the backend must allow that host through CORS.
