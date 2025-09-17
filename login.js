document.addEventListener('DOMContentLoaded', () => {
    // Supabase setup
    const SUPABASE_URL = 'https://xxleqigqivndpiihijrl.supabase.co';
    const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh4bGVxaWdxaXZuZHBpaWhpanJsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU4NDExMzUsImV4cCI6MjA3MTQxNzEzNX0.5p0aMv_HuFVD-tuhJJKrYT28Zu_0VF-1uI9Hx5AY_gg';
    const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    // DOM Elements
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    const loginButton = document.getElementById('login-button');
    const signupButton = document.getElementById('signup-button');
    const resetButton = document.getElementById('reset-button');
    const showSignupLink = document.getElementById('show-signup');
    const showLoginLink = document.getElementById('show-login');
    const forgotPasswordLink = document.getElementById('forgot-password');
    const backToLoginLink = document.getElementById('back-to-login');
    
    // Phone auth elements - Login
    const emailTab = document.getElementById('email-tab');
    const phoneTab = document.getElementById('phone-tab');
    const emailForm = document.getElementById('email-form');
    const phoneForm = document.getElementById('phone-form');
    const sendOtpButton = document.getElementById('send-otp-button');
    const verifyOtpButton = document.getElementById('verify-otp-button');
    const otpSection = document.getElementById('otp-section');
    
    // Phone auth elements - Signup
    const signupEmailTab = document.getElementById('signup-email-tab');
    const signupPhoneTab = document.getElementById('signup-phone-tab');
    const signupEmailForm = document.getElementById('signup-email-form');
    const signupPhoneForm = document.getElementById('signup-phone-form');
    const signupSendOtpButton = document.getElementById('signup-send-otp-button');
    const signupVerifyOtpButton = document.getElementById('signup-verify-otp-button');
    const signupOtpSection = document.getElementById('signup-otp-section');
    
    const authBox = document.querySelector('.auth-box');
    const signupBox = document.querySelector('.signup-box');
    const resetBox = document.querySelector('.reset-box');
    const messageContainer = document.getElementById('message-container');

    // Check for saved theme preference
    if (localStorage.getItem('darkMode') === 'enabled') {
        enableDarkMode();
    }

    // Dark mode toggle
    darkModeToggle.addEventListener('click', () => {
        if (document.body.classList.contains('dark-mode')) {
            disableDarkMode();
        } else {
            enableDarkMode();
        }
    });

    // Tab switching
    emailTab.addEventListener('click', () => {
        emailTab.classList.add('active');
        phoneTab.classList.remove('active');
        emailForm.style.display = 'block';
        phoneForm.style.display = 'none';
    });

    phoneTab.addEventListener('click', () => {
        phoneTab.classList.add('active');
        emailTab.classList.remove('active');
        phoneForm.style.display = 'block';
        emailForm.style.display = 'none';
    });

    // Show/hide forms
    showSignupLink.addEventListener('click', (e) => {
        e.preventDefault();
        authBox.style.display = 'none';
        signupBox.style.display = 'block';
        resetBox.style.display = 'none';
    });

    showLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        authBox.style.display = 'block';
        signupBox.style.display = 'none';
        resetBox.style.display = 'none';
        // Reset to email tab when returning to login
        emailTab.click();
    });

    forgotPasswordLink.addEventListener('click', (e) => {
        e.preventDefault();
        authBox.style.display = 'none';
        signupBox.style.display = 'none';
        resetBox.style.display = 'block';
    });

    backToLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        authBox.style.display = 'block';
        signupBox.style.display = 'none';
        resetBox.style.display = 'none';
        // Reset to email tab when returning to login
        emailTab.click();
    });
    
    // Phone authentication
    sendOtpButton.addEventListener('click', async () => {
        const countryCode = document.getElementById('country-code').value;
        const phoneNumber = document.getElementById('phone').value;
        
        if (!phoneNumber) {
            showMessage('Please enter your phone number', 'error');
            return;
        }
        
        const fullPhoneNumber = `${countryCode}${phoneNumber}`;
        
        try {
            // Send OTP via Supabase
            const { data, error } = await supabase.auth.signInWithOtp({
                phone: fullPhoneNumber
            });
            
            if (error) throw error;
            
            showMessage('OTP sent to your phone number', 'success');
            otpSection.style.display = 'block';
            sendOtpButton.textContent = 'Resend OTP';
            
        } catch (error) {
            showMessage(error.message, 'error');
        }
    });
    
    verifyOtpButton.addEventListener('click', async () => {
        const countryCode = document.getElementById('country-code').value;
        const phoneNumber = document.getElementById('phone').value;
        const otp = document.getElementById('otp').value;
        
        if (!otp) {
            showMessage('Please enter the OTP', 'error');
            return;
        }
        
        const fullPhoneNumber = `${countryCode}${phoneNumber}`;
        
        try {
            // Verify OTP via Supabase
            const { data, error } = await supabase.auth.verifyOtp({
                phone: fullPhoneNumber,
                token: otp,
                type: 'sms'
            });
            
            if (error) throw error;
            
            showMessage('Phone verified successfully! Redirecting...', 'success');
            
            // Store user session
            localStorage.setItem('user', JSON.stringify(data.user));
            
            // Redirect to main page after successful verification
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
            
        } catch (error) {
            showMessage(error.message, 'error');
        }
    });

    // Login functionality
    loginButton.addEventListener('click', async () => {
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        if (!email || !password) {
            showMessage('Please enter both email and password', 'error');
            return;
        }

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (error) throw error;

            showMessage('Login successful! Redirecting...', 'success');
            
            // Store user session
            localStorage.setItem('user', JSON.stringify(data.user));
            
            // Redirect to main page after successful login
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
            
        } catch (error) {
            showMessage(error.message, 'error');
        }
    });

    // Signup tab switching
    signupEmailTab.addEventListener('click', () => {
        signupEmailTab.classList.add('active');
        signupPhoneTab.classList.remove('active');
        signupEmailForm.style.display = 'block';
        signupPhoneForm.style.display = 'none';
    });

    signupPhoneTab.addEventListener('click', () => {
        signupPhoneTab.classList.add('active');
        signupEmailTab.classList.remove('active');
        signupPhoneForm.style.display = 'block';
        signupEmailForm.style.display = 'none';
    });
    
    // Signup with email functionality
    signupButton.addEventListener('click', async () => {
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;

        if (!email || !password || !confirmPassword) {
            showMessage('Please fill in all fields', 'error');
            return;
        }

        if (password !== confirmPassword) {
            showMessage('Passwords do not match', 'error');
            return;
        }

        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password
            });

            if (error) throw error;

            showMessage('Registration successful! Please check your email to confirm your account.', 'success');
            
            // Switch back to login form after successful signup
            setTimeout(() => {
                authBox.style.display = 'block';
                signupBox.style.display = 'none';
            }, 3000);
            
        } catch (error) {
            showMessage(error.message, 'error');
        }
    });
    
    // Signup with phone functionality
    signupSendOtpButton.addEventListener('click', async () => {
        const countryCode = document.getElementById('signup-country-code').value;
        const phoneNumber = document.getElementById('signup-phone').value;
        
        if (!phoneNumber) {
            showMessage('Please enter your phone number', 'error');
            return;
        }
        
        const fullPhoneNumber = `${countryCode}${phoneNumber}`;
        
        try {
            // Send OTP via Supabase
            const { data, error } = await supabase.auth.signInWithOtp({
                phone: fullPhoneNumber
            });
            
            if (error) throw error;
            
            showMessage('OTP sent to your phone number', 'success');
            signupOtpSection.style.display = 'block';
            signupSendOtpButton.textContent = 'Resend OTP';
            
        } catch (error) {
            showMessage(error.message, 'error');
        }
    });
    
    signupVerifyOtpButton.addEventListener('click', async () => {
        const countryCode = document.getElementById('signup-country-code').value;
        const phoneNumber = document.getElementById('signup-phone').value;
        const otp = document.getElementById('signup-otp').value;
        
        if (!otp) {
            showMessage('Please enter the OTP', 'error');
            return;
        }
        
        const fullPhoneNumber = `${countryCode}${phoneNumber}`;
        
        try {
            // Verify OTP via Supabase
            const { data, error } = await supabase.auth.verifyOtp({
                phone: fullPhoneNumber,
                token: otp,
                type: 'sms'
            });
            
            if (error) throw error;
            
            showMessage('Phone verified successfully! Redirecting...', 'success');
            
            // Store user session
            localStorage.setItem('user', JSON.stringify(data.user));
            
            // Redirect to main page after successful verification
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
            
        } catch (error) {
            showMessage(error.message, 'error');
        }
    });

    // Reset password functionality
    resetButton.addEventListener('click', async () => {
        const email = document.getElementById('reset-email').value;

        if (!email) {
            showMessage('Please enter your email', 'error');
            return;
        }

        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: window.location.origin + '/login.html?reset=true',
            });

            if (error) throw error;

            showMessage('Password reset link sent to your email', 'success');
            
            // Switch back to login form after sending reset link
            setTimeout(() => {
                authBox.style.display = 'block';
                resetBox.style.display = 'none';
            }, 3000);
            
        } catch (error) {
            showMessage(error.message, 'error');
        }
    });

    // Check for password reset confirmation
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('reset') === 'true') {
        // Handle password reset confirmation
        // This would typically show a form to set a new password
        showMessage('You can now set a new password', 'info');
    }

    // Helper functions
    function showMessage(message, type) {
        messageContainer.textContent = message;
        messageContainer.className = `message ${type}`;
        messageContainer.style.display = 'block';
        
        // Hide message after 5 seconds
        setTimeout(() => {
            messageContainer.style.display = 'none';
        }, 5000);
    }

    function enableDarkMode() {
        document.body.classList.add('dark-mode');
        darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        localStorage.setItem('darkMode', 'enabled');
    }

    function disableDarkMode() {
        document.body.classList.remove('dark-mode');
        darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        localStorage.setItem('darkMode', 'disabled');
    }
});