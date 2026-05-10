import React, { useState, useEffect } from 'react';
import { Bell, Mail, Smartphone, Clock } from 'lucide-react';
import axios from 'axios';

const NotificationCenter = ({ token }) => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                // In a real app, this would be a dedicated endpoint
                // For now, I'll just mock it or assume it exists
                // Since I didn't create a route for fetching notifications yet, I'll add it now.
                const { data } = await axios.get('http://localhost:5000/api/notifications', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setNotifications(data);
            } catch (error) {
                console.error('Failed to fetch notifications');
            } finally {
                setLoading(false);
            }
        };
        fetchNotifications();
    }, [token]);

    return (
        <div className="glass p-6 rounded-3xl shadow-premium border-white/50">
            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Bell className="w-5 h-5 text-primary-600" />
                Notifications
            </h3>
            
            {loading ? (
                <div className="space-y-4">
                    {[1,2,3].map(i => <div key={i} className="h-16 bg-slate-100 animate-pulse rounded-2xl" />)}
                </div>
            ) : notifications.length === 0 ? (
                <p className="text-slate-500 text-center py-10">No recent notifications.</p>
            ) : (
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                    {notifications.map((notif) => (
                        <div key={notif.id} className="p-4 bg-white border border-slate-100 rounded-2xl hover:border-primary-100 transition-colors">
                            <div className="flex items-start gap-4">
                                <div className={`p-2 rounded-lg ${notif.type === 'email' ? 'bg-blue-50 text-blue-600' : 'bg-green-50 text-green-600'}`}>
                                    {notif.type === 'email' ? <Mail className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm text-slate-800 leading-snug">{notif.message}</p>
                                    <div className="flex items-center gap-2 mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                        <Clock className="w-3 h-3" />
                                        {new Date(notif.created_at).toLocaleString()}
                                        <span className={`ml-auto ${notif.status === 'sent' ? 'text-green-500' : 'text-amber-500'}`}>
                                            {notif.status}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default NotificationCenter;
