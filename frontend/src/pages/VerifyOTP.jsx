import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, ArrowRight, Activity, Clock } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { verifyOTP } from '../api/auth';
import { toast, Toaster } from 'react-hot-toast';

const VerifyOTP = () => {
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState(300); // 5 minutes
    const location = useLocation();
    const navigate = useNavigate();
    const email = location.state?.email;

    useEffect(() => {
        if (!email) {
            navigate('/register');
            return;
        }
        const interval = setInterval(() => {
            setTimer((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(interval);
    }, [email, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await verifyOTP({ email, otp });
            toast.success('Email verified successfully!');
            setTimeout(() => navigate('/login'), 2000);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Verification failed');
        } finally {
            setLoading(false);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    return (
        <div className="min-h-screen gradient-bg flex flex-col items-center justify-center p-4">
            <Toaster position="top-right" />
            
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md text-center"
            >
                <div className="flex items-center justify-center mb-8 gap-2">
                    <div className="p-3 bg-primary-600 rounded-2xl shadow-lg shadow-primary-200">
                        <Activity className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-800 tracking-tight text-left">
                        Smart<span className="text-primary-600">Booking</span>
                    </h1>
                </div>

                <div className="glass p-8 rounded-3xl shadow-premium border-white/50">
                    <div className="mb-8">
                        <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <ShieldCheck className="w-8 h-8" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800">Verify Email</h2>
                        <p className="text-slate-500 mt-2">Enter the 6-digit code sent to <br/><span className="font-semibold text-slate-700">{email}</span></p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <input 
                                type="text" 
                                placeholder="000000"
                                maxLength="6"
                                className="input-field text-center text-3xl tracking-[1rem] font-bold py-4"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                                required
                            />
                        </div>

                        <div className="flex items-center justify-center gap-2 text-slate-500 font-medium">
                            <Clock className="w-4 h-4" />
                            <span>Code expires in: <span className="text-primary-600">{formatTime(timer)}</span></span>
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading || timer === 0}
                            className="btn-primary w-full flex items-center justify-center gap-2 group disabled:opacity-50"
                        >
                            {loading ? (
                                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <span>Verify & Continue</span>
                                    <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-center text-slate-500">
                        Didn't receive code? {' '}
                        <button className="text-primary-600 font-bold hover:underline disabled:opacity-50">Resend OTP</button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default VerifyOTP;
