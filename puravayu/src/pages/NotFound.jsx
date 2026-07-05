import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#101828' }}>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="text-8xl font-bold gradient-text mb-4" style={{ fontFamily: 'Space Grotesk' }}>404</div>
        <h2 className="text-2xl font-bold text-white mb-2">Page Not Found</h2>
        <p className="text-white/50 mb-8">The page you're looking for doesn't exist.</p>
        <button
          className="btn-primary px-6 py-3 rounded-xl font-semibold"
          onClick={() => navigate('/')}
        >
          Go Home
        </button>
      </motion.div>
    </div>
  );
}
