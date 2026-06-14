const express = require('express');     // Importa el framework Express.js
const mysql = require('mysql2');        // Importa el controlador o Driver de MySQL para Node.js
const bcrypt = require('bcryptjs');     // Importa la libreria de seguridad 

const app = express();
app.use(express.json());

// 1. creamos una conexión con la BD DE MySQL 
const db = mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: 'Sneider07.',
    database: 'login'
});

// 2. Si hay un error de conexión la consola nos mostrara el mensaje 
db.connect((err) => {
    if (err) {
        console.error('error conectado a la BD', err);
        return;
    }
    console.log('Conectado con exito a la BD')
});

// 3. Endpoint de Registro
app.post('/api/v1/auth/register', async (req, res) => {
    const {usuario, contraseña} = req.body;

    if(!usuario || !contraseña) {
        return res.status(400).json({status: "error", message: "faltan campos obligatorios"});
    }
    try {
        const salt = await bcrypt.genSalt(10);
        const contraseñaCifrada = await bcrypt.hash(contraseña, salt);

        const sql = 'INSERT INTO login (usuario, contraseña) VALUES (?, ?)';
        db.query(sql, [usuario, contraseñaCifrada],  (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ status : "error", message: "Este ususario ya existe" });
                }
                return res.status(500).json({ status : "error", message: "Error en el servidor"});           
            }
                res.status(201).json({ status : "success", message: "Usuario registrado con éxito"});
        });
    } catch (error) {
        res.status(500).json({ status : "error", message: "Error en el servidor"});   
    }
});

// 3. Endpoint de login
app.post('/api/v1/auth/login', (req, res) => {
    const {usuario, contraseña} = req.body;

    if(!usuario || !contraseña) {
        return res.status(400).json({status: "error", message: "faltan campos obligatorios"});
    }

    const sql = 'SELECT * FROM login WHERE usuario, = ?)';
        db.query(sql, [usuario], async (err, result) => {
            if (err) {
                return res.status(500).json({ status : "error", message: "Error interno del servidor"});
            }

            if (result.length === 0) {
                return res.status(401).json({ status : "error", message: "Error en al autenticación"});
            }
    
            const userFound = results[0];

            const match = await bcrypt.compare(contraseña, userFound.contraseña);

            if (!match) {
                return res.status(401).json({ status : "error", message: "Error en al autenticación"});
            }
                res.status(200).json({ status : "success", message: "Autenticación satisfatoria"});
        });
    });
// 4. Inicializar el servidor
    const PORT = 3000;
    app.listen(PORT, () => {
        console.log('Servidor API REST corriendo en htt://localhost:${PORT]');
    }); 
