const express = require('express');
const mysql = require('mysql2'); // Solo se declara una vez aquí arriba
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// CONFIGURACIÓN DE CONEXIÓN A CLEVER CLOUD
const db = mysql.createConnection({
    host: 'b0yueskkopymaaqmyp49-mysql.services.clever-cloud.com',
    user: 'umkrowd8bgvifqjw',
    password: '3DwS2xe9bsmwwtgPhCJz',
    database: 'b0yueskkopymaaqmyp49',
    port: 3306
});

db.connect(err => {
    if (err) {
        console.error('❌ Error de conexión:', err.message);
        return;
    }
    console.log('✅ Conectado a Clever Cloud: Exotic Vault DB');
});

// --- ENDPOINTS ---

// 1. Login
app.post('/login', (req, res) => {
    const { correo, password } = req.body;
    const query = 'SELECT * FROM usuarios WHERE correo = ? AND password = ?';
    db.query(query, [correo, password], (err, result) => {
        if (err) return res.status(500).send(err);
        if (result && result.length > 0) {
            res.send({ auth: true, user: result[0] });
        } else {
            res.send({ auth: false, message: "Credenciales incorrectas" });
        }
    });
});

// 2. Obtener Inventario
app.get('/autos', (req, res) => {
    db.query('SELECT * FROM autos WHERE stock > 0', (err, result) => {
        if (err) return res.status(500).send(err);
        res.send(result);
    });
});

// 3. Agregar Auto (Solo Admin)
app.post('/admin/nuevo-auto', (req, res) => {
    const { marca, modelo, precio, stock, imagen_url } = req.body;
    const query = 'INSERT INTO autos (marca, modelo, precio, stock, imagen_url) VALUES (?, ?, ?, ?, ?)';
    db.query(query, [marca, modelo, precio, stock, imagen_url], (err, result) => {
        if (err) return res.status(500).send(err);
        res.send({ message: "Auto agregado exitosamente" });
    });
});

// Encendemos el servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});