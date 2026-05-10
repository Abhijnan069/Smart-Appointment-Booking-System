import axios from 'axios';

const API_URL = 'http://localhost:5000/api/availability';

export const getAvailability = async (doctorId) => {
    return await axios.get(`${API_URL}/${doctorId}`);
};

export const addSlot = async (slotData, token) => {
    return await axios.post(`${API_URL}`, slotData, {
        headers: { Authorization: `Bearer ${token}` }
    });
};

export const deleteSlot = async (id, token) => {
    return await axios.delete(`${API_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
};
