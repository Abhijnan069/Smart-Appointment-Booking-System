import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Plus, Trash2, Clock, Activity, User } from 'lucide-react';
import { getAvailability, addSlot, deleteSlot } from '../api/availability';
import { updateProfile } from '../api/doctors';
import { toast, Toaster } from 'react-hot-toast';

const DoctorDashboard = () => {
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newSlot, setNewSlot] = useState({
        start_time: '',
        end_time: '',
        duration: 30
    });
    
    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');

    const fetchSlots = async () => {
        try {
            // We need to find the doctor_id first, for now assume we have it or use user id to fetch doctor profile
            // For simplicity, let's assume we can get it from the profile
            const { data } = await getAvailability(user.id); // This might need a different endpoint in production
            setSlots(data);
        } catch (error) {
            toast.error('Failed to load slots');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSlots();
    }, []);

    const handleAddSlot = async (e) => {
        e.preventDefault();
        try {
            await addSlot(newSlot, token);
            toast.success('Slot added!');
            fetchSlots();
        } catch (error) {
            toast.error('Failed to add slot');
        }
    };

    const handleDeleteSlot = async (id) => {
        try {
            await deleteSlot(id, token);
            toast.success('Slot removed');
            fetchSlots();
        } catch (error) {
            toast.error('Failed to remove slot');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex">
            <Toaster position="top-right" />
            
            {/* Sidebar */}
            <aside className="w-72 bg-white border-r border-slate-200 p-6 flex flex-col gap-8">
                <div className="flex items-center gap-2">
                    <Activity className="w-8 h-8 text-primary-600" />
                    <h1 className="text-xl font-bold text-slate-800 tracking-tight">Doctor<span className="text-primary-600">Portal</span></h1>
                </div>

                <nav className="flex flex-col gap-2">
                    <button className="flex items-center gap-3 p-3 bg-primary-50 text-primary-700 rounded-xl font-bold">
                        <Calendar className="w-5 h-5" />
                        Availability
                    </button>
                    <button className="flex items-center gap-3 p-3 text-slate-500 hover:bg-slate-50 rounded-xl font-medium transition-colors">
                        <User className="w-5 h-5" />
                        My Profile
                    </button>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-10">
                <header className="mb-10">
                    <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Manage Availability</h2>
                    <p className="text-slate-500 mt-1">Add or remove time slots for patients to book</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Add Slot Form */}
                    <div className="lg:col-span-1">
                        <div className="glass p-8 rounded-3xl shadow-premium border-white/50">
                            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                                <Plus className="w-5 h-5 text-primary-600" />
                                Add New Slot
                            </h3>
                            <form onSubmit={handleAddSlot} className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-600">Start Time</label>
                                    <input 
                                        type="datetime-local" 
                                        className="input-field" 
                                        value={newSlot.start_time}
                                        onChange={(e) => setNewSlot({...newSlot, start_time: e.target.value})}
                                        required
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-600">End Time</label>
                                    <input 
                                        type="datetime-local" 
                                        className="input-field" 
                                        value={newSlot.end_time}
                                        onChange={(e) => setNewSlot({...newSlot, end_time: e.target.value})}
                                        required
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-600">Duration (mins)</label>
                                    <select 
                                        className="input-field"
                                        value={newSlot.duration}
                                        onChange={(e) => setNewSlot({...newSlot, duration: e.target.value})}
                                    >
                                        <option value="15">15 Minutes</option>
                                        <option value="30">30 Minutes</option>
                                        <option value="45">45 Minutes</option>
                                        <option value="60">60 Minutes</option>
                                    </select>
                                </div>
                                <button type="submit" className="btn-primary w-full mt-4">Create Slot</button>
                            </form>
                        </div>
                    </div>

                    {/* Slots List */}
                    <div className="lg:col-span-2">
                        <div className="glass p-8 rounded-3xl shadow-premium border-white/50 h-full">
                            <h3 className="text-xl font-bold text-slate-800 mb-6">Upcoming Slots</h3>
                            
                            {loading ? (
                                <div className="space-y-4">
                                    {[1,2,3].map(i => <div key={i} className="h-20 bg-slate-100 animate-pulse rounded-2xl" />)}
                                </div>
                            ) : slots.length === 0 ? (
                                <div className="text-center py-10">
                                    <Calendar className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                                    <p className="text-slate-500">No slots created yet.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {slots.map((slot) => (
                                        <div key={slot.id} className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-2xl hover:border-primary-200 transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center text-primary-600">
                                                    <Clock className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <div className="font-bold text-slate-800">
                                                        {new Date(slot.start_time).toLocaleDateString()} at {new Date(slot.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </div>
                                                    <div className="text-sm text-slate-500">{slot.duration} mins • {slot.status}</div>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => handleDeleteSlot(slot.id)}
                                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default DoctorDashboard;
