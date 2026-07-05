import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { RiMailLine, RiLockLine, RiEyeLine, RiEyeOffLine, RiGoogleFill } from 'react-icons/ri';
import { loginUser, loginWithGoogle } from '../../services/authService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setUser, setUserProfile } = useAuthStore();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Please fill all fields');
    setLoading(true);
    try {
      const { user, profile } = await loginUser(email, password);
      setUser(user);
      setUserProfile(profile);
      toast.success(`Welcome back, ${profile?.name || 'User'}!`);
      navigate(profile?.role === 'officer' ? '/officer/dashboard' : '/citizen/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (role) => {
    const demos = {
      citizen: { email: 'demo@citizen.com', password: 'demo123' },
      officer: { email: 'demo@officer.com', password: 'demo123' },
    };
    setEmail(demos[role].email);
    setPassword(demos[role].password);
    
    // Simulate demo login
    const demoUser = { uid: `demo_${role}`, email: demos[role].email };
    const demoProfile = {
      uid: demoUser.uid,
      name: role === 'officer' ? 'Rajesh Kumar' : 'Arjun Sharma',
      email: demos[role].email,
      role,
      ecoPoints: role === 'citizen' ? 340 : 0,
      badge: 'Green Hero',
      avatar: role === 'officer' ? 'RK' : 'AS',
    };
    setUser(demoUser);
    setUserProfile(demoProfile);
    toast.success(`Demo ${role} logged in!`);
    navigate(role === 'officer' ? '/officer/dashboard' : '/citizen/dashboard');
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: '#101828' }}
    >
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute w-96 h-96 rounded-full blur-3xl opacity-10 top-0 left-0" style={{ background: '#00E5FF' }} />
        <div className="absolute w-80 h-80 rounded-full blur-3xl opacity-8 bottom-0 right-0" style={{ background: '#00C853' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md relative"
      >
        {/* Card */}
        <div className="glass-card p-8">
          {/* Logo */}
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
              Welcome back
            </h2>
            <p className="text-white/50 text-sm">Sign in to your account</p>
          </div>

          {/* Demo buttons */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              className="btn-ghost py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5"
              onClick={() => handleDemoLogin('citizen')}
            >
              👤 Demo Citizen
            </button>
            <button
              className="btn-ghost py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5"
              onClick={() => handleDemoLogin('officer')}
            >
              🏛️ Demo Officer
            </button>
          </div>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-white/30 text-xs">or sign in with email</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <RiMailLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" size={18} />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field pl-10"
                autoComplete="email"
              />
            </div>

            <div className="relative">
              <RiLockLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" size={18} />
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field pl-10 pr-10"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                onClick={() => setShowPass(!showPass)}
              >
                {showPass ? <RiEyeOffLine size={18} /> : <RiEyeLine size={18} />}
              </button>
            </div>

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
                  Signing in...
                </div>
              ) : (
                'Sign In'
              )}
            </motion.button>
          </form>

          <p className="text-center text-sm text-white/50 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="font-medium hover:text-white transition-colors" style={{ color: '#00E5FF' }}>
              Sign up free
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
