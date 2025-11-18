# NeuraCare Authentication Flow

## 🔐 How It Works Now

### When You Start the App

1. **Visit http://localhost:3000**
   - Server now redirects to `login.html` by default
   - You'll see the login page first

2. **Login or Register**
   - **Login:** Use demo credentials (demo@neuracare.com / demo123) or any email/password
   - **Register:** Create a new account with your details
   - Both store user data in browser storage

3. **After Login**
   - Automatically redirects to dashboard (`index.html`)
   - User data is stored in localStorage or sessionStorage
   - All pages check authentication status

4. **Protected Pages**
   - All main pages (dashboard, symptom checker, chatbot, etc.) require login
   - If you try to access them without logging in, you'll be redirected to login page
   - Authentication is checked on every page load

5. **Logout**
   - Click the red "Logout" button in the navigation
   - Clears user data and redirects to login page

---

## 📁 Files Changed

### New Files Created:
1. **`public/js/check-auth.js`** - Authentication checker for all pages
   - Checks if user is logged in
   - Redirects to login if not authenticated
   - Redirects to dashboard if already logged in (on login/register pages)

### Modified Files:
1. **`server.js`** - Root path now serves login page
2. **`public/index.html`** - Added logout button and auth check
3. **`public/symptom-checker.html`** - Added auth check
4. **`public/chatbot.html`** - Added auth check
5. **`public/prescription.html`** - Added auth check
6. **`public/diet.html`** - Added auth check
7. **`public/food-recognition.html`** - Added auth check
8. **`public/challenges.html`** - Added auth check
9. **`public/js/dashboard.js`** - Added logout function

---

## 🎯 Authentication Flow Diagram

```
Start App (http://localhost:3000)
    ↓
Login Page (login.html)
    ↓
User Enters Credentials
    ↓
[Login Successful]
    ↓
Store User Data in Browser
    ↓
Redirect to Dashboard (index.html)
    ↓
User Can Access All Pages
    ↓
[Click Logout]
    ↓
Clear User Data
    ↓
Redirect to Login Page
```

---

## 🔄 Page Protection Logic

Every protected page includes `check-auth.js` which:

```javascript
1. Check if user data exists in localStorage or sessionStorage
2. If NO user data:
   - Redirect to login.html
3. If user data EXISTS:
   - Allow page to load normally
4. On login/register pages:
   - If already logged in, redirect to dashboard
```

---

## 🧪 Testing the Flow

### Test 1: First Visit
1. Run `npm start`
2. Visit http://localhost:3000
3. ✅ Should show login page

### Test 2: Login
1. Enter demo credentials or any email/password
2. Click "Sign In"
3. ✅ Should redirect to dashboard

### Test 3: Direct Access (Logged In)
1. After logging in, visit http://localhost:3000/symptom-checker.html
2. ✅ Should load the page normally

### Test 4: Direct Access (Not Logged In)
1. Clear browser data or open incognito
2. Visit http://localhost:3000/index.html
3. ✅ Should redirect to login page

### Test 5: Logout
1. Click "Logout" button in navigation
2. ✅ Should redirect to login page
3. Try accessing any page
4. ✅ Should redirect to login page

---

## 💾 User Data Storage

### What's Stored:
```javascript
{
  email: "user@example.com",
  name: "username",
  loggedIn: true,
  loginTime: "2024-10-19T10:30:00.000Z"
}
```

### Where It's Stored:
- **localStorage** - If "Remember Me" is checked (persists after browser close)
- **sessionStorage** - If "Remember Me" is NOT checked (cleared on browser close)

---

## 🛠️ Customization

### Change Session Duration
Edit `public/js/auth.js`:
```javascript
// Use sessionStorage instead of localStorage for shorter sessions
sessionStorage.setItem('neuracare_user', JSON.stringify(userData));
```

### Add More Public Pages
Edit `public/js/check-auth.js`:
```javascript
const publicPages = ['login.html', 'register.html', 'about.html', 'contact.html'];
```

### Disable Authentication (For Demo)
Comment out the script in HTML files:
```html
<!-- <script src="js/check-auth.js"></script> -->
```

---

## 🔧 Troubleshooting

### Issue: Stuck in Login Loop
**Solution:** Clear browser storage
```javascript
// In browser console:
localStorage.clear();
sessionStorage.clear();
location.reload();
```

### Issue: Can't Access Pages After Login
**Solution:** Check if user data is stored
```javascript
// In browser console:
console.log(localStorage.getItem('neuracare_user'));
console.log(sessionStorage.getItem('neuracare_user'));
```

### Issue: Want to Skip Login for Testing
**Solution:** Manually set user data
```javascript
// In browser console:
localStorage.setItem('neuracare_user', JSON.stringify({
  email: 'test@test.com',
  name: 'Test User',
  loggedIn: true
}));
location.reload();
```

---

## ✅ Summary

**Before Changes:**
- App loaded dashboard directly
- No authentication required
- Anyone could access all pages

**After Changes:**
- App loads login page first
- Must login to access any page
- Protected pages check authentication
- Logout button available
- Session management with browser storage

**Result:** Complete authentication flow that works seamlessly! 🎉
