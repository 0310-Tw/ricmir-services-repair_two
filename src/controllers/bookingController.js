const pool = require('../config/db');

const getStatusIdByName = async (statusName) => {
  const [rows] = await pool.execute(
    'SELECT id FROM booking_status WHERE status_name = ?',
    [statusName]
  );
  return rows.length ? rows[0].id : null;
};

exports.getAllBookings = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(`
      SELECT
        b.id,
        b.user_id,
        u.full_name AS user_name,
        b.service_id,
        s.name AS service_name,
        b.booking_date,
        b.booking_time,
        b.notes,
        bs.status_name,
        b.created_at,
        b.updated_at
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN services s ON b.service_id = s.id
      JOIN booking_status bs ON b.status_id = bs.id
      ORDER BY b.id DESC
    `);

    res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (error) {
    next(error);
  }
};

exports.getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.execute(`
      SELECT
        b.id,
        b.user_id,
        u.full_name AS user_name,
        b.service_id,
        s.name AS service_name,
        b.booking_date,
        b.booking_time,
        b.notes,
        bs.status_name,
        b.created_at,
        b.updated_at
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN services s ON b.service_id = s.id
      JOIN booking_status bs ON b.status_id = bs.id
      WHERE b.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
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

exports.createBooking = async (req, res, next) => {
  try {
    const { service_id, booking_date, booking_time, notes } = req.body;

    if (!service_id || !booking_date || !booking_time) {
      return res.status(400).json({
        success: false,
        message: 'service_id, booking_date, and booking_time are required.',
      });
    }

    const [serviceRows] = await pool.execute(
      'SELECT * FROM services WHERE id = ?',
      [service_id]
    );

    if (serviceRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Selected service does not exist.',
      });
    }

    if (!serviceRows[0].is_available) {
      return res.status(400).json({
        success: false,
        message: 'Selected service is currently unavailable.',
      });
    }

    const scheduledStatusId = await getStatusIdByName('Scheduled');

    const [result] = await pool.execute(
      `INSERT INTO bookings (user_id, service_id, status_id, booking_date, booking_time, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [1, service_id, scheduledStatusId, booking_date, booking_time, notes || null]
    );

    res.status(201).json({
      success: true,
      message: 'Booking created successfully.',
      bookingId: result.insertId,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status_id } = req.body;

    if (!status_id) {
      return res.status(400).json({
        success: false,
        message: 'status_id is required.',
      });
    }

    await pool.execute(
      'UPDATE bookings SET status_id = ? WHERE id = ?',
      [status_id, id]
    );

    res.status(200).json({
      success: true,
      message: 'Booking status updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    const cancelledStatusId = await getStatusIdByName('Cancelled');

    await pool.execute(
      'UPDATE bookings SET status_id = ? WHERE id = ?',
      [cancelledStatusId, id]
    );

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully.',
    });
  } catch (error) {
    next(error);
  }
};