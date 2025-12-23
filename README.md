# Secure Document Collaboration System

An end-to-end secure document collaboration platform built with the MEAN stack (MongoDB, Express, Angular, Node.js).

## Tech Stack
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **Frontend**: Angular (Standalone Components)
- **Security**: JWT, BcryptJS, RBAC Middlewares
- **File Handling**: Multer

## Core Features
1. **JWT Authentication**: Secure user registration and login.
2. **Role-Based Access Control (RBAC)**:
    - **Admin**: Full control over users and all documents.
    - **User**: Manage own documents and view shared ones.
3. **Document Management**:
    - Upload files (PDF, DOCX, PNG, JPG) up to 5MB.
    - Share documents with other users.
    - Secure file access and deletion permissions.
4. **Dashboards**: Dedicated interfaces for Admins and Users.

## Setup Instructions

### Environment Variables
Create a `.env` file in the `backend` folder:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_key
```

### Running the Backend
```bash
cd backend
npm install
npm start
```

### Running the Frontend
```bash
cd frontend
npm install
npm start
```

## API Documentation

### Auth
- `POST /api/auth/register`: Register a new user.
- `POST /api/auth/login`: Login and receive JWT.

### Documents
- `GET /api/documents`: List documents (filtered by role).
- `POST /api/documents/upload`: Upload a single file.
- `DELETE /api/documents/:id`: Delete a document.
- `POST /api/documents/share`: Share a document with `userId`.

### Users (Admin Only)
- `GET /api/users`: List all users.
- `PUT /api/users/:id/role`: Update user role.
- `DELETE /api/users/:id`: Delete user.

## Assumptions & Constraints
- MongoDB must be running locally or a cloud URI must be provided.
- `uploads` folder is used for local file storage (for demo purposes).
- Frontend assumes backend is running on `http://localhost:5000`.
