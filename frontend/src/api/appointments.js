import axios from 'axios';

const API_URL = 'http://localhost:5000/api/appointments';

export const bookAppointment = async (bookingData, token) => {
    return await axios.post(`${API_URL}/book`, bookingData, {
        headers: { Authorization: `Bearer ${token}` }
    });
};

export const getAIRecommendations = async (slots, patientId) => {
    return await axios.post(`${API_URL}/recommend`, { slots, patient_id: patientId });
};

export const getHistory = async (token) => {
    return await axios.get(`${API_URL}/history`, {
        headers: { Authorization: `Bearer ${token}` }
    });
};

export const cancelAppointment = async (id, token) => {
    return await axios.delete(`${API_URL}/cancel/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
};
