const axios = require('axios');

async function verify() {
    const API_URL = 'http://localhost:5000/api';
    
    try {
        console.log('--- Sprint 2 Verification ---');
        
        // 1. Register a doctor
        const email = `doc_${Date.now()}@example.com`;
        await axios.post(`${API_URL}/auth/register`, {
            email,
            password: 'password123',
            role: 'doctor'
        });
        console.log('✅ Doctor registered');

        // Manually verify in DB
        const mysql = require('mysql2/promise');
        const conn = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '12345678',
            database: 'smart_booking'
        });
        await conn.query("UPDATE users SET is_verified = TRUE WHERE email = ?", [email]);
        await conn.end();
        console.log('✅ Doctor verified in DB');

        // 2. Login
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email,
            password: 'password123'
        });
        const token = loginRes.data.token;
        console.log('✅ Logged in');

        // 3. Create Doctor Profile
        await axios.post(`${API_URL}/doctors/profile`, {
            name: 'Dr. Apollo Smith',
            specialty: 'Cardiology',
            location: 'New York, NY',
            bio: 'Expert in heart surgery and premium patient care.',
            profile_pic: ''
        }, { headers: { Authorization: `Bearer ${token}` } });
        console.log('✅ Doctor profile created');

        // 4. Add Availability
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        await axios.post(`${API_URL}/availability`, {
            start_time: tomorrow.toISOString().slice(0, 19).replace('T', ' '),
            end_time: new Date(tomorrow.getTime() + 30*60000).toISOString().slice(0, 19).replace('T', ' '),
            duration: 30
        }, { headers: { Authorization: `Bearer ${token}` } });
        console.log('✅ Availability slot added');

        // 5. Search
        const searchRes = await axios.get(`${API_URL}/doctors/search?specialty=Cardiology`);
        console.log(`✅ Search result: ${searchRes.data.length} doctors found`);
        if (searchRes.data.length > 0) {
            console.log(`   Found: ${searchRes.data[0].name}`);
        }

        console.log('--- Verification Successful ---');
    } catch (error) {
        console.error('❌ Verification failed:', error.response?.data || error.message);
    }
}

verify();
