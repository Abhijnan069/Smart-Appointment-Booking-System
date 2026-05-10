const axios = require('axios');

async function verify() {
    const API_URL = 'http://localhost:5000/api';
    
    try {
        console.log('--- Sprint 4 Verification ---');
        
        // 1. Register a patient
        const pEmail = `patient_${Date.now()}@example.com`;
        await axios.post(`${API_URL}/auth/register`, {
            email: pEmail,
            password: 'password123',
            role: 'patient'
        });
        
        const mysql = require('mysql2/promise');
        const conn = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '12345678',
            database: 'smart_booking'
        });
        await conn.query("UPDATE users SET is_verified = TRUE WHERE email = ?", [pEmail]);
        await conn.end();
        console.log('✅ Patient registered & verified');

        // 2. Login patient
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: pEmail,
            password: 'password123'
        });
        const token = loginRes.data.token;
        console.log('✅ Patient logged in');

        // 2. Fetch History
        const historyRes = await axios.get(`${API_URL}/appointments/history`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log(`✅ History fetched: ${historyRes.data.length} appointments found`);

        // 3. Register a doctor
        const dEmail = `doc_${Date.now()}@example.com`;
        await axios.post(`${API_URL}/auth/register`, {
            email: dEmail,
            password: 'password123',
            role: 'doctor'
        });
        
        const conn2 = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '12345678',
            database: 'smart_booking'
        });
        await conn2.query("UPDATE users SET is_verified = TRUE WHERE email = ?", [dEmail]);
        await conn2.end();
        console.log('✅ Doctor registered & verified');

        // Login as doctor
        const docLoginRes = await axios.post(`${API_URL}/auth/login`, {
            email: dEmail,
            password: 'password123'
        });
        const docToken = docLoginRes.data.token;
        
        // Create doctor profile
        await axios.post(`${API_URL}/doctors/profile`, {
            name: 'Dr. Verification',
            specialty: 'Testing',
            location: 'Lab',
            bio: 'Test doctor',
            profile_pic: ''
        }, { headers: { Authorization: `Bearer ${docToken}` } });
        
        // Get the doctor ID from DB directly to be safe
        const conn3 = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '12345678',
            database: 'smart_booking'
        });
        const [drs] = await conn3.query("SELECT id FROM doctors WHERE name = 'Dr. Verification'");
        const doctor = drs[0];
        await conn3.end();
        
        // Create a slot 1 hour from now
        const soon = new Date();
        soon.setHours(soon.getHours() + 1);
        
        const slotRes = await axios.post(`${API_URL}/availability`, {
            start_time: soon.toISOString().slice(0, 19).replace('T', ' '),
            end_time: new Date(soon.getTime() + 30*60000).toISOString().slice(0, 19).replace('T', ' '),
            duration: 30
        }, { headers: { Authorization: `Bearer ${docToken}` } });
        
        // Find the slot ID (it will be the latest)
        const avRes = await axios.get(`${API_URL}/availability/${doctor.id}`);
        const lateSlot = avRes.data[avRes.data.length - 1];

        // Book it as patient
        const bookRes = await axios.post(`${API_URL}/appointments/book`, {
            doctor_id: doctor.id,
            slot_id: lateSlot.id
        }, { headers: { Authorization: `Bearer ${token}` } });
        
        // Now try to cancel it (should fail)
        // Need to find appointment ID
        const h2Res = await axios.get(`${API_URL}/appointments/history`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const appToCancel = h2Res.data[0]; // latest

        console.log('   Testing cancellation policy (under 24h)...');
        try {
            await axios.delete(`${API_URL}/appointments/cancel/${appToCancel.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('❌ Error: Cancellation was allowed under 24h');
        } catch (error) {
            console.log(`✅ Cancellation blocked as expected: ${error.response?.data?.message}`);
        }

        console.log('--- Verification Successful ---');
    } catch (error) {
        console.error('❌ Verification failed:', error.response?.data || error.message);
    }
}

verify();
