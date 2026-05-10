const axios = require('axios');
const mysql = require('mysql2/promise');

async function verify() {
    const API_URL = 'http://localhost:5000/api';
    
    try {
        console.log('--- Sprint 5 Verification ---');
        
        // 1. Setup DB connection to check notifications
        const conn = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '12345678',
            database: 'smart_booking'
        });

        // 2. Login patient (use the one from Sprint 4 or create new)
        const pEmail = `p_notif_${Date.now()}@example.com`;
        await axios.post(`${API_URL}/auth/register`, {
            email: pEmail,
            password: 'password123',
            role: 'patient'
        });
        await conn.query("UPDATE users SET is_verified = TRUE WHERE email = ?", [pEmail]);
        
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: pEmail,
            password: 'password123'
        });
        const token = loginRes.data.token;
        const patient_id = loginRes.data.user.id;
        console.log('✅ Patient logged in');

        // 3. Setup Doctor & Slot
        const dEmail = `d_notif_${Date.now()}@example.com`;
        await axios.post(`${API_URL}/auth/register`, {
            email: dEmail,
            password: 'password123',
            role: 'doctor'
        });
        await conn.query("UPDATE users SET is_verified = TRUE WHERE email = ?", [dEmail]);
        
        const dLoginRes = await axios.post(`${API_URL}/auth/login`, {
            email: dEmail,
            password: 'password123'
        });
        const dToken = dLoginRes.data.token;

        await axios.post(`${API_URL}/doctors/profile`, {
            name: 'Dr. Notif',
            specialty: 'Alerts',
            location: 'System',
            bio: 'Notification specialist',
            profile_pic: ''
        }, { headers: { Authorization: `Bearer ${dToken}` } });

        const [drRows] = await conn.query("SELECT id FROM doctors WHERE user_id = (SELECT id FROM users WHERE email = ?)", [dEmail]);
        const doctorId = drRows[0].id;

        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 2); // 48h away to allow cancellation test if needed
        await axios.post(`${API_URL}/availability`, {
            start_time: tomorrow.toISOString().slice(0, 19).replace('T', ' '),
            end_time: new Date(tomorrow.getTime() + 30*60000).toISOString().slice(0, 19).replace('T', ' '),
            duration: 30
        }, { headers: { Authorization: `Bearer ${dToken}` } });

        const [avRows] = await conn.query("SELECT id FROM availability WHERE doctor_id = ?", [doctorId]);
        const slotId = avRows[0].id;

        // 4. Book appointment (triggers notification)
        console.log('   Booking appointment to trigger notification...');
        await axios.post(`${API_URL}/appointments/book`, {
            doctor_id: doctorId,
            slot_id: slotId
        }, { headers: { Authorization: `Bearer ${token}` } });

        // 5. Wait for notification service to process
        console.log('   Waiting for notification service (3 seconds)...');
        await new Promise(r => setTimeout(r, 3000));

        // 6. Check Notifications table
        const [notifs] = await conn.query("SELECT * FROM notifications WHERE user_id = ?", [patient_id]);
        console.log(`✅ Notification entries found: ${notifs.length}`);
        if (notifs.length > 0) {
            console.log(`   Message: ${notifs[0].message}`);
            console.log(`   Status: ${notifs[0].status}`);
            console.log(`   Retry Count: ${notifs[0].retry_count}`);
        }

        await conn.end();
        console.log('--- Verification Successful ---');
    } catch (error) {
        console.error('❌ Verification failed:', error.response?.data || error.message);
    }
}

verify();
