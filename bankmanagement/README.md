# Bank Account Management System

## Project Overview
The Bank Management System is a React and Spring Boot application backed by MySQL. Administrators register and authenticate independently, and all bank account data is scoped to the authenticated admin.

## Technologies Used
- Java 21
- Spring Boot
- Spring Data JPA
- Hibernate ORM
- MySQL
- Maven
- REST API
- Swagger UI
- Postman
- VS Code

## Features
- Create a new bank account
- View all bank accounts
- Search bank account by ID
- Update account information
- Delete bank accounts
- Prevent duplicate account numbers
- Validate account information
- Handle API errors
- Automatically generate database tables using Hibernate
- Register multiple admins with BCrypt password storage and JWT authentication
- Update admin profile details and change passwords
- Restrict account reads and writes to the authenticated admin

## Database Details
Database Name: `bank_management`

Account Table Name: `bank_accounts`
Administrator Table Name: `admins`

### Admin Attributes
- id
- fullName (mapped to the existing `name` column to preserve existing admins)
- email
- password (stored as a BCrypt hash)
- createdAt

### Account Attributes
- accountId
- accountHolderName
- accountNumber
- accountType
- branchName
- balance
- openingDate
- admin_id (owner; existing unowned rows are assigned to the earliest existing admin)

The current application models bank accounts only; it does not have separate customer, transaction, deposit, or withdrawal entities/APIs.

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Administrator login; returns a JWT |
| POST | `/api/admin/register` | Register an administrator |
| GET | `/api/admin/me` | Get the authenticated admin profile |
| PUT | `/api/admin/profile` | Update the admin's full name |
| PUT | `/api/admin/password` | Change password (requires current password) |
| POST | `/api/accounts` | Create account |
| GET | `/api/accounts` | Get all accounts |
| GET | `/api/accounts/{id}` | Get account by ID |
| PUT | `/api/accounts/{id}` | Update account |
| DELETE | `/api/accounts/{id}` | Delete account |

## Run the Project

1. Install Java 21, MySQL, and Node.js.
2. Create the database once in MySQL:

```sql
CREATE DATABASE bank_management;
```

3. From the project root, configure the database connection and create a strong JWT signing key in PowerShell. Keep and reuse the JWT key across restarts; changing it invalidates issued tokens:

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/bank_management"
$env:DB_USERNAME = "root"
$secureDbPassword = Read-Host "MySQL password" -AsSecureString
$env:DB_PASSWORD = (New-Object System.Net.NetworkCredential("", $secureDbPassword)).Password

$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$bytes = New-Object byte[] 32
$rng.GetBytes($bytes)
$env:JWT_SECRET_BASE64 = [Convert]::ToBase64String($bytes)
$rng.Dispose()
```

4. Start the backend. The first admin can now be created from the frontend; there are no hardcoded admin credentials. `ADMIN_EMAIL`/`ADMIN_PASSWORD` may optionally be provided to bootstrap an admin instead.

```powershell
.\mvnw.cmd spring-boot:run
```

5. In a second terminal, start the frontend:

```powershell
Set-Location .\frontend
npm.cmd run dev
```

Open `http://localhost:5173`, select **Create Admin Account**, then sign in. Use passwords of at least 12 characters and no more than 72 UTF-8 bytes. `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, and `JWT_SECRET_BASE64` are read from the environment; no database password or signing key is stored in the repository.

Hibernate uses `ddl-auto=update` to add the admin ownership columns without dropping existing tables or rows. At startup, existing accounts without an owner are assigned to the earliest existing admin. If the database has no admins, the first registered admin receives those legacy accounts.

## Authentication verification

The integration tests use an isolated H2 database and cover registration, BCrypt storage, duplicate email handling, profile updates, password changes, login, owner isolation, and account CRUD:

```powershell
.\mvnw.cmd test
```

Manual checks:

1. Register two admins with different email addresses, then sign in as each.
2. Create an account as the first admin. Verify it appears in that admin's dashboard and not in the second admin's.
3. Try opening the first admin's account URL while signed in as the second admin; the API returns `404` and does not expose the record.
4. In **Profile**, update the full name and verify the dashboard/navbar update. Change the password with the current password; an incorrect current password is rejected, and the new password works on the next login.
5. Use **Log out** and verify protected routes return to the sign-in page. An unauthenticated request to `/api/accounts` returns `401`.

## Swagger Documentation

Open:

`http://localhost:8080/swagger-ui/index.html`

## Author
Santhosh Kumar

## Project Status
Completed – Backend CRUD APIs, JWT administrator authentication, and Swagger documentation implemented.