import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { getDoctorById } from '../api/doctors';
import { getAvailability } from '../api/availability';
import { bookAppointment, getAIRecommendations } from '../api/appointments';
import { Calendar, Clock, Sparkles, ChevronLeft, CheckCircle2, Activity } from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';

const Booking = () => {
    const { doctorId } = useParams();
    const navigate = useNavigate();
    const [doctor, setDoctor] = useState(null);
    const [slots, setSlots] = useState([]);
    const [recommendedIds, setRecommendedIds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [booking, setBooking] = useState(false);

    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const docRes = await getDoctorById(doctorId);
                const slotsRes = await getAvailability(doctorId);
                
                setDoctor(docRes.data);
                const availableSlots = slotsRes.data.filter(s => s.status === 'available');
                setSlots(availableSlots);

                // Get AI Recommendations
                if (availableSlots.length > 0) {
                    const aiRes = await getAIRecommendations(availableSlots, user?.id);
                    setRecommendedIds(aiRes.data.recommended_ids);
                }
            } catch (error) {
                toast.error('Failed to load booking details');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [doctorId]);

    const handleBook = async () => {
        if (!selectedSlot) return;
        setBooking(true);
        try {
            await bookAppointment({ doctor_id: doctorId, slot_id: selectedSlot.id }, token);
            toast.success('Appointment booked!');
            setTimeout(() => navigate('/dashboard'), 2000);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Booking failed');
        } finally {
            setBooking(false);
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><Activity className="w-12 h-12 text-primary-600 animate-spin" /></div>;

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            <Toaster position="top-right" />
            
            {/* Header */}
            <div className="bg-white border-b border-slate-200 py-6 sticky top-0 z-10 shadow-sm">
                <div className="max-w-4xl mx-auto px-4 flex items-center gap-4">
                    <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <ChevronLeft className="w-6 h-6 text-slate-600" />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-slate-800">Book Appointment</h1>
                        <p className="text-sm text-slate-500">With {doctor?.name}</p>
                    </div>
                </div>
            </div>

            <main className="max-w-4xl mx-auto px-4 mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Doctor Info */}
                <div className="md:col-span-1">
                    <div className="glass p-6 rounded-3xl shadow-premium border-white/50 sticky top-28">
                        <div className="w-24 h-24 rounded-2xl bg-primary-100 mx-auto mb-4 overflow-hidden">
                             {doctor?.profile_pic ? <img src={doctor.profile_pic} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-primary-600 text-3xl font-bold">{doctor?.name.charAt(0)}</div>}
                        </div>
                        <h2 className="text-xl font-bold text-slate-800 text-center">{doctor?.name}</h2>
                        <p className="text-primary-600 text-sm font-medium text-center">{doctor?.specialty}</p>
                        
                        <div className="mt-6 pt-6 border-t border-slate-100 space-y-3">
                            <div className="flex items-center gap-3 text-slate-600 text-sm">
                                <Activity className="w-4 h-4" />
                                <span>{doctor?.rating} Rating</span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-600 text-sm">
                                <Clock className="w-4 h-4" />
                                <span>30 min session</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Slot Selection */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white p-8 rounded-3xl shadow-premium border border-slate-100">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-primary-600" />
                                Select Time Slot
                            </h3>
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary-600 bg-primary-50 px-3 py-1 rounded-full">
                                <Sparkles className="w-3 h-3" />
                                AI Optimized
                            </div>
                        </div>

                        {slots.length === 0 ? (
                            <div className="text-center py-12 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                                <p className="text-slate-500">No available slots found for this doctor.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                {slots.map((slot) => (
                                    <motion.button
                                        key={slot.id}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => setSelectedSlot(slot)}
                                        className={`p-4 rounded-2xl border-2 transition-all relative overflow-hidden ${
                                            selectedSlot?.id === slot.id 
                                            ? 'border-primary-500 bg-primary-50 shadow-md ring-2 ring-primary-200' 
                                            : recommendedIds.includes(slot.id)
                                            ? 'border-primary-200 bg-white hover:border-primary-400'
                                            : 'border-slate-100 bg-white hover:border-slate-300'
                                        }`}
                                    >
                                        {recommendedIds.includes(slot.id) && (
                                            <div className="absolute top-0 right-0 p-1 bg-primary-500 text-white rounded-bl-lg shadow-sm">
                                                <Sparkles className="w-3 h-3" />
                                            </div>
                                        )}
                                        <div className={`text-sm font-bold ${selectedSlot?.id === slot.id ? 'text-primary-700' : 'text-slate-700'}`}>
                                            {new Date(slot.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                        <div className="text-xs text-slate-500 mt-1">
                                            {new Date(slot.start_time).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                                        </div>
                                    </motion.button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Booking Summary */}
                    <AnimatePresence>
                        {selectedSlot && (
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 20 }}
                                className="bg-primary-900 p-8 rounded-3xl text-white shadow-xl shadow-primary-200"
                            >
                                <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                                    <CheckCircle2 className="w-5 h-5" />
                                    Confirm Booking
                                </h4>
                                <div className="flex flex-wrap gap-6 mb-8 opacity-90">
                                    <div>
                                        <div className="text-xs uppercase font-bold opacity-60 mb-1">Date & Time</div>
                                        <div className="font-semibold">{new Date(selectedSlot.start_time).toLocaleString()}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs uppercase font-bold opacity-60 mb-1">Duration</div>
                                        <div className="font-semibold">{selectedSlot.duration} Minutes</div>
                                    </div>
                                    <div>
                                        <div className="text-xs uppercase font-bold opacity-60 mb-1">Location</div>
                                        <div className="font-semibold">{doctor?.location}</div>
                                    </div>
                                </div>
                                <button 
                                    onClick={handleBook}
                                    disabled={booking}
                                    className="w-full bg-white text-primary-900 py-4 rounded-2xl font-bold text-lg hover:bg-primary-50 transition-colors flex items-center justify-center gap-3 disabled:opacity-50"
                                >
                                    {booking ? <div className="w-6 h-6 border-2 border-primary-900/30 border-t-primary-900 rounded-full animate-spin" /> : 'Confirm & Pay'}
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </main>
        </div>
    );
};

export default Booking;
