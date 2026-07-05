import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { RiUserLine, RiMailLine, RiLockLine, RiEyeLine, RiEyeOffLine, RiShieldLine } from 'react-icons/ri';
import { registerUser } from '../../services/authService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'citizen' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setUser, setUserProfile } = useAuthStore();
  const navigate = useNavigate();

  const update = (field, value) => setForm(f => ({ ...f, [field]: value }));

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return toast.error('Please fill all fields');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const { user, profile } = await registerUser(form.email, form.password, form.name, form.role);
      setUser(user);
      setUserProfile(profile);
      toast.success('Account created! Welcome to PuraVayu 🌿');
      navigate(form.role === 'officer' ? '/officer/dashboard' : '/citizen/dashboard');
    } catch (err) {
      // Demo fallback
      const demoUser = { uid: `demo_${Date.now()}`, email: form.email };
      const demoProfile = {
        uid: demoUser.uid,
        name: form.name,
        email: form.email,
        role: form.role,
        ecoPoints: 0,
        badge: 'Eco Starter',
        avatar: form.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
      };
      setUser(demoUser);
      setUserProfile(demoProfile);
      toast.success('Welcome to PuraVayu! (Demo mode)');
      navigate(form.role === 'officer' ? '/officer/dashboard' : '/citizen/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: '#101828' }}
    >
      <div className="absolute inset-0">
        <div className="absolute w-96 h-96 rounded-full blur-3xl opacity-10 top-0 right-0" style={{ background: '#00C853' }} />
        <div className="absolute w-80 h-80 rounded-full blur-3xl opacity-8 bottom-0 left-0" style={{ background: '#00E5FF' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md relative"
      >
        <div className="glass-card p-8">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-bold"
                style={{ background: 'linear-gradient(135deg, #00E5FF, #00C853)', color: '#101828' }}
              >
                PV
              </div>
              <span className="font-bold text-xl" style={{ fontFamily: 'Space Grotesk' }}>
                Pura<span style={{ color: '#00E5FF' }}>Vayu</span>
              </span>
            </Link>
            <h2 className="text-2xl font-bold text-white mb-1" style={{ fontFamily: 'Space Grotesk' }}>
              Join the movement
            </h2>
            <p className="text-white/50 text-sm">Create your account and start reporting</p>
          </div>

          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {['citizen', 'officer'].map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => update('role', role)}
                className={`py-3 rounded-xl text-sm font-medium transition-all ${
                  form.role === role
                    ? 'text-cyan-300'
                    : 'text-white/40 hover:text-white/60'
                }`}
                style={{
                  background: form.role === role ? 'rgba(0, 229, 255, 0.1)' : 'rgba(255,255,255,0.03)',
                  border: form.role === role ? '1px solid rgba(0, 229, 255, 0.3)' : '1px solid rgba(255,255,255,0.08)',
                }}
              >
                {role === 'citizen' ? '👤 Citizen' : '🏛️ Officer'}
              </button>
            ))}
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="relative">
              <RiUserLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" size={18} />
              <input
                type="text"
                placeholder="Full name"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                className="input-field pl-10"
                autoComplete="name"
              />
            </div>

            <div className="relative">
              <RiMailLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" size={18} />
              <input
                type="email"
                placeholder="Email address"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                className="input-field pl-10"
                autoComplete="email"
              />
            </div>

            <div className="relative">
              <RiLockLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" size={18} />
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="Password (min. 6 characters)"
                value={form.password}
                onChange={(e) => update('password', e.target.value)}
                className="input-field pl-10 pr-10"
                autoComplete="new-password"
              />
              <button
                type="button"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                onClick={() => setShowPass(!showPass)}
              >
                {showPass ? <RiEyeOffLine size={18} /> : <RiEyeLine size={18} />}
              </button>
            </div>

            {/* Privacy note */}
            <p className="text-xs text-white/30 flex items-start gap-1.5">
              <RiShieldLine size={14} className="flex-shrink-0 mt-0.5" style={{ color: '#00C853' }} />
              Your data is secure. We never share personal information with third parties.
            </p>

            <motion.button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 rounded-xl text-sm font-semibold"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Creating account...
                </div>
              ) : (
                'Create Free Account'
              )}
            </motion.button>
          </form>

          <p className="text-center text-sm text-white/50 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="font-medium hover:text-white transition-colors" style={{ color: '#00E5FF' }}>
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
