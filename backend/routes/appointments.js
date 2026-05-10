const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');
const axios = require('axios');
const NotificationService = require('../services/notificationService');

// Book an appointment
router.post('/book', auth, async (req, res) => {
    const { doctor_id, slot_id } = req.body;
    const patient_id = req.user.id;

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // 1. Check if slot is still available and lock it
        const [slots] = await connection.query(
            'SELECT * FROM availability WHERE id = ? AND doctor_id = ? AND status = "available" FOR UPDATE',
            [slot_id, doctor_id]
        );

        if (slots.length === 0) {
            await connection.rollback();
            return res.status(400).json({ message: 'Slot is no longer available' });
        }

        // 2. Create appointment
        await connection.query(
            'INSERT INTO appointments (patient_id, doctor_id, slot_id) VALUES (?, ?, ?)',
            [patient_id, doctor_id, slot_id]
        );

        // 3. Update slot status
        await connection.query(
            'UPDATE availability SET status = "booked" WHERE id = ?',
            [slot_id]
        );

        await connection.commit();

        // 4. Trigger Notifications (Async)
        NotificationService.send(patient_id, 'email', `Your appointment with Doctor ${doctor_id} has been confirmed.`);

        res.status(201).json({ message: 'Appointment booked successfully' });
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ message: 'Booking failed due to a server error' });
    } finally {
        connection.release();
    }
});

// Get AI Recommendations for a doctor's slots
router.post('/recommend', async (req, res) => {
    const { slots, patient_id } = req.body;
    try {
        const aiResponse = await axios.post('http://localhost:8000/recommend', {
            slots,
            patient_id
        });
        res.status(200).json(aiResponse.data);
    } catch (error) {
        console.error('AI Service Error:', error.message);
        // Fallback: No recommendations if AI is down
        res.status(200).json({ recommended_ids: [], message: 'AI recommendations currently unavailable' });
    }
});

// Get Appointment History
router.get('/history', auth, async (req, res) => {
    try {
        let sql = '';
        if (req.user.role === 'patient') {
            sql = `
                SELECT a.*, d.name as doctor_name, d.specialty, av.start_time, av.duration 
                FROM appointments a
                JOIN doctors d ON a.doctor_id = d.id
                JOIN availability av ON a.slot_id = av.id
                WHERE a.patient_id = ?
                ORDER BY av.start_time DESC
            `;
        } else {
            sql = `
                SELECT a.*, u.email as patient_email, av.start_time, av.duration 
                FROM appointments a
                JOIN users u ON a.patient_id = u.id
                JOIN doctors d ON a.doctor_id = d.id
                JOIN availability av ON a.slot_id = av.id
                WHERE d.user_id = ?
                ORDER BY av.start_time DESC
            `;
        }

        const [history] = await db.query(sql, [req.user.id]);
        res.status(200).json(history);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Cancel Appointment
router.delete('/cancel/:id', auth, async (req, res) => {
    try {
        // 1. Get appointment and slot info
        const [rows] = await db.query(
            'SELECT a.*, av.start_time FROM appointments a JOIN availability av ON a.slot_id = av.id WHERE a.id = ?',
            [req.params.id]
        );

        if (rows.length === 0) return res.status(404).json({ message: 'Appointment not found' });

        const appointment = rows[0];

        // 2. Check 24h rule
        const startTime = new Date(appointment.start_time);
        const now = new Date();
        const diffHours = (startTime - now) / (1000 * 60 * 60);

        if (diffHours < 24) {
            return res.status(400).json({ message: 'Appointments can only be cancelled at least 24 hours in advance.' });
        }

        // 3. Perform cancellation in transaction
        const connection = await db.getConnection();
        await connection.beginTransaction();
        try {
            await connection.query('UPDATE appointments SET status = "cancelled" WHERE id = ?', [req.params.id]);
            await connection.query('UPDATE availability SET status = "available" WHERE id = ?', [appointment.slot_id]);
            await connection.commit();

            // 4. Trigger Notification
            NotificationService.send(appointment.patient_id, 'email', `Your appointment on ${appointment.start_time} has been successfully cancelled.`);

            res.status(200).json({ message: 'Appointment cancelled successfully' });
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
