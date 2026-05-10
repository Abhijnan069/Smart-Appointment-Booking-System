const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// Simple In-Memory Cache
const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Search Doctors
router.get('/search', async (req, res) => {
    const { query, specialty, location } = req.query;
    const cacheKey = JSON.stringify({ query, specialty, location });

    if (cache.has(cacheKey) && (Date.now() - cache.get(cacheKey).timestamp < CACHE_DURATION)) {
        return res.status(200).json(cache.get(cacheKey).data);
    }

    try {
        let sql = 'SELECT * FROM doctors WHERE 1=1';
        const params = [];

        if (query) {
            sql += ' AND (name LIKE ? OR bio LIKE ?)';
            params.push(`%${query}%`, `%${query}%`);
        }
        if (specialty) {
            sql += ' AND specialty = ?';
            params.push(specialty);
        }
        if (location) {
            sql += ' AND location LIKE ?';
            params.push(`%${location}%`);
        }

        const [doctors] = await db.query(sql, params);
        
        // Update Cache
        cache.set(cacheKey, { data: doctors, timestamp: Date.now() });
        
        res.status(200).json(doctors);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get Doctor by ID
router.get('/:id', async (req, res) => {
    try {
        const [doctors] = await db.query('SELECT * FROM doctors WHERE id = ?', [req.params.id]);
        if (doctors.length === 0) return res.status(404).json({ message: 'Doctor not found' });
        res.status(200).json(doctors[0]);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create/Update Doctor Profile (Self)
router.post('/profile', auth, async (req, res) => {
    if (req.user.role !== 'doctor') return res.status(403).json({ message: 'Only doctors can have profiles' });

    const { name, specialty, location, bio, profile_pic } = req.body;
    try {
        const [existing] = await db.query('SELECT id FROM doctors WHERE user_id = ?', [req.user.id]);
        
        if (existing.length > 0) {
            await db.query(
                'UPDATE doctors SET name = ?, specialty = ?, location = ?, bio = ?, profile_pic = ? WHERE user_id = ?',
                [name, specialty, location, bio, profile_pic, req.user.id]
            );
            res.status(200).json({ message: 'Profile updated' });
        } else {
            await db.query(
                'INSERT INTO doctors (user_id, name, specialty, location, bio, profile_pic) VALUES (?, ?, ?, ?, ?, ?)',
                [req.user.id, name, specialty, location, bio, profile_pic]
            );
            res.status(201).json({ message: 'Profile created' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
