import axios from 'axios';

const API_URL = 'http://localhost:5000/api/doctors';

export const searchDoctors = async (params) => {
    return await axios.get(`${API_URL}/search`, { params });
};

export const getDoctorById = async (id) => {
    return await axios.get(`${API_URL}/${id}`);
};

export const updateProfile = async (profileData, token) => {
    return await axios.post(`${API_URL}/profile`, profileData, {
        headers: { Authorization: `Bearer ${token}` }
    });
};
