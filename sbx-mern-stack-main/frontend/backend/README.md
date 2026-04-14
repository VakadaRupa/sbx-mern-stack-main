# Django MongoDB Authentication Backend

## Setup Instructions

### 1. Install MongoDB Locally
Download and install MongoDB Community Edition from https://www.mongodb.com/try/download/community

### 2. Start MongoDB
```bash
# Windows (assuming MongoDB is installed in default location)
mongod
```

Or if you have MongoDB as a service:
```bash
# Windows with service
net start MongoDB
```

### 3. Install Python Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 4. Run Django Server
```bash
python manage.py runserver
```

The server will start at `http://localhost:8000`

---

## API Endpoints

### 1. **Signup**
**POST** `/api/auth/signup/`

Request body:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirm_password": "password123",
  "role": "viewer"  // Optional: viewer, engineer, manager, admin
}
```

Response (Success 201):
```json
{
  "success": true,
  "message": "User created successfully",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "viewer",
    "is_active": true,
    "created_at": "2024-01-15T10:30:00.000000Z"
  },
  "token": "secure_token_here"
}
```

---

### 2. **Login**
**POST** `/api/auth/login/`

Request body:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Response (Success 200):
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "viewer",
    "is_active": true,
    "created_at": "2024-01-15T10:30:00.000000Z"
  },
  "token": "secure_token_here"
}
```

---

### 3. **Get User (Protected)**
**GET** `/api/auth/user/<user_id>/`

Headers:
```
Authorization: Token your_token_here
```

Response (Success 200):
```json
{
  "success": true,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "viewer",
    "is_active": true,
    "created_at": "2024-01-15T10:30:00.000000Z"
  }
}
```

---

### 4. **Logout (Protected)**
**POST** `/api/auth/logout/`

Headers:
```
Authorization: Token your_token_here
```

Response (Success 200):
```json
{
  "success": true,
  "message": "Logout successful"
}
```

---

### 5. **Documents (Protected)**
**GET** `/api/documents/`

Headers:
```
Authorization: Token your_token_here
```

Response (Success 200):
```json
{
  "success": true,
  "data": [
    {
      "id": "<mongo_id>",
      "documentId": "DOC-123",
      "documentName": "Specs",
      "process": "design",
      "acl": "internal",
      "lastUpdated": "2025-01-15T12:00:00"
    }
  ]
}
```

**POST** `/api/documents/`

Headers:
```
Authorization: Token your_token_here
Content-Type: application/json
```

Request body:
```json
{
  "documentId": "DOC-123",
  "documentName": "Specs",
  "process": "design",
  "acl": "internal",
  "lastUpdated": "2025-01-15T12:00:00"
}
```

Response (Success 201):
```json
{
  "success": true,
  "data": {
    "id": "<mongo_id>",
    "documentId": "DOC-123",
    "documentName": "Specs",
    "process": "design",
    "acl": "internal",
    "lastUpdated": "2025-01-15T12:00:00"
  }
}
```

---

### 6. **Planning (Protected)**
**GET** `/api/planning/`

Headers:
```
Authorization: Token your_token_here
```

Response (Success 200):
```json
{
  "success": true,
  "data": [
    {
      "id": "<mongo_id>",
      "projectName": "Project A",
      "startDate": "2025-01-01",
      "endDate": "2025-06-30",
      "grafName": "Timeline"
    }
  ]
}
```

**POST** `/api/planning/`

Headers:
```
Authorization: Token your_token_here
Content-Type: application/json
```

Request body:
```json
{
  "projectName": "Project A",
  "startDate": "2025-01-01",
  "endDate": "2025-06-30",
  "grafName": "Timeline"
}
```

Response (Success 201):
```json
{
  "success": true,
  "data": {
    "id": "<mongo_id>",
    "projectName": "Project A",
    "startDate": "2025-01-01",
    "endDate": "2025-06-30",
    "grafName": "Timeline"
  }
}
```

---

### 7. **Billing (Protected)**
**GET** `/api/billing/`

Headers:
```
Authorization: Token your_token_here
```

Response (Success 200):
```json
{
  "success": true,
  "data": [
    {
      "id": "<mongo_id>",
      "invoiceId": "INV-1001",
      "supplierId": "SUP-1",
      "invoiceDate": "2025-01-15",
      "dueDate": "2025-02-15",
      "totalAmount": 1000.00,
      "status": "Pending",
      "qcStatus": "pending"
    }
  ]
}
```

**POST** `/api/billing/`

Headers:
```
Authorization: Token your_token_here
Content-Type: application/json
```

Request body:
```json
{
  "invoiceId": "INV-1001",
  "supplierId": "SUP-1",
  "invoiceDate": "2025-01-15",
  "dueDate": "2025-02-15",
  "totalAmount": 1000.00,
  "status": "Pending",
  "qcStatus": "pending"
}
```

Response (Success 201):
```json
{
  "success": true,
  "data": {
    "id": "<mongo_id>",
    "invoiceId": "INV-1001",
    "supplierId": "SUP-1",
    "invoiceDate": "2025-01-15",
    "dueDate": "2025-02-15",
    "totalAmount": 1000.00,
    "status": "Pending",
    "qcStatus": "pending"
  }
}
```

---

### 8. **Warehouse / Inventory Management (Protected)**

**GET** `/api/batch/warehouse/`

Headers:
```
Authorization: Token your_token_here
```

Response (Success 200):
```json
{
  "success": true,
  "data": [
    {
      "id": "<mongo_id>",
      "warehouseId": "WH-20260101000000-abc123",
      "warehouseType": "Finished",
      "batchNumber": "BATCH-001",
      "deviceSerial": "SN-123",
      "storageLocation": "Rack A1",
      "quantity": 1,
      "status": "Stored",
      "entryDate": "2026-01-01T12:00:00Z",
      "exitDate": "",
      "handledBy": "operator1"
    }
  ]
}
```

**POST** `/api/batch/warehouse/`

Headers:
```
Authorization: Token your_token_here
Content-Type: application/json
```

Request body:
```json
{
  "warehouseId": "WH-20260101000000-abc123",
  "warehouseType": "Finished",
  "batchNumber": "BATCH-001",
  "deviceSerial": "SN-123",
  "storageLocation": "Rack A1",
  "quantity": 1,
  "status": "Stored",
  "entryDate": "2026-01-01T12:00:00Z",
  "handledBy": "operator1"
}
```

Response (Success 201):
```json
{
  "success": true,
  "data": {
    "id": "<mongo_id>",
    "warehouseId": "WH-20260101000000-abc123",
    "warehouseType": "Finished",
    "batchNumber": "BATCH-001",
    "deviceSerial": "SN-123",
    "storageLocation": "Rack A1",
    "quantity": 1,
    "status": "Stored",
    "entryDate": "2026-01-01T12:00:00Z",
    "exitDate": "",
    "handledBy": "operator1"
  }
}
```

---

## User Roles

- **viewer**: Read-only access
- **engineer**: Can create and modify technical content
- **manager**: Can manage team and resources
- **admin**: Full system access

---

## Database

The application uses **MongoDB** running locally at `mongodb://localhost:27017/`

Database name: `react_db` (configurable via `.env` using `MONGODB_NAME`)

Collections:
- `users`
- `documents`
- `planning`
- `billing`

---

## File Structure

```
backend/
├── config/
│   ├── __init__.py
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── auth_app/
│   ├── __init__.py
│   ├── admin.py
│   ├── apps.py
│   ├── models.py
│   ├── serializers.py
│   ├── tests.py
│   ├── urls.py
│   └── views.py
├── manage.py
└── requirements.txt
```

---

## Testing the API

### Using cURL:

```bash
# Signup
curl -X POST http://localhost:8000/api/auth/signup/ \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "confirm_password": "password123",
    "role": "viewer"
  }'

# Login
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Using Postman:
1. Create a new POST request to `http://localhost:8000/api/auth/signup/`
2. Set body to JSON with the required fields
3. Send the request

---

## Notes

- All passwords are hashed using PBKDF2 with SHA256
- Email must be unique
- Password must be at least 6 characters
- CORS is configured to allow requests from `http://localhost:3000` and `http://localhost:5173` (for React frontend)
- All timestamps are in UTC

---

## Environment Variables (Optional)

You can create a `.env` file for production settings:

```
DEBUG=False
SECRET_KEY=your-secret-key
MONGODB_HOST=mongodb://localhost:27017/
MONGODB_NAME=react_db
```
