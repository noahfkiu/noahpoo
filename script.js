const API_URL = 'http://localhost:3000';
let currentUser = null;

// Sonidos Aleatorios de Motores
// Función para reproducir sonidos aleatorios de motor
function playEngineSound() {
    const motorSounds = [
        'https://www.fesliyanstudios.com/play-mp3/391', // V12
        'https://www.soundjay.com/transportation/sounds/car-accelerating-1.mp3', // Aceleración
        'https://www.fesliyanstudios.com/play-mp3/387' // Arranque
    ];
    const audio = new Audio(motorSounds[Math.floor(Math.random() * motorSounds.length)]);
    audio.volume = 0.5;
    audio.play().catch(e => console.log("Audio block: interactúa con la página primero"));
}

// Modificamos la carga de inventario para que la imagen se vea perfecta
async function cargarInventario() {
    const container = document.getElementById('lista-autos');
    try {
        const response = await fetch(`${API_URL}/autos`);
        const autos = await response.json();
        container.innerHTML = "";

        autos.forEach(auto => {
            container.innerHTML += `
                <div class="card-auto animate-in" onclick="playEngineSound()"> 
                    <div style="height: 180px; overflow: hidden; border-radius: 10px; margin-bottom: 15px;">
                        <img src="${auto.imagen_url}" 
                             style="width: 100%; h-eight: 100%; object-fit: cover; transition: 0.5s;" 
                             onerror="this.src='https://via.placeholder.com/300x180?text=Exotic+Car'">
                    </div>
                    <h4>${auto.marca} ${auto.modelo}</h4>
                    <p class="gold-text">$${parseFloat(auto.precio).toLocaleString()} USD</p>
                    <button class="btn-primary" onclick="event.stopPropagation(); venderAuto(${JSON.stringify(auto).replace(/"/g, '&quot;')})">
                        COMPRAR AHORA
                    </button>
                </div>
            `;
        });
    } catch (error) {
        console.error("Error cargando stock:", error);
    }
}

// 1. FUNCIÓN DE LOGIN
async function handleLogin() {
    const correo = document.getElementById('login-email').value;
    const password = document.getElementById('login-pass').value;

    if (!correo || !password) {
        return alert("Por favor, completa todos los campos.");
    }

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo, password })
        });

        const data = await response.json();

        if (data.auth) {
            currentUser = data.user;
            
            // Efectos de entrada
            document.getElementById('snd-login').play();
            setTimeout(playEngineSound, 600);

            // Cambiar pantallas
            document.getElementById('login-screen').style.opacity = '0';
            setTimeout(() => {
                document.getElementById('login-screen').classList.add('hidden');
                document.getElementById('app').classList.remove('hidden');
                setupDashboard();
            }, 600);
        } else {
            alert("Credenciales incorrectas");
        }
    } catch (error) {
        console.error("Error en login:", error);
        alert("Error de conexión con el servidor. ¿Encendiste el comando 'node server.js'?");
    }
}
function setupDashboard() {
    // 1. Mostrar nombre y rol en la cabecera
    document.getElementById('user-display').innerText = `Bienvenido, ${currentUser.nombre}`;
    document.getElementById('role-badge').innerText = currentUser.rol.toUpperCase();

    // 2. CONTROL DE PERMISOS:
    const adminPanel = document.getElementById('admin-panel');
    
    if (currentUser.rol === 'admin') {
        // Si es admin, mostramos el panel de gestión
        adminPanel.classList.remove('hidden');
        console.log("Acceso total concedido.");
    } else {
        // Si es usuario/cliente, nos aseguramos de que el panel esté oculto
        adminPanel.classList.add('hidden');
        console.log("Acceso limitado: Solo vista y ventas.");
    }
    
    // 3. Cargar el stock para ambos
    cargarInventario();
}

// 2. CONFIGURAR DASHBOARD SEGÚN ROL
function setupDashboard() {
    document.getElementById('user-display').innerText = `Bienvenido, ${currentUser.nombre}`;
    document.getElementById('role-badge').innerText = currentUser.rol.toUpperCase();

    if (currentUser.rol === 'admin') {
        document.getElementById('admin-panel').classList.remove('hidden');
    }
    
    cargarInventario();
}

// 3. CARGAR INVENTARIO DESDE LA BASE DE DATOS
// --- FUNCIÓN: CARGAR INVENTARIO DESDE LA BASE DE DATOS ---
async function cargarInventario() {
    const container = document.getElementById('lista-autos');
    
    // Efecto visual de "Cargando"
    container.innerHTML = `
        <div class="loading-spinner">
            <i class="fas fa-circle-notch fa-spin"></i> 
            <p>Sincronizando con el Vault...</p>
        </div>`;

    try {
        const response = await fetch(`${API_URL}/autos`);
        const autos = await response.json();

        container.innerHTML = ""; // Limpiar el spinner

        if (autos.length === 0) {
            container.innerHTML = "<p class='empty-msg'>No hay vehículos disponibles en este momento.</p>";
            return;
        }

        autos.forEach(auto => {
            // Creamos la tarjeta con el contenedor de imagen uniforme
            const card = `
                <div class="card-auto animate-in" onclick="playEngineSound()">
                    <div class="card-img-container">
                        <img src="${auto.imagen_url}" 
                             alt="${auto.marca} ${auto.modelo}" 
                             onerror="this.src='https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800'">
                        <div class="stock-badge">${auto.stock} DISPONIBLES</div>
                    </div>

                    <div class="card-info">
                        <h3>${auto.marca} <span class="gold-text">${auto.modelo}</span></h3>
                        <p class="price-tag">$${parseFloat(auto.precio).toLocaleString()} USD</p>
                        
                        <div class="card-actions">
                            <button class="btn-primary" onclick="event.stopPropagation(); venderAuto(${JSON.stringify(auto).replace(/"/g, '&quot;')})">
                                <i class="fas fa-file-invoice-dollar"></i> GENERAR VENTA
                            </button>
                        </div>
                    </div>
                </div>
            `;
            container.innerHTML += card;
        });

    } catch (error) {
        console.error("Error al cargar inventario:", error);
        container.innerHTML = `
            <div class="error-msg">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Error de conexión con el servidor central.</p>
            </div>`;
    }
}

// 4. GENERAR TICKET DE VENTA (PDF)
function venderAuto(auto) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    playEngineSound();

    doc.setFillColor(10, 10, 10);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(212, 175, 55);
    doc.setFontSize(22);
    doc.text("EXOTIC VAULT - RECIBO OFICIAL", 40, 25);

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text(`Vendedor: ${currentUser.nombre}`, 20, 60);
    doc.text(`Fecha: ${new Date().toLocaleString()}`, 20, 70);
    doc.line(20, 75, 190, 75);

    doc.setFontSize(16);
    doc.text(`Vehículo: ${auto.marca} ${auto.modelo}`, 20, 90);
    doc.text(`Precio: $${parseFloat(auto.precio).toLocaleString()} USD`, 20, 105);

    doc.setFontSize(10);
    doc.text("Este documento certifica la adquisición de una pieza de ingeniería exclusiva.", 40, 150);

    doc.save(`Venta_${auto.marca}_${auto.modelo}.pdf`);
    alert(`¡Venta procesada! Ticket generado para ${auto.modelo}`);
}

// 5. AGREGAR AUTO (ADMIN)
async function agregarAutoDB() {
    const nuevoAuto = {
        marca: document.getElementById('new-marca').value,
        modelo: document.getElementById('new-modelo').value,
        precio: document.getElementById('new-precio').value,
        stock: document.getElementById('new-stock').value,
        imagen_url: document.getElementById('new-img').value
    };

    const response = await fetch(`${API_URL}/admin/nuevo-auto`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevoAuto)
    });

    if (response.ok) {
        alert("Vehículo añadido al cofre.");
        cargarInventario();
    }
}

function logout() {
    location.reload();
}