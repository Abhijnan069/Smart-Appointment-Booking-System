import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, XCircle, CheckCircle2, AlertCircle } from 'lucide-react';

const AppointmentCard = ({ appointment, onCancel, role }) => {
    const isUpcoming = new Date(appointment.start_time) > new Date();
    const isCancelled = appointment.status === 'cancelled';
    
    // Check if cancellation is allowed (24h rule)
    const canCancel = isUpcoming && !isCancelled && (new Date(appointment.start_time) - new Date()) / (1000 * 60 * 60) >= 24;

    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`glass p-6 rounded-3xl border-white/50 shadow-premium relative overflow-hidden ${isCancelled ? 'opacity-60 grayscale' : ''}`}
        >
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-2xl ${isCancelled ? 'bg-slate-100 text-slate-500' : isUpcoming ? 'bg-primary-100 text-primary-600' : 'bg-green-100 text-green-600'}`}>
                        {isCancelled ? <XCircle className="w-6 h-6" /> : isUpcoming ? <Clock className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800">
                            {role === 'patient' ? appointment.doctor_name : appointment.patient_email}
                        </h3>
                        <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">
                            {isCancelled ? 'Cancelled' : isUpcoming ? 'Upcoming Appointment' : 'Completed'}
                        </p>
                    </div>
                </div>
                {!isCancelled && isUpcoming && canCancel && (
                    <button 
                        onClick={() => onCancel(appointment.id)}
                        className="text-slate-400 hover:text-red-500 transition-colors"
                        title="Cancel Appointment"
                    >
                        <XCircle className="w-6 h-6" />
                    </button>
                )}
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex items-center gap-3 text-sm text-slate-600">
                    <Calendar className="w-4 h-4 text-primary-500" />
                    <span>{new Date(appointment.start_time).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600">
                    <Clock className="w-4 h-4 text-primary-500" />
                    <span>{new Date(appointment.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({appointment.duration} mins)</span>
                </div>
                {role === 'patient' && (
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                        <MapPin className="w-4 h-4 text-primary-500" />
                        <span>Medical Center, Floor 3</span>
                    </div>
                )}
            </div>

            {!canCancel && isUpcoming && !isCancelled && (
                <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-amber-600 bg-amber-50 p-2 rounded-lg">
                    <AlertCircle className="w-3 h-3" />
                    CANCELLATION BLOCKED (LESS THAN 24H REMAINING)
                </div>
            )}
        </motion.div>
    );
};

export default AppointmentCard;
