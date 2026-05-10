const db = require('../db');

class NotificationService {
    static async send(userId, type, message, retryCount = 0) {
        try {
            // 1. Log to DB
            const [result] = await db.query(
                'INSERT INTO notifications (user_id, type, message, status, retry_count) VALUES (?, ?, ?, "pending", ?)',
                [userId, type, message, retryCount]
            );
            const notificationId = result.insertId;

            // 2. Simulate External API Call
            await this.simulateExternalAPI(type, message, userId, notificationId, retryCount);
            
        } catch (error) {
            console.error('Notification Service Error:', error.message);
        }
    }

    static async simulateExternalAPI(type, message, userId, notificationId, retryCount) {
        console.log(`[NOTIFICATION SERVICE] Attempt ${retryCount + 1}: Sending ${type} to User ${userId}...`);
        
        // Simulate random failure (10% chance)
        const isSuccess = Math.random() > 0.1;

        return new Promise((resolve, reject) => {
            setTimeout(async () => {
                if (isSuccess) {
                    await db.query('UPDATE notifications SET status = "sent" WHERE id = ?', [notificationId]);
                    console.log(`✅ [NOTIFICATION SERVICE] ${type} sent successfully to User ${userId}`);
                    resolve();
                } else {
                    console.log(`❌ [NOTIFICATION SERVICE] Failed to send ${type} to User ${userId}`);
                    
                    if (retryCount < 3) {
                        console.log(`🔄 [NOTIFICATION SERVICE] Retrying in 2 seconds...`);
                        await db.query('UPDATE notifications SET status = "pending", retry_count = ? WHERE id = ?', [retryCount + 1, notificationId]);
                        setTimeout(() => this.send(userId, type, message, retryCount + 1), 2000);
                    } else {
                        await db.query('UPDATE notifications SET status = "failed" WHERE id = ?', [notificationId]);
                        console.log(`🛑 [NOTIFICATION SERVICE] Max retries reached for User ${userId}`);
                    }
                    resolve(); // Resolve anyway since we handled retry internally
                }
            }, 1000);
        });
    }
}

module.exports = NotificationService;
