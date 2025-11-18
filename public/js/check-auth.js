// Authentication check for protected pages
// Include this script in pages that require login

function checkAuthentication() {
    const user = localStorage.getItem('neuracare_user') || sessionStorage.getItem('neuracare_user');
    
    // List of public pages that don't require authentication
    const publicPages = ['login.html', 'register.html'];
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    // If user is not logged in and trying to access protected page
    if (!user && !publicPages.includes(currentPage)) {
        // Redirect to login page
        window.location.href = 'login.html';
        return false;
    }
    
    // If user is logged in and trying to access login/register page
    if (user && publicPages.includes(currentPage)) {
        // Redirect to dashboard
        window.location.href = 'index.html';
        return false;
    }
    
    return true;
}

// Run check on page load
checkAuthentication();
