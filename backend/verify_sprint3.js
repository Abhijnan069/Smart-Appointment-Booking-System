const axios = require('axios');

async function verify() {
    const API_URL = 'http://localhost:5000/api';
    
    try {
        console.log('--- Sprint 3 Verification ---');
        
        // 1. Login patient
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'test@example.com',
            password: 'password123'
        });
        const token = loginRes.data.token;
        const patient_id = loginRes.data.user.id;
        console.log('✅ Patient logged in');

        // 2. Get a doctor and their slots
        const doctorsRes = await axios.get(`${API_URL}/doctors/search`);
        const doctor = doctorsRes.data[0];
        const slotsRes = await axios.get(`${API_URL}/availability/${doctor.id}`);
        const slot = slotsRes.data.find(s => s.status === 'available');
        console.log(`✅ Found slot ${slot.id} for doctor ${doctor.name}`);

        // 3. Test AI Recommendation
        const recommendRes = await axios.post(`${API_URL}/appointments/recommend`, {
            slots: slotsRes.data,
            patient_id
        });
        console.log('✅ AI Recommendations received:', recommendRes.data.recommended_ids);

        // 4. Test Booking
        const bookRes = await axios.post(`${API_URL}/appointments/book`, {
            doctor_id: doctor.id,
            slot_id: slot.id
        }, { headers: { Authorization: `Bearer ${token}` } });
        console.log('✅ Appointment booked successfully');

        // 5. Test Double Booking (Concurrency)
        console.log('   Testing double booking prevention...');
        try {
            await axios.post(`${API_URL}/appointments/book`, {
                doctor_id: doctor.id,
                slot_id: slot.id
            }, { headers: { Authorization: `Bearer ${token}` } });
            console.log('❌ Error: Double booking was allowed');
        } catch (error) {
            console.log(`✅ Double booking prevented: ${error.response?.data?.message}`);
        }

        console.log('--- Verification Successful ---');
    } catch (error) {
        console.error('❌ Verification failed:', error.response?.data || error.message);
    }
}

verify();
