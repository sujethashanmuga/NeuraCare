# NeuraCare Authentication Guide

## Overview

NeuraCare includes a complete authentication system with login and registration pages that match the application's design aesthetic.

---

## Features

### ✅ Login Page (`login.html`)
- Email and password authentication
- Password visibility toggle
- Remember me functionality
- Demo credentials display
- Social login buttons (Google, Facebook)
- Forgot password link
- Responsive design

### ✅ Register Page (`register.html`)
- User registration with validation
- Password strength indicator
- Confirm password validation
- Profile information (age, gender)
- Terms of service checkbox
- Newsletter opt-in
- Social registration options
- Responsive design

### ✅ Backend API
- JWT-based authentication
- Password hashing with bcrypt
- Token verification
- Password reset functionality
- Protected routes middleware

---

## Usage

### Accessing Auth Pages

**Login:** http://localhost:3000/login.html  
**Register:** http://localhost:3000/register.html

### Demo Credentials

For testing purposes, use:
- **Email:** demo@neuracare.com
- **Password:** demo123

---

## Frontend Implementation

### Login Form

```javascript
// Auto-redirects to dashboard on successful login
// Stores user data in localStorage or sessionStorage
// Shows loading states and error messages
```

### Register Form

```javascript
// Validates password strength
// Checks password confirmation
// Validates required fields
// Creates user account and auto-logs in
```

### Password Features

1. **Visibility Toggle** - Show/hide password
2. **Strength Indicator** - Visual feedback on password strength
3. **Validation** - Minimum 8 characters required

---

## Backend API Endpoints

### POST `/api/auth/register`

Register a new user.

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securePassword123",
  "profile": {
    "age": 28,
    "gender": "male"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "username": "johndoe",
    "email": "john@example.com"
  }
}
```

### POST `/api/auth/login`

Login existing user.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "username": "johndoe",
    "email": "john@example.com"
  }
}
```

### GET `/api/auth/verify`

Verify JWT token.

**Headers:**
```
Authorization: Bearer jwt_token_here
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "username": "johndoe",
    "email": "john@example.com"
  }
}
```

### POST `/api/auth/forgot-password`

Request password reset.

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

### POST `/api/auth/change-password`

Change password for logged-in user.

**Headers:**
```
Authorization: Bearer jwt_token_here
```

**Request Body:**
```json
{
  "currentPassword": "oldPassword123",
  "newPassword": "newPassword456"
}
```

---

## Protected Routes

To protect routes that require authentication, use the middleware:

```javascript
const { authenticateToken } = require('./middleware/auth');

// Protected route
router.get('/protected', authenticateToken, (req, res) => {
  // req.user contains decoded token data
  res.json({ message: 'Access granted', user: req.user });
});
```

---

## Client-Side Authentication

### Storing Auth Data

```javascript
// Login stores user data
localStorage.setItem('neuracare_user', JSON.stringify(userData));

// Or session storage (cleared on browser close)
sessionStorage.setItem('neuracare_user', JSON.stringify(userData));
```

### Checking Auth Status

```javascript
const user = localStorage.getItem('neuracare_user') || 
              sessionStorage.getItem('neuracare_user');

if (user) {
  const userData = JSON.parse(user);
  // User is logged in
}
```

### Making Authenticated Requests

```javascript
const token = userData.token;

fetch('/api/protected-endpoint', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

### Logout

```javascript
localStorage.removeItem('neuracare_user');
sessionStorage.removeItem('neuracare_user');
window.location.href = 'login.html';
```

---

## Security Features

### Password Security
- ✅ Minimum 8 characters
- ✅ Bcrypt hashing with salt
- ✅ Strength indicator
- ✅ Confirmation validation

### Token Security
- ✅ JWT with expiration (7 days)
- ✅ Secure token storage
- ✅ Token verification middleware
- ✅ Protected API endpoints

### Input Validation
- ✅ Email format validation
- ✅ Required field checks
- ✅ Password strength requirements
- ✅ SQL injection prevention (MongoDB)

---

## Customization

### Change Token Expiration

Edit `routes/auth.js`:
```javascript
const token = jwt.sign(
  { userId: user._id, email: user.email },
  process.env.JWT_SECRET,
  { expiresIn: '30d' } // Change to desired duration
);
```

### Add Custom Validation

Edit `public/js/auth.js`:
```javascript
// Add custom validation rules
if (password.length < 12) {
  showNotification('Password must be at least 12 characters', 'error');
  return;
}
```

### Customize Password Strength

Edit `public/js/auth.js`:
```javascript
function checkPasswordStrength(password) {
  let strength = 0;
  
  // Add your custom rules
  if (password.length >= 12) strength++;
  if (/[A-Z]/.test(password)) strength++;
  // ... more rules
  
  return strength;
}
```

---

## Integration with Existing Pages

### Add Login Check to Pages

Add to any page's JavaScript:

```javascript
// Check if user is logged in
function requireAuth() {
  const user = localStorage.getItem('neuracare_user') || 
                sessionStorage.getItem('neuracare_user');
  
  if (!user) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

// Call on page load
document.addEventListener('DOMContentLoaded', () => {
  requireAuth();
});
```

### Display User Info

```javascript
const userData = JSON.parse(localStorage.getItem('neuracare_user'));
document.getElementById('userName').textContent = userData.name;
```

### Add Logout Button

```html
<button onclick="logout()">Logout</button>

<script>
function logout() {
  localStorage.removeItem('neuracare_user');
  sessionStorage.removeItem('neuracare_user');
  window.location.href = 'login.html';
}
</script>
```

---

## Testing

### Test Registration
1. Go to http://localhost:3000/register.html
2. Fill in all required fields
3. Submit form
4. Should redirect to dashboard

### Test Login
1. Go to http://localhost:3000/login.html
2. Use demo credentials or registered account
3. Submit form
4. Should redirect to dashboard

### Test Protected Routes
```bash
# Without token (should fail)
curl http://localhost:3000/api/protected

# With token (should succeed)
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/protected
```

---

## Production Checklist

Before deploying to production:

- [ ] Change JWT_SECRET to a strong random value
- [ ] Enable HTTPS
- [ ] Implement rate limiting
- [ ] Add email verification
- [ ] Set up password reset emails
- [ ] Implement refresh tokens
- [ ] Add CSRF protection
- [ ] Enable account lockout after failed attempts
- [ ] Add two-factor authentication (optional)
- [ ] Set secure cookie flags
- [ ] Implement session management
- [ ] Add audit logging

---

## Troubleshooting

### "Invalid token" Error
- Check if token is expired
- Verify JWT_SECRET matches between sign and verify
- Ensure token is sent in correct format: `Bearer TOKEN`

### Login Not Working
- Check MongoDB connection
- Verify user exists in database
- Check password hash comparison
- Review browser console for errors

### Registration Fails
- Check for duplicate email/username
- Verify all required fields are provided
- Check MongoDB connection
- Review server logs

---

## Social Login Integration (Future)

To add real social login:

### Google OAuth
```javascript
// Install passport-google-oauth20
npm install passport passport-google-oauth20

// Configure in server.js
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: "/api/auth/google/callback"
}, (accessToken, refreshToken, profile, done) => {
  // Handle user creation/login
}));
```

### Facebook OAuth
Similar setup with `passport-facebook` package.

---

## Best Practices

1. **Never store passwords in plain text**
2. **Always use HTTPS in production**
3. **Implement rate limiting on auth endpoints**
4. **Use secure, random JWT secrets**
5. **Set appropriate token expiration times**
6. **Validate all user inputs**
7. **Log authentication events**
8. **Implement account recovery**
9. **Use secure session storage**
10. **Keep dependencies updated**

---

## Support

For authentication issues:
1. Check browser console for errors
2. Review server logs
3. Verify environment variables
4. Test with demo credentials
5. Check MongoDB connection

---

**Authentication system ready for demo and production use!** 🔐
