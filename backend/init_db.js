const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function init() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
        });

        console.log('Connected to MySQL');

        const schema = fs.readFileSync(path.join(__dirname, '../database/schema.sql'), 'utf8');
        const queries = schema.split(';').filter(q => q.trim() !== '');

        for (let query of queries) {
            await connection.query(query);
        }

        console.log('Database initialized successfully');
        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('Error initializing database:', error);
        process.exit(1);
    }
}

init();
