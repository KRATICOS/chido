const Inventario = require('../models/inventario');
const Estados = ['Disponible', 'Ocupado', 'En Mantenimiento'];

// URL base para imágenes desde Render
const BASE_UPLOAD_URL = 'https://mdbackend-ys7z.onrender.com/uploads/';

/**
 * Registrar equipo con imágenes
 */
exports.registrarEquipoConImagenes = async (req, res) => {
  try {
    const { name, model, description, categoria, nseries, estado } = req.body;
    const files = req.files || [];

    // Validación de duplicados
    const equipoExistente = await Inventario.findOne({ nseries });
    if (equipoExistente) {
      return res.status(400).json({ message: 'El equipo ya está registrado' });
    }

    const imagenes = files.map(file => ({
      url: `${BASE_UPLOAD_URL}${file.filename}`
    }));

    const nuevoEquipo = new Inventario({
      name,
      model,
      description,
      categoria,
      nseries,
      estado: estado || 'Disponible',
      imagenes
    });

    await nuevoEquipo.save();

    res.status(201).json({
      message: 'Equipo registrado exitosamente con imágenes',
      equipo: nuevoEquipo
    });

  } catch (error) {
    console.error('Error al registrar el equipo:', error);
    res.status(500).json({ message: 'Error al registrar el equipo', error });
  }
};

/**
 * Obtener equipo por número de serie
 */
exports.obtenerPorNumeroSerie = async (req, res) => {
  try {
    const { nseries } = req.params;
    const equipo = await Inventario.findOne({ nseries });

    if (!equipo) {
      return res.status(404).json({ message: 'Equipo no encontrado por número de serie' });
    }

    res.status(200).json(equipo);
  } catch (error) {
    res.status(500).json({ message: 'Error al buscar por número de serie', error });
  }
};

/**
 * Obtener todos los equipos
 */
exports.obtenerEquipos = async (req, res) => {
  try {
    const equipos = await Inventario.find();
    res.status(200).json(equipos);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener los equipos', error });
  }
};

/**
 * Obtener equipo por ID
 */
exports.obtenerEquipoPorId = async (req, res) => {
  try {
    const equipo = await Inventario.findById(req.params.id);
    if (!equipo) {
      return res.status(404).json({ message: 'Equipo no encontrado' });
    }
    res.json(equipo);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener el equipo' });
  }
};

/**
 * Actualizar equipo con imágenes
 */
exports.actualizarEquipoConImagenes = async (req, res) => {
  try {
    const equipoId = req.params.id;
    const { name, model, description, categoria, nseries, estado, imagenesAEliminar } = req.body;
    const files = req.files || [];

    const equipo = await Inventario.findById(equipoId);
    if (!equipo) {
      return res.status(404).json({ message: 'Equipo no encontrado' });
    }

    // Validar número de serie duplicado
    if (nseries && nseries !== equipo.nseries) {
      const existeSerie = await Inventario.findOne({ nseries });
      if (existeSerie) {
        return res.status(400).json({ message: 'Número de serie ya registrado en otro equipo' });
      }
    }

    // Actualizar campos
    equipo.name = name ?? equipo.name;
    equipo.model = model ?? equipo.model;
    equipo.description = description ?? equipo.description;
    equipo.categoria = categoria ?? equipo.categoria;
    equipo.nseries = nseries ?? equipo.nseries;
    equipo.estado = estado ?? equipo.estado;

    // Agregar nuevas imágenes
    if (files.length > 0) {
      const nuevasImagenes = files.map(file => ({
        url: `${BASE_UPLOAD_URL}${file.filename}`
      }));
      equipo.imagenes = equipo.imagenes.concat(nuevasImagenes);
    }

    // Eliminar imágenes seleccionadas
    if (imagenesAEliminar && Array.isArray(imagenesAEliminar)) {
      equipo.imagenes = equipo.imagenes.filter(img => !imagenesAEliminar.includes(img._id.toString()));
    }

    await equipo.save();

    res.status(200).json({
      message: 'Equipo actualizado correctamente',
      equipo
    });

  } catch (error) {
    console.error('Error al actualizar el equipo:', error);
    res.status(500).json({ message: 'Error al actualizar el equipo', error });
  }
};

/**
 * Eliminar equipo
 */
exports.eliminarEquipo = async (req, res) => {
  try {
    const { id } = req.params;
    const eliminado = await Inventario.findByIdAndDelete(id);
    if (!eliminado) return res.status(404).json({ message: 'Equipo no encontrado' });
    res.status(200).json({ message: 'Equipo eliminado exitosamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar el equipo', error });
  }
};

/**
 * Actualizar estado con QR
 */
exports.actualizarEstadoPorQR = async (req, res) => {
  try {
    const { codigoQR } = req.params;

    const equipo = await Inventario.findOne({ codigoQR });
    if (!equipo) return res.status(404).json({ message: 'Equipo no encontrado por QR' });

    const nuevoEstado = equipo.estado === 'Disponible' ? 'Ocupado' : 'Disponible';

    equipo.estado = nuevoEstado;
    await equipo.save();

    res.status(200).json({ message: `Estado cambiado a ${nuevoEstado}`, equipo });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar estado por QR', error });
  }
};

/**
 * Obtener por categoría
 */
exports.obtenerPorCategoria = async (req, res) => {
  try {
    const { categoria } = req.params;
    const equipos = await Inventario.find({ categoria });

    res.status(200).json(equipos);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener equipos por categoría', error });
  }
};

/**
 * Obtener por estado
 */
exports.obtenerPorEstado = async (req, res) => {
  try {
    const { estado } = req.params;

    if (!Estados.includes(estado)) {
      return res.status(400).json({ message: 'Estado inválido' });
    }

    const equipos = await Inventario.find({ estado });
    res.status(200).json(equipos);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener equipos por estado', error });
  }
};
