import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Stethoscope, Star, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

const DoctorCard = ({ doctor }) => {
    return (
        <motion.div 
            whileHover={{ y: -5 }}
            className="glass p-6 rounded-3xl shadow-premium hover:shadow-premium-hover transition-all border-white/50"
        >
            <div className="flex gap-4">
                <div className="w-20 h-20 rounded-2xl bg-primary-100 overflow-hidden flex-shrink-0">
                    {doctor.profile_pic ? (
                        <img src={doctor.profile_pic} alt={doctor.name} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-primary-600 font-bold text-2xl">
                            {doctor.name.charAt(0)}
                        </div>
                    )}
                </div>
                <div className="flex-1">
                    <div className="flex justify-between items-start">
                        <h3 className="text-xl font-bold text-slate-800">{doctor.name}</h3>
                        <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-lg">
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            <span className="text-xs font-bold text-yellow-700">{doctor.rating}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1 text-primary-600 font-medium text-sm mt-1">
                        <Stethoscope className="w-4 h-4" />
                        <span>{doctor.specialty}</span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-500 text-sm mt-2">
                        <MapPin className="w-4 h-4" />
                        <span>{doctor.location}</span>
                    </div>
                </div>
            </div>
            
            <div className="mt-6 flex items-center justify-between">
                <div className="text-slate-400 text-xs">
                    Next Available: <span className="text-slate-700 font-semibold">Today</span>
                </div>
                <Link to={`/book/${doctor.id}`} className="btn-primary py-2 px-4 text-sm flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Book Now
                </Link>
            </div>
        </motion.div>
    );
};

export default DoctorCard;
