const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

const getExpiryTime = (minutes) => {
    const now = new Date();
    return new Date(now.getTime() + minutes * 60000);
};

module.exports = { generateOTP, getExpiryTime };
