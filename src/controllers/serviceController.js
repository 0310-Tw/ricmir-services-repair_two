const pool = require('../config/db');

const validateService = (body) => {
  const { name, description, price, estimated_duration_minutes, is_available } = body;

  if (!name || !description) {
    return 'Name and description are required.';
  }

  if (price === undefined || isNaN(Number(price)) || Number(price) < 0) {
    return 'Price must be a valid non-negative number.';
  }

  if (
    estimated_duration_minutes === undefined ||
    isNaN(Number(estimated_duration_minutes)) ||
    Number(estimated_duration_minutes) <= 0
  ) {
    return 'Estimated duration must be a valid positive number.';
  }

  if (is_available !== undefined && typeof is_available !== 'boolean') {
    return 'is_available must be true or false.';
  }

  return null;
};

exports.getAllServices = async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM services ORDER BY id DESC');

    res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (error) {
    next(error);
  }
};

exports.getServiceById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.execute('SELECT * FROM services WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: rows[0],
    });
  } catch (error) {
    next(error);
  }
};

exports.createService = async (req, res, next) => {
  try {
    const validationError = validateService(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const {
      name,
      description,
      price,
      estimated_duration_minutes,
      is_available = true,
    } = req.body;

    const [result] = await pool.execute(
      `INSERT INTO services (name, description, price, estimated_duration_minutes, is_available)
       VALUES (?, ?, ?, ?, ?)`,
      [name, description, price, estimated_duration_minutes, is_available]
    );

    const [rows] = await pool.execute('SELECT * FROM services WHERE id = ?', [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Service created successfully.',
      data: rows[0],
    });
  } catch (error) {
    next(error);
  }
};

exports.updateService = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.execute('SELECT * FROM services WHERE id = ?', [id]);

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.',
      });
    }

    const validationError = validateService(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const {
      name,
      description,
      price,
      estimated_duration_minutes,
      is_available,
    } = req.body;

    await pool.execute(
      `UPDATE services
       SET name = ?, description = ?, price = ?, estimated_duration_minutes = ?, is_available = ?
       WHERE id = ?`,
      [name, description, price, estimated_duration_minutes, is_available, id]
    );

    const [rows] = await pool.execute('SELECT * FROM services WHERE id = ?', [id]);

    res.status(200).json({
      success: true,
      message: 'Service updated successfully.',
      data: rows[0],
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteService = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.execute('SELECT * FROM services WHERE id = ?', [id]);

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.',
      });
    }

    await pool.execute('DELETE FROM services WHERE id = ?', [id]);

    res.status(200).json({
      success: true,
      message: 'Service deleted successfully.',
    });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        success: false,
        message: 'Cannot delete service because it is linked to bookings.',
      });
    }

    next(error);
  }
};