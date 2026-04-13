const pool = require('../config/db');

const validarProducto = ({ nombre, precio, stock }) => {
  const errores = [];

  if (!nombre || nombre.trim() === '') {
    errores.push('El nombre del producto es obligatorio');
  }
  if (precio === undefined || precio === null || isNaN(Number(precio)) || Number(precio) <= 0) {
    errores.push('El precio debe ser un número mayor a 0');
  }
  if (stock === undefined || stock === null || isNaN(Number(stock)) || Number(stock) < 0) {
    errores.push('El stock debe ser un número mayor o igual a 0');
  }

  return errores;
};

const verificarCategoria = async (categoria_id) => {
  const result = await pool.query(
    'SELECT id FROM categorias WHERE id = $1',
    [categoria_id]
  );
  return result.rows.length > 0;
};

const listarProductos = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM sp_listar_productos()');
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al listar productos' });
  }
};

const obtenerProducto = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'SELECT * FROM sp_obtener_producto($1)',
      [parseInt(id)]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: `Producto con id ${id} no encontrado` });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener producto' });
  }
};

const crearProducto = async (req, res) => {
  const { nombre, precio, stock, categoria_id } = req.body;

  const errores = validarProducto({ nombre, precio, stock });
  if (errores.length > 0) {
    return res.status(400).json({ errores });
  }

  if (categoria_id) {
    const existe = await verificarCategoria(categoria_id);
    if (!existe) {
      return res.status(404).json({ error: `Categoría con id ${categoria_id} no encontrada` });
    }
  }

  try {
    const result = await pool.query(
      'SELECT * FROM sp_insertar_producto($1, $2, $3, $4)',
      [nombre.trim(), Number(precio), Number(stock), categoria_id || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al crear producto' });
  }
};

const actualizarProducto = async (req, res) => {
  const { id } = req.params;
  const { nombre, precio, stock, categoria_id } = req.body;

  const errores = validarProducto({ nombre, precio, stock });
  if (errores.length > 0) {
    return res.status(400).json({ errores });
  }

  if (categoria_id) {
    const existe = await verificarCategoria(categoria_id);
    if (!existe) {
      return res.status(404).json({ error: `Categoría con id ${categoria_id} no encontrada` });
    }
  }

  try {
    const result = await pool.query(
      'SELECT * FROM sp_actualizar_producto($1, $2, $3, $4, $5)',
      [parseInt(id), nombre.trim(), Number(precio), Number(stock), categoria_id || null]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: `Producto con id ${id} no encontrado` });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al actualizar producto' });
  }
};

const eliminarProducto = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'SELECT * FROM sp_eliminar_producto($1)',
      [parseInt(id)]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: `Producto con id ${id} no encontrado` });
    }

    res.json({ message: 'Producto eliminado correctamente', producto: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al eliminar producto' });
  }
};

module.exports = {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
};
