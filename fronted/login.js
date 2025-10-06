const API_URL = "http://localhost:4001"; 

// --- Secciones Login/Register ---
const loginSection = document.getElementById('loginSection');
const registerSection = document.getElementById('registerSection');

document.getElementById('showRegister').addEventListener('click', () => {
    loginSection.style.display = 'none';
    registerSection.style.display = 'block';
});

document.getElementById('showLogin').addEventListener('click', () => {
    registerSection.style.display = 'none';
    loginSection.style.display = 'block';
});

// --- LOGIN ---
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value.trim();

    if (!username || !password) {
        Swal.fire({
            icon: 'warning',
            title: '¡Atención!',
            text: 'Ingresa tu usuario y contraseña.',
            confirmButtonText: 'Aceptar'
        });
        return;
    }

    try {
        const res = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await res.json();

        if (res.ok && data.token) {
            // Guardar token y username en localStorage
            localStorage.setItem('token', data.token);
            localStorage.setItem('username', username); // <-- clave para dashboard

            Swal.fire({
                icon: 'success',
                title: '¡Éxito!',
                text: `Bienvenido ${username}`,
                confirmButtonText: 'Continuar'
            }).then((result) => {
                if (result.isConfirmed) {
                    window.location.href = "index.html";
                }
            });
        } else {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: `${data.message || "Credenciales incorrectas"}`,
                confirmButtonText: 'Aceptar'
            });
        }
    } catch (error) {
        Swal.fire({
            icon: 'error',
            title: 'Error de conexión',
            text: "Error al conectar con el servidor.",
            confirmButtonText: 'Aceptar'
        });
        console.error(error);
    }
});

// --- REGISTRO ---
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('regUsername').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value.trim();

    if (!username || !email || !password) {
        Swal.fire({
            icon: 'warning',
            title: '¡Atención!',
            text: 'Completa todos los campos.',
            confirmButtonText: 'Aceptar'
        });
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        Swal.fire({
            icon: 'warning',
            title: '¡Atención!',
            text: 'Ingresa un correo válido.',
            confirmButtonText: 'Aceptar'
        });
        return;
    }

    try {
        const res = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });

        const data = await res.json();

        if (!res.ok) {
            let errorMessage = data.message || "Error en el registro.";
            if (errorMessage.includes("registrado")) {
                errorMessage = "Usuario o email ya registrado. Por favor, inicia sesión.";
                Swal.fire({
                    icon: 'error',
                    title: 'Registro fallido',
                    text: errorMessage,
                    confirmButtonText: 'Ir a login'
                }).then(() => {
                    registerSection.style.display = 'none';
                    loginSection.style.display = 'block';
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error de registro',
                    text: `${errorMessage}`,
                    confirmButtonText: 'Aceptar'
                });
            }
            return;
        }

        Swal.fire({
            icon: 'success',
            title: '¡Registro exitoso!',
            text: "Tu cuenta ha sido creada. Ahora puedes iniciar sesión.",
            confirmButtonText: 'Ir a login'
        }).then(() => {
            registerSection.style.display = 'none';
            loginSection.style.display = 'block';
        });

    } catch (error) {
        Swal.fire({
            icon: 'error',
            title: 'Error de conexión',
            text: "Hubo un problema al conectar con el servidor.",
            confirmButtonText: 'Aceptar'
        });
        console.error(error);
    }
});
