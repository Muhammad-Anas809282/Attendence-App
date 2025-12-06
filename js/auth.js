document.addEventListener('DOMContentLoaded', () => {
    console.log('auth.js loaded and DOMContentLoaded fired.'); // Debug log

    // Redirect to dashboard if already logged in
    if (localStorage.getItem('isLoggedIn') === 'true' && window.location.pathname.includes('index.html')) {
        window.location.href = 'dashboard.html';
    }

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const rememberMe = document.getElementById('remember-me').checked;
            const errorMessage = document.getElementById('error-message');

            // Hardcoded credentials
            if (username === 'admin' && password === '1234') {
                if (rememberMe) {
                    localStorage.setItem('isLoggedIn', 'true');
                } else {
                    sessionStorage.setItem('isLoggedIn', 'true');
                }
                window.location.href = 'dashboard.html';
            } else {
                errorMessage.textContent = 'Invalid username or password.';
                errorMessage.classList.remove('d-none');
            }
        });
    }

    // Logout logic for dashboard
    if (window.location.pathname.includes('dashboard.html')) {
        console.log('Currently on dashboard.html, checking login status...'); // Debug log
        // Check if logged in, otherwise redirect to login
        if (localStorage.getItem('isLoggedIn') !== 'true' && sessionStorage.getItem('isLoggedIn') !== 'true') {
            console.log('Not logged in, redirecting to index.html'); // Debug log
            window.location.href = 'index.html';
            return; // Stop execution if not logged in
        }

        const logoutButton = document.getElementById('logout');
        if (logoutButton) {
            console.log('Logout button found!'); // Debug log
            logoutButton.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Logout button clicked!'); // Debug log
                localStorage.removeItem('isLoggedIn');
                sessionStorage.removeItem('isLoggedIn');
                window.location.href = 'index.html';
            });
        } else {
            console.log('Logout button NOT found!'); // Debug log
        }
    }
});