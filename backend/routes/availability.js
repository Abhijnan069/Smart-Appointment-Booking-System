const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// Get availability for a doctor
router.get('/:doctor_id', async (req, res) => {
    try {
        const [slots] = await db.query(
            'SELECT * FROM availability WHERE doctor_id = ? AND start_time >= NOW() ORDER BY start_time ASC',
            [req.params.doctor_id]
        );
        res.status(200).json(slots);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Add availability slot (Doctor only)
router.post('/', auth, async (req, res) => {
    if (req.user.role !== 'doctor') return res.status(403).json({ message: 'Only doctors can add availability' });

    const { start_time, end_time, duration } = req.body;
    try {
        // Get doctor_id from user_id
        const [doctors] = await db.query('SELECT id FROM doctors WHERE user_id = ?', [req.user.id]);
        if (doctors.length === 0) return res.status(404).json({ message: 'Doctor profile not found' });

        const doctor_id = doctors[0].id;

        await db.query(
            'INSERT INTO availability (doctor_id, start_time, end_time, duration) VALUES (?, ?, ?, ?)',
            [doctor_id, start_time, end_time, duration]
        );

        res.status(201).json({ message: 'Slot added' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete availability slot (Doctor only)
router.delete('/:id', auth, async (req, res) => {
    try {
        const [doctors] = await db.query('SELECT id FROM doctors WHERE user_id = ?', [req.user.id]);
        if (doctors.length === 0) return res.status(404).json({ message: 'Doctor profile not found' });

        const doctor_id = doctors[0].id;

        const [result] = await db.query('DELETE FROM availability WHERE id = ? AND doctor_id = ?', [req.params.id, doctor_id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Slot not found or unauthorized' });

        res.status(200).json({ message: 'Slot deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
