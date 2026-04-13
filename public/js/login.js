// Redirigir si ya hay sesión
if (localStorage.getItem('inv_token')) {
  window.location.href = 'dashboard.html';
}

const form      = document.getElementById('loginForm');
const btnLogin  = document.getElementById('btnLogin');
const btnText   = btnLogin.querySelector('.btn-text');
const btnLoader = btnLogin.querySelector('.btn-loader');
const errorBox  = document.getElementById('loginError');
const togglePass = document.getElementById('togglePass');
const passInput = document.getElementById('password');

// Mostrar/ocultar contraseña
togglePass.addEventListener('click', () => {
  const isPass = passInput.type === 'password';
  passInput.type = isPass ? 'text' : 'password';
  togglePass.innerHTML = isPass
    ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
        <line x1="1" y1="1" x2="23" y2="23"/>
      </svg>`
    : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>`;
});

// Enviar formulario
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const usuario  = document.getElementById('usuario').value.trim();
  const password = passInput.value;

  if (!usuario || !password) {
    showError('Por favor completa todos los campos.');
    return;
  }

  setLoading(true);
  hideError();

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      showError(data.error || 'Credenciales incorrectas.');
      return;
    }

    localStorage.setItem('inv_token', data.token);
    localStorage.setItem('inv_nombre', data.nombre);
    window.location.href = 'dashboard.html';

  } catch {
    showError('No se pudo conectar con el servidor.');
  } finally {
    setLoading(false);
  }
});

function setLoading(on) {
  btnLogin.disabled = on;
  btnText.hidden    = on;
  btnLoader.hidden  = !on;
}

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.hidden = false;
}

function hideError() {
  errorBox.hidden = true;
}
