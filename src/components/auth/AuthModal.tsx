import React, { useState } from 'react';
import { X, Lock, Mail, User, ShieldCheck, Stethoscope, UserCheck, KeyRound, Building } from 'lucide-react';
import { useAuth, UserRole } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'signin'
}) => {
  const { signInUser, signUpUser, demoProfiles } = useAuth();
  const { healthCentres } = useClinic();

  const [mode, setMode] = useState<'signin' | 'register'>(initialMode);
  
  // Sign In fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('password123');

  // Register fields
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [role, setRole] = useState<UserRole>('health_worker');
  const [phone, setPhone] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [healthCentreId, setHealthCentreId] = useState(healthCentres[0]?.id || '');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const success = await signInUser(email, password);
      if (success) {
        onClose();
      } else {
        setErrorMsg('User email not found. Please try a demo account or Register below.');
      }
    } catch (err) {
      setErrorMsg('Invalid login credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !regEmail) return;

    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const success = await signUpUser(
        fullName,
        regEmail,
        role,
        phone || undefined,
        specialization || undefined,
        healthCentreId
      );
      if (success) {
        onClose();
      } else {
        setErrorMsg('Registration error. Please check inputs.');
      }
    } catch (err) {
      setErrorMsg('Failed to create account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 overflow-hidden">
        
        {/* Header close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800/80 hover:bg-slate-700 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Header */}
        <div className="text-center space-y-2 mb-6">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-500/20 to-purple-500/20 border border-teal-500/40 px-3.5 py-1.5 rounded-full text-xs font-extrabold text-teal-300">
            <ShieldCheck className="w-4 h-4 text-teal-400" />
            <span>AI Virtual Village Clinic Access</span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            {mode === 'signin' ? 'Sign In to Clinic Console' : 'Register New Clinic Account'}
          </h2>
          <p className="text-xs text-slate-400">Secure role-based access for Health Workers, Doctors, and Administrators</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-950 p-1 rounded-2xl border border-slate-800 mb-6">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMsg(null);
            }}
            className={`w-1/2 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
              mode === 'signin'
                ? 'bg-gradient-to-r from-teal-500 to-emerald-400 text-slate-950 shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg(null);
            }}
            className={`w-1/2 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
              mode === 'register'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Register Account
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-rose-950/60 border border-rose-500/50 rounded-xl text-xs text-rose-200">
            {errorMsg}
          </div>
        )}

        {/* SIGN IN FORM */}
        {mode === 'signin' ? (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  placeholder="name@villageclinic.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>

            {/* Quick Preset Buttons */}
            <div className="pt-2">
              <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">Quick Demo Logins:</label>
              <div className="grid grid-cols-3 gap-2">
                {demoProfiles.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setEmail(p.email)}
                    className="p-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-left transition-all"
                  >
                    <div className="text-[11px] font-bold text-white truncate">{p.full_name.split(' ')[0]}</div>
                    <div className="text-[9px] text-teal-400 capitalize">{p.role.replace('_', ' ')}</div>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-4 py-3 bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-teal-500/20 transition-all cursor-pointer"
            >
              {isSubmitting ? 'Authenticating...' : 'Sign In to Console'}
            </button>
          </form>
        ) : (
          /* REGISTER FORM */
          <form onSubmit={handleRegister} className="space-y-4">
            
            {/* Select Role */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Select Account Role *</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('health_worker')}
                  className={`py-2 px-2 rounded-xl border text-[11px] font-bold transition-all flex flex-col items-center gap-1 ${
                    role === 'health_worker'
                      ? 'bg-teal-500/20 text-teal-300 border-teal-500'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  <UserCheck className="w-4 h-4" /> Health Worker
                </button>

                <button
                  type="button"
                  onClick={() => setRole('doctor')}
                  className={`py-2 px-2 rounded-xl border text-[11px] font-bold transition-all flex flex-col items-center gap-1 ${
                    role === 'doctor'
                      ? 'bg-blue-500/20 text-blue-300 border-blue-500'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  <Stethoscope className="w-4 h-4" /> Doctor
                </button>

                <button
                  type="button"
                  onClick={() => setRole('admin')}
                  className={`py-2 px-2 rounded-xl border text-[11px] font-bold transition-all flex flex-col items-center gap-1 ${
                    role === 'admin'
                      ? 'bg-purple-500/20 text-purple-300 border-purple-500'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" /> Admin
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Sunita Roy"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="name@clinic.org"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Password *</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            {role === 'doctor' && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Medical Specialization</label>
                <input
                  type="text"
                  placeholder="General Medicine / Pediatrics"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Assigned Health Centre</label>
              <select
                value={healthCentreId}
                onChange={(e) => setHealthCentreId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
              >
                {healthCentres.map(hc => (
                  <option key={hc.id} value={hc.id}>{hc.name} ({hc.village_name})</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-4 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-purple-500/20 transition-all cursor-pointer"
            >
              {isSubmitting ? 'Creating Account...' : 'Complete Registration & Log In'}
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
