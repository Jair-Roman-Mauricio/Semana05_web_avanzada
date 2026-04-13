const pool = require('../config/db');

const listarCategorias = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM sp_listar_categorias()');
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al listar categorías' });
  }
};

const crearCategoria = async (req, res) => {
  const { nombre, descripcion } = req.body;

  if (!nombre || nombre.trim() === '') {
    return res.status(400).json({ error: 'El nombre de la categoría es obligatorio' });
  }

  try {
    const result = await pool.query(
      'SELECT * FROM sp_insertar_categoria($1, $2)',
      [nombre.trim(), descripcion || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al crear categoría' });
  }
};

const actualizarCategoria = async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion } = req.body;

  if (!nombre || nombre.trim() === '') {
    return res.status(400).json({ error: 'El nombre de la categoría es obligatorio' });
  }

  try {
    const result = await pool.query(
      'SELECT * FROM sp_actualizar_categoria($1, $2, $3)',
      [parseInt(id), nombre.trim(), descripcion || null]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: `Categoría con id ${id} no encontrada` });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al actualizar categoría' });
  }
};

const eliminarCategoria = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'SELECT * FROM sp_eliminar_categoria($1)',
      [parseInt(id)]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: `Categoría con id ${id} no encontrada` });
    }

    res.json({ message: 'Categoría eliminada correctamente', categoria: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al eliminar categoría' });
  }
};

module.exports = { listarCategorias, crearCategoria, actualizarCategoria, eliminarCategoria };
