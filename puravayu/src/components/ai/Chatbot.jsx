import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RiRobotLine, RiCloseLine, RiUserLine } from 'react-icons/ri';
import { RiSendPlaneLine as RiSendLine } from 'react-icons/ri';
import { getChatResponse } from '../../services/geminiService';
import useAuthStore from '../../store/authStore';
import useAppStore from '../../store/appStore';

const INITIAL_MESSAGES = [
  {
    id: 'init',
    role: 'assistant',
    content: '👋 Hi! I\'m **PuraVayu AI**, your air quality assistant.\n\nI can help you with:\n• Current AQI and pollution data\n• Health advice for your area\n• How to report pollution\n• Government environmental schemes\n• Tips to reduce exposure\n\nWhat would you like to know?',
    timestamp: new Date(),
  }
];

function MessageContent({ content }) {
  const parts = content.split(/(\*\*.*?\*\*)/g);
  return (
    <span className="leading-relaxed">
      {parts.map((part, i) =>
        part.startsWith('**') && part.endsWith('**')
          ? <strong key={i}>{part.slice(2, -2)}</strong>
          : part.split('\n').map((line, j) => (
              <span key={`${i}-${j}`}>
                {j > 0 && <br />}
                {line}
              </span>
            ))
      )}
    </span>
  );
}

export default function Chatbot() {
  const { isAuthenticated } = useAuthStore();
  const { chatOpen, setChatOpen } = useAppStore();
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (chatOpen) inputRef.current?.focus();
  }, [chatOpen]);

  if (!isAuthenticated) return null;

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg = { id: Date.now(), role: 'user', content: input.trim(), timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await getChatResponse(input.trim(), {});
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      }]);
    } catch {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      }]);
    } finally {
      setLoading(false);
    }
  };

  const quickReplies = ['What is the current AQI?', 'How do I submit a report?', 'Health tips for today'];

  return (
    <>
      {/* Toggle button */}
      <AnimatePresence>
        {!chatOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed bottom-6 right-6 w-14 h-14 rounded-2xl flex items-center justify-center z-50 neon-glow"
            style={{ background: 'linear-gradient(135deg, #00E5FF, #00C853)' }}
            onClick={() => setChatOpen(true)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <RiRobotLine size={24} style={{ color: '#101828' }} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed bottom-6 right-6 w-80 h-[520px] flex flex-col z-50 rounded-2xl overflow-hidden"
            style={{
              background: 'rgba(22, 32, 48, 0.97)',
              border: '1px solid rgba(0, 229, 255, 0.15)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.6), 0 0 40px rgba(0,229,255,0.08)',
              backdropFilter: 'blur(30px)',
            }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b border-white/5">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #00E5FF, #00C853)' }}
              >
                <RiRobotLine size={18} style={{ color: '#101828' }} />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">PuraVayu AI</div>
                <div className="text-xs text-white/40 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  Powered by Gemini
                </div>
              </div>
              <button
                className="ml-auto w-7 h-7 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/5"
                onClick={() => setChatOpen(false)}
              >
                <RiCloseLine size={16} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div
                    className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{
                      background: msg.role === 'user'
                        ? 'linear-gradient(135deg, #00E5FF30, #00C85330)'
                        : 'linear-gradient(135deg, #00E5FF20, #00C85320)',
                    }}
                  >
                    {msg.role === 'user'
                      ? <RiUserLine size={12} style={{ color: '#00E5FF' }} />
                      : <RiRobotLine size={12} style={{ color: '#00C853' }} />
                    }
                  </div>
                  <div
                    className="max-w-[85%] px-3 py-2 rounded-xl text-xs"
                    style={{
                      background: msg.role === 'user'
                        ? 'rgba(0, 229, 255, 0.12)'
                        : 'rgba(255, 255, 255, 0.05)',
                      color: 'rgba(255, 255, 255, 0.85)',
                      borderRadius: msg.role === 'user' ? '12px 4px 12px 12px' : '4px 12px 12px 12px',
                    }}
                  >
                    <MessageContent content={msg.content} />
                  </div>
                </motion.div>
              ))}

              {loading && (
                <div className="flex gap-2">
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'rgba(0,200,83,0.15)' }}>
                    <RiRobotLine size={12} style={{ color: '#00C853' }} />
                  </div>
                  <div className="px-3 py-2 rounded-xl text-xs" style={{ background: 'rgba(255,255,255,0.05)' }}>
                    <div className="flex gap-1">
                      {[0,1,2].map(i => (
                        <motion.div
                          key={i}
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ background: '#00E5FF' }}
                          animate={{ y: [0, -4, 0] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick replies */}
            {messages.length === 1 && (
              <div className="px-3 pb-2 flex flex-wrap gap-1.5">
                {quickReplies.map(q => (
                  <button
                    key={q}
                    className="text-xs px-2.5 py-1.5 rounded-lg transition-all"
                    style={{ background: 'rgba(0,229,255,0.06)', color: 'rgba(0,229,255,0.7)', border: '1px solid rgba(0,229,255,0.1)' }}
                    onClick={() => { setInput(q); inputRef.current?.focus(); }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="p-3 border-t border-white/5">
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Ask about air quality..."
                  className="flex-1 bg-white/5 border border-white/8 rounded-xl px-3 py-2 text-xs text-white placeholder-white/25 outline-none focus:border-cyan-500/30"
                />
                <button
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all"
                  style={{
                    background: input.trim() ? 'linear-gradient(135deg, #00E5FF, #00C853)' : 'rgba(255,255,255,0.05)',
                    cursor: input.trim() ? 'pointer' : 'not-allowed',
                  }}
                  onClick={sendMessage}
                  disabled={!input.trim() || loading}
                >
                  <RiSendLine size={14} style={{ color: input.trim() ? '#101828' : 'rgba(255,255,255,0.2)' }} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
