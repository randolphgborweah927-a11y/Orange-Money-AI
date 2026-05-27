import { login as apiLogin, register as apiRegister } from './api.js';
import { showToast } from './app.js';

// If user already has a token, redirect away from auth pages
if (localStorage.getItem('om_token') && (window.location.pathname.endsWith('login.html') || window.location.pathname.endsWith('register.html'))) {
  window.location.href = 'dashboard.html';
}

function handleLogin() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();

    if (!email || !password) {
      showToast('Please enter both email and password.');
      return;
    }

    try {
      const res = await apiLogin(email, password);
      if (res && res.token) {
        localStorage.setItem('om_token', res.token);
        showToast('Login successful, redirecting...');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 800);
      } else {
        showToast('Unexpected response from server');
      }
    } catch (err) {
      showToast(err.message || 'Login failed');
    }
  });
}

function handleRegister() {
  const form = document.getElementById('registerForm');
  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value.trim();
    const phone = document.getElementById('registerPhone') ? document.getElementById('registerPhone').value.trim() : '';
    const role = document.getElementById('registerRole') ? document.getElementById('registerRole').value.trim() : 'user';

    if (!name || !email || !password) {
      showToast('Please complete all required fields.');
      return;
    }

    try {
      const res = await apiRegister({ name, email, password, phone, role });
      if (res && res.token) {
        localStorage.setItem('om_token', res.token);
        showToast('Account created. Redirecting to dashboard...');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 900);
      } else {
        showToast('Registered – please log in.');
        setTimeout(() => { window.location.href = 'login.html'; }, 900);
      }
    } catch (err) {
      showToast(err.message || 'Registration failed');
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { handleLogin(); handleRegister(); });
} else { handleLogin(); handleRegister(); }
