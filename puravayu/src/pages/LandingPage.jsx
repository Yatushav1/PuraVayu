import { motion, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useRef } from 'react';
import {
  RiMapLine, RiBrainLine, RiShieldLine, RiLeafLine,
  RiBarChartLine, RiAlertLine, RiArrowRightLine, RiPlayLine,
  RiCheckLine, RiGithubLine, RiTwitterLine,
} from 'react-icons/ri';
import { RiWindyLine as RiWindLine } from 'react-icons/ri';
import useAuthStore from '../store/authStore';

const stats = [
  { value: '2.4M+', label: 'Citizens Protected', icon: RiShieldLine },
  { value: '98.2%', label: 'AI Accuracy', icon: RiBrainLine },
  { value: '847', label: 'Reports Today', icon: RiMapLine },
  { value: '12.3K', label: 'Eco Warriors', icon: RiLeafLine },
];

const features = [
  {
    icon: RiBrainLine,
    color: '#00E5FF',
    title: 'AI-Powered Analysis',
    desc: 'Gemini Vision analyzes pollution photos to identify sources, estimate AQI impact, and provide actionable recommendations in seconds.',
  },
  {
    icon: RiMapLine,
    color: '#00C853',
    title: 'Hyperlocal Mapping',
    desc: 'Real-time pollution heatmaps down to street level. Know the air quality before you step outside with interactive cluster maps.',
  },
  {
    icon: RiBarChartLine,
    color: '#7C3AED',
    title: '24-Hour Predictions',
    desc: 'AI-powered AQI forecasting with PM2.5, PM10, and trend analysis. Plan your day around air quality.',
  },
  {
    icon: RiAlertLine,
    color: '#FF6B35',
    title: 'Smart Alerts',
    desc: 'Hyperlocal notifications when pollution spikes near you. Personalized health advice based on your location and health profile.',
  },
  {
    icon: RiShieldLine,
    color: '#F59E0B',
    title: 'Intervention Simulator',
    desc: 'Officers simulate pollution reduction scenarios. See before/after AQI impact of any intervention before deployment.',
  },
  {
    icon: RiLeafLine,
    color: '#EC4899',
    title: 'Citizen Gamification',
    desc: 'Earn Eco Points, unlock badges, climb the leaderboard. Turn environmental action into a rewarding community experience.',
  },
];

const steps = [
  { step: '01', title: 'Spot Pollution', desc: 'Notice garbage burning, construction dust, or industrial emissions in your area.' },
  { step: '02', title: 'Snap & Submit', desc: 'Take a photo and submit a report. Our AI instantly analyzes the source and severity.' },
  { step: '03', title: 'AI Analysis', desc: 'Gemini Vision identifies pollution type, estimates AQI impact, and suggests actions.' },
  { step: '04', title: 'Authorities Act', desc: 'Municipal officers receive prioritized alerts and deploy intervention teams.' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, userProfile } = useAuthStore();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);

  const handleCTA = () => {
    if (isAuthenticated) {
      navigate(userProfile?.role === 'officer' ? '/officer/dashboard' : '/citizen/dashboard');
    } else {
      navigate('/register');
    }
  };

  return (
    <div className="min-h-screen" style={{ background: '#101828' }}>
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-dark border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <motion.div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => navigate('/')}
            whileHover={{ scale: 1.02 }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs"
              style={{ background: 'linear-gradient(135deg, #00E5FF, #00C853)', color: '#101828' }}
            >
              PV
            </div>
            <span className="font-bold text-lg" style={{ fontFamily: 'Space Grotesk' }}>
              Pura<span style={{ color: '#00E5FF' }}>Vayu</span>
            </span>
          </motion.div>

          <div className="hidden md:flex items-center gap-8 text-sm text-white/60">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how" className="hover:text-white transition-colors">How It Works</a>
            <a href="#stats" className="hover:text-white transition-colors">Impact</a>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <motion.button
                className="btn-primary px-5 py-2 rounded-xl text-sm"
                onClick={handleCTA}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Go to Dashboard
              </motion.button>
            ) : (
              <>
                <button
                  className="btn-ghost px-4 py-2 rounded-xl text-sm"
                  onClick={() => navigate('/login')}
                >
                  Login
                </button>
                <motion.button
                  className="btn-primary px-5 py-2 rounded-xl text-sm"
                  onClick={() => navigate('/register')}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Get Started Free
                </motion.button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">
        {/* Background orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute w-96 h-96 rounded-full blur-3xl"
            style={{ background: 'rgba(0, 229, 255, 0.08)', top: '10%', left: '10%' }}
            animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.6, 0.4] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div
            className="absolute w-80 h-80 rounded-full blur-3xl"
            style={{ background: 'rgba(0, 200, 83, 0.06)', top: '30%', right: '15%' }}
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 10, repeat: Infinity }}
          />
          <motion.div
            className="absolute w-64 h-64 rounded-full blur-3xl"
            style={{ background: 'rgba(124, 58, 237, 0.05)', bottom: '20%', left: '30%' }}
            animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 12, repeat: Infinity }}
          />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-8"
            style={{
              background: 'rgba(0, 229, 255, 0.08)',
              border: '1px solid rgba(0, 229, 255, 0.2)',
              color: '#00E5FF',
            }}
          >
            <RiWindLine size={16} />
            AI-Powered · Hyperlocal · Real-time
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#00C853' }} />
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight"
            style={{ fontFamily: 'Space Grotesk' }}
          >
            Breathe Cleaner.{' '}
            <span className="gradient-text">Report Smarter.</span>
            <br />Act Together.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-xl text-white/60 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            PuraVayu uses Gemini AI to turn citizen pollution reports into actionable insights
            for municipal authorities — reducing urban air pollution, one report at a time.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <motion.button
              className="btn-primary px-8 py-4 rounded-2xl text-base font-semibold flex items-center gap-2 w-full sm:w-auto"
              onClick={handleCTA}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              Start Reporting Free
              <RiArrowRightLine size={20} />
            </motion.button>

            <motion.button
              className="btn-ghost px-8 py-4 rounded-2xl text-base flex items-center gap-2 w-full sm:w-auto"
              onClick={() => navigate('/login')}
              whileHover={{ scale: 1.02 }}
            >
              <RiPlayLine size={18} />
              See Demo
            </motion.button>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex items-center justify-center gap-6 mt-12 text-sm text-white/40"
          >
            <div className="flex items-center gap-1.5">
              <RiCheckLine size={14} style={{ color: '#00C853' }} />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-1.5">
              <RiCheckLine size={14} style={{ color: '#00C853' }} />
              <span>Free for citizens</span>
            </div>
            <div className="flex items-center gap-1.5">
              <RiCheckLine size={14} style={{ color: '#00C853' }} />
              <span>GDPR compliant</span>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-6 h-10 rounded-full border border-white/20 flex items-start justify-center p-1.5">
            <motion.div
              className="w-1 h-2 rounded-full"
              style={{ background: '#00E5FF' }}
              animate={{ y: [0, 12, 0], opacity: [1, 0, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section id="stats" className="py-16 border-y border-white/5">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div
                  className="text-3xl font-bold mb-1"
                  style={{ fontFamily: 'Space Grotesk', color: '#00E5FF' }}
                >
                  {stat.value}
                </div>
                <div className="text-sm text-white/50">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk' }}>
            Everything you need to{' '}
            <span className="gradient-text">fight pollution</span>
          </h2>
          <p className="text-white/50 text-lg max-w-2xl mx-auto">
            From AI-powered image analysis to municipal intervention simulation — PuraVayu covers the full lifecycle of pollution management.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="glass-card p-6 card-hover"
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
                style={{ background: `${f.color}15`, border: `1px solid ${f.color}20` }}
              >
                <f.icon size={24} style={{ color: f.color }} />
              </div>
              <h3 className="font-semibold text-white mb-2" style={{ fontFamily: 'Space Grotesk' }}>
                {f.title}
              </h3>
              <p className="text-white/50 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-24 border-t border-white/5">
        <div className="max-w-5xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk' }}>
              How <span className="gradient-text">PuraVayu</span> Works
            </h2>
            <p className="text-white/50">Four simple steps from citizen report to municipal action</p>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-6 relative">
            <div
              className="hidden md:block absolute top-10 left-[12%] right-[12%] h-px"
              style={{ background: 'linear-gradient(90deg, transparent, #00E5FF40, #00C85340, transparent)' }}
            />
            {steps.map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="text-center relative"
              >
                <div
                  className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4 font-bold text-2xl"
                  style={{
                    background: 'rgba(0, 229, 255, 0.08)',
                    border: '1px solid rgba(0, 229, 255, 0.2)',
                    color: '#00E5FF',
                    fontFamily: 'Space Grotesk',
                  }}
                >
                  {step.step}
                </div>
                <h3 className="font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 max-w-4xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="glass-card p-12 relative overflow-hidden"
          style={{ background: 'rgba(0, 229, 255, 0.04)', border: '1px solid rgba(0, 229, 255, 0.15)' }}
        >
          <div
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: 'radial-gradient(circle at 50% 50%, #00E5FF 0%, transparent 70%)',
            }}
          />
          <h2 className="text-4xl font-bold text-white mb-4 relative" style={{ fontFamily: 'Space Grotesk' }}>
            Ready to make a difference?
          </h2>
          <p className="text-white/60 mb-8 text-lg relative">
            Join 12,000+ citizens already fighting air pollution with AI.
          </p>
          <motion.button
            className="btn-primary px-10 py-4 rounded-2xl text-base font-semibold inline-flex items-center gap-2 relative"
            onClick={handleCTA}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            {isAuthenticated ? 'Go to Dashboard' : 'Join PuraVayu Free'}
            <RiArrowRightLine size={20} />
          </motion.button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-white/40">
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center font-bold text-xs"
              style={{ background: 'linear-gradient(135deg, #00E5FF, #00C853)', color: '#101828' }}
            >
              PV
            </div>
            <span>PuraVayu © 2025. Built for Bharat.</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
