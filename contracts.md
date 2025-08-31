# Portfolio API Contracts & Integration Plan

## Current Frontend Implementation

### Mock Data Used
- **Contact Form**: Currently saves to local state only
- **Personal Info**: Static data in `mockData.js`
- **Projects**: Static project list with placeholder URLs
- **Skills**: Static skill categories and items

## Backend API Requirements

### 1. Contact Form Endpoint
```
POST /api/contact
Content-Type: application/json

Request Body:
{
  "name": "string (required)",
  "email": "string (required, valid email)",
  "message": "string (required)"
}

Response:
{
  "success": true,
  "message": "Message sent successfully",
  "id": "contact_submission_id"
}

Error Response:
{
  "success": false,
  "message": "Error description",
  "errors": ["field validation errors"]
}
```

### 2. Resume Download Redirect
```
GET /api/resume
Response: 302 Redirect to Google Drive URL
```

## Database Schema

### Contact Submissions Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  message: String,
  createdAt: Date,
  ipAddress: String (optional),
  userAgent: String (optional)
}
```

## Email Service Configuration

### Gmail SMTP Setup
- **Service**: Gmail SMTP
- **Host**: smtp.gmail.com
- **Port**: 587
- **Auth**: Gmail app password
- **Recipients**: 
  - Admin notification: rachitkapoor2281@gmail.com
  - User confirmation: sender's email

### Email Templates
1. **Admin Notification**: New contact form submission
2. **User Confirmation**: Thank you message

## Environment Variables Required

```env
# Database
MONGODB_URI=mongodb_connection_string
DB_NAME=portfolio_db

# Email Service
EMAIL_USER=rachitkapoor2281@gmail.com
EMAIL_PASS=gmail_app_password

# Application
PORT=8001
FRONTEND_ORIGIN=http://localhost:3000
RESUME_URL=https://drive.google.com/file/d/1TWW2xJMddSRQnAqe9oCCmF2ksJZdXLyf/view?usp=drive_link

# Security
JWT_SECRET=random_secret_key
```

## Frontend Integration Changes

### 1. Replace Mock Contact Form
- Remove mock form submission in `Contact.js`
- Add actual API call to `/api/contact`
- Handle loading states and error responses
- Update success/error messaging

### 2. API Service Layer
Create `src/services/api.js`:
```javascript
const API_BASE = process.env.REACT_APP_BACKEND_URL;

export const submitContactForm = async (formData) => {
  // POST to /api/contact
};

export const getResumeUrl = () => {
  // GET /api/resume redirect
};
```

### 3. Environment Variables
Update `.env`:
```env
REACT_APP_BACKEND_URL=http://localhost:8001
```

## Implementation Steps

1. **Backend Setup**
   - Initialize Node.js + Express server
   - Configure MongoDB connection
   - Set up Gmail SMTP with Nodemailer
   - Implement contact form endpoint
   - Add resume redirect endpoint

2. **Frontend Integration**
   - Create API service layer
   - Update Contact component
   - Replace mock data with real API calls
   - Add proper error handling

3. **Testing**
   - Test contact form submission
   - Verify email notifications work
   - Test resume download redirect
   - Validate error handling

## Security Considerations

- Input validation and sanitization
- Rate limiting for contact form
- CORS configuration
- Email validation
- Environment variable protection

## Deployment Preparation

### Render Configuration
- Build commands for frontend/backend
- Environment variable setup
- Database connection string
- Gmail SMTP configuration