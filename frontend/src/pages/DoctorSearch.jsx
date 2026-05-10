import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, SlidersHorizontal, Activity } from 'lucide-react';
import { searchDoctors } from '../api/doctors';
import DoctorCard from '../components/DoctorCard';
import { toast, Toaster } from 'react-hot-toast';

const DoctorSearch = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [params, setParams] = useState({
        query: '',
        specialty: '',
        location: ''
    });

    const fetchDoctors = async () => {
        setLoading(true);
        try {
            const { data } = await searchDoctors(params);
            setDoctors(data);
        } catch (error) {
            toast.error('Failed to load doctors');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDoctors();
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchDoctors();
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <Toaster position="top-right" />
            
            {/* Header / Search Bar */}
            <div className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex flex-col md:flex-row items-center gap-6">
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <Activity className="w-8 h-8 text-primary-600" />
                            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
                                Smart<span className="text-primary-600">Booking</span>
                            </h1>
                        </div>

                        <form onSubmit={handleSearch} className="flex-1 w-full flex flex-col md:flex-row gap-3">
                            <div className="flex-1 relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input 
                                    type="text" 
                                    placeholder="Search name or specialty..."
                                    className="input-field pl-12 h-12"
                                    value={params.query}
                                    onChange={(e) => setParams({...params, query: e.target.value})}
                                />
                            </div>
                            <div className="w-full md:w-64 relative">
                                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input 
                                    type="text" 
                                    placeholder="Location..."
                                    className="input-field pl-12 h-12"
                                    value={params.location}
                                    onChange={(e) => setParams({...params, location: e.target.value})}
                                />
                            </div>
                            <button type="submit" className="btn-primary h-12 px-8 flex items-center justify-center gap-2">
                                <Search className="w-5 h-5" />
                                <span>Search</span>
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-4 py-10">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-800">Top Rated Doctors</h2>
                        <p className="text-slate-500 mt-1">Find the best healthcare professionals near you</p>
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
                        <SlidersHorizontal className="w-4 h-4" />
                        Filters
                    </button>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} className="h-64 bg-slate-200 animate-pulse rounded-3xl" />
                        ))}
                    </div>
                ) : doctors.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                        <div className="text-slate-400 text-6xl mb-4">🩺</div>
                        <h3 className="text-xl font-bold text-slate-800">No doctors found</h3>
                        <p className="text-slate-500 mt-2">Try adjusting your search filters or location</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {doctors.map((doctor) => (
                            <DoctorCard key={doctor.id} doctor={doctor} onClick={() => {}} />
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default DoctorSearch;
