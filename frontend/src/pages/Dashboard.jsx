import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, Calendar, History, Search, LogOut, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getHistory, cancelAppointment } from '../api/appointments';
import AppointmentCard from '../components/AppointmentCard';
import NotificationCenter from '../components/NotificationCenter';
import { toast, Toaster } from 'react-hot-toast';

const Dashboard = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('upcoming'); // upcoming, past
    const navigate = useNavigate();
    
    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const { data } = await getHistory(token);
            setAppointments(data);
        } catch (error) {
            toast.error('Failed to load appointments');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token) {
            navigate('/login');
            return;
        }
        fetchHistory();
    }, [token, navigate]);

    const handleCancel = async (id) => {
        if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
        try {
            await cancelAppointment(id, token);
            toast.success('Appointment cancelled');
            fetchHistory();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Cancellation failed');
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const filteredAppointments = appointments.filter(app => {
        const isFuture = new Date(app.start_time) > new Date();
        return filter === 'upcoming' ? isFuture : !isFuture;
    });

    return (
        <div className="min-h-screen bg-slate-50 flex">
            <Toaster position="top-right" />
            
            {/* Sidebar */}
            <aside className="w-72 bg-white border-r border-slate-200 p-6 flex flex-col gap-8 sticky top-0 h-screen">
                <div className="flex items-center gap-2">
                    <Activity className="w-8 h-8 text-primary-600" />
                    <h1 className="text-xl font-bold text-slate-800 tracking-tight">Smart<span className="text-primary-600">Booking</span></h1>
                </div>

                <nav className="flex flex-col gap-2 flex-1">
                    <button className={`flex items-center gap-3 p-3 rounded-xl font-bold transition-all ${filter === 'upcoming' ? 'bg-primary-50 text-primary-700' : 'text-slate-500 hover:bg-slate-50'}`} onClick={() => setFilter('upcoming')}>
                        <Calendar className="w-5 h-5" />
                        Upcoming
                    </button>
                    <button className={`flex items-center gap-3 p-3 rounded-xl font-bold transition-all ${filter === 'past' ? 'bg-primary-50 text-primary-700' : 'text-slate-500 hover:bg-slate-50'}`} onClick={() => setFilter('past')}>
                        <History className="w-5 h-5" />
                        History
                    </button>
                    <Link to="/doctors" className="flex items-center gap-3 p-3 text-slate-500 hover:bg-slate-50 rounded-xl font-medium transition-colors">
                        <Search className="w-5 h-5" />
                        Find Doctors
                    </Link>
                </nav>

                <div className="pt-6 border-t border-slate-100">
                    <div className="flex items-center gap-3 mb-6 p-2">
                        <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold">
                            {user?.email?.charAt(0).toUpperCase()}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-bold text-slate-800 truncate">{user?.email}</p>
                            <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
                        </div>
                    </div>
                    <button 
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full p-3 text-red-500 hover:bg-red-50 rounded-xl font-bold transition-colors"
                    >
                        <LogOut className="w-5 h-5" />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-10 max-w-5xl">
                <header className="mb-10 flex justify-between items-end">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-800 tracking-tight">
                            {filter === 'upcoming' ? 'Upcoming Appointments' : 'Booking History'}
                        </h2>
                        <p className="text-slate-500 mt-1">
                            {filter === 'upcoming' 
                                ? 'Manage your upcoming visits and consultations' 
                                : 'Review your past medical consultations'}
                        </p>
                    </div>
                    <Link to="/doctors" className="btn-primary flex items-center gap-2">
                        <Plus className="w-5 h-5" />
                        New Booking
                    </Link>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Appointments List */}
                    <div className="lg:col-span-2">
                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {[1,2,3,4].map(i => <div key={i} className="h-48 bg-white animate-pulse rounded-3xl border border-slate-100" />)}
                            </div>
                        ) : filteredAppointments.length === 0 ? (
                            <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                                <Calendar className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                                <h3 className="text-xl font-bold text-slate-800">No appointments found</h3>
                                <p className="text-slate-500 mt-2">
                                    {filter === 'upcoming' 
                                        ? "You don't have any scheduled visits." 
                                        : "No past history found."}
                                </p>
                                {filter === 'upcoming' && (
                                    <Link to="/doctors" className="btn-secondary inline-flex mt-6">Book your first appointment</Link>
                                )}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {filteredAppointments.map((app) => (
                                    <AppointmentCard 
                                        key={app.id} 
                                        appointment={app} 
                                        onCancel={handleCancel}
                                        role="patient"
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Notification Sidebar */}
                    <div className="lg:col-span-1">
                        <NotificationCenter token={token} />
                    </div>
                </div>
            </main>
        </div>
    );
};

const Plus = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
);

export default Dashboard;
