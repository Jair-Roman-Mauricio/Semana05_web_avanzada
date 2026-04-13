require('dotenv').config();
const path = require('path');
const express = require('express');
const categoriasRoutes = require('./routes/categoryRoutes');
const productosRoutes = require('./routes/productRoutes');

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// Auth simple (credenciales hardcoded para demo)
app.post('/api/auth/login', (req, res) => {
  const { usuario, password } = req.body;
  if (usuario === 'admin' && password === 'admin123') {
    return res.json({ ok: true, token: 'demo-token', nombre: 'Administrador' });
  }
  res.status(401).json({ error: 'Credenciales incorrectas' });
});

app.use('/api/categorias', categoriasRoutes);
app.use('/api/productos', productosRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

module.exports = app;
