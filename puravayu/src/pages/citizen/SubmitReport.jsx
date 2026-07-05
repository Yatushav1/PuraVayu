import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  RiImageLine, RiMapPinLine, RiSendPlaneLine, RiBrainLine,
  RiCloseLine, RiCheckLine, RiAlertLine, RiUpload2Line,
  RiCameraLine, RiMicLine,
} from 'react-icons/ri';
const RiSendLine = RiSendPlaneLine;
const RiUploadLine = RiUpload2Line;
import { analyzeImage } from '../../services/geminiService';
import { createReport } from '../../services/reportService';
import useAuthStore from '../../store/authStore';
import { pollutionSources, getSeverityColor } from '../../data/dummyData';
import toast from 'react-hot-toast';

const steps = ['Upload & Location', 'AI Analysis', 'Review & Submit'];

export default function SubmitReport() {
  const { userProfile } = useAuthStore();
  const navigate = useNavigate();
  const fileRef = useRef();

  const [step, setStep] = useState(0);
  const [image, setImage] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [detecting, setDetecting] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return toast.error('Image must be under 10MB');
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setImage(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => setImage(ev.target.result);
      reader.readAsDataURL(file);
    }
  }, []);

  const getLocation = () => {
    setGettingLocation(true);
    navigator.geolocation?.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
          );
          const data = await res.json();
          setLocation(data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        } catch {
          setLocation(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        }
        setGettingLocation(false);
        toast.success('Location detected!');
      },
      () => {
        setGettingLocation(false);
        toast.error('Unable to get location. Please enter manually.');
      }
    );
  };

  const runAIAnalysis = async () => {
    if (!image) return toast.error('Please upload an image');
    if (!location) return toast.error('Please add location');

    setDetecting(true);
    setStep(1);

    try {
      const result = await analyzeImage(imageFile, location);
      setAiResult(result);
      setStep(2);
      toast.success('AI analysis complete!');
    } catch {
      toast.error('Analysis failed. Using fallback data.');
      setAiResult({
        pollutionSource: 'Unknown',
        confidenceScore: 70,
        severity: 'Medium',
        estimatedAQIImpact: 150,
        rootCause: 'Manual review required',
        recommendedAction: 'Officer will assess the report',
        citizenRecommendation: 'Stay indoors and monitor air quality',
        priorityLevel: 'Medium',
        tags: [],
      });
      setStep(2);
    } finally {
      setDetecting(false);
    }
  };

  const submitReport = async () => {
    setSubmitting(true);
    try {
      const reportData = {
        title: `${aiResult?.pollutionSource || 'Pollution'} reported at ${location.split(',')[0]}`,
        description,
        location: { address: location, lat: 28.6139, lng: 77.2090 },
        pollutionSource: aiResult?.pollutionSource || 'Unknown',
        severity: aiResult?.severity || 'Medium',
        estimatedAQI: aiResult?.estimatedAQIImpact || 100,
        confidenceScore: aiResult?.confidenceScore || 70,
        aiSummary: aiResult?.rootCause || '',
        rootCause: aiResult?.rootCause || '',
        recommendedAction: aiResult?.recommendedAction || '',
        citizenRecommendation: aiResult?.citizenRecommendation || '',
        priorityLevel: aiResult?.priorityLevel || 'Medium',
        tags: aiResult?.tags || [],
        reporterName: userProfile?.name || 'Anonymous',
        reporterId: userProfile?.uid || 'guest',
        ecoPoints: 50,
        area: location.split(',')[0],
      };

      await createReport(reportData, imageFile);
      toast.success('Report submitted! You earned 50 Eco Points 🌿');
      navigate('/citizen/my-reports');
    } catch {
      toast.error('Failed to submit. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const sevColor = getSeverityColor(aiResult?.severity);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>
          Submit Pollution Report
        </h2>
        <p className="text-white/50 text-sm mt-1">
          Upload a photo and let AI analyze the pollution source automatically
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-0">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center flex-1">
            <div className="flex flex-col items-center flex-1">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300"
                style={{
                  background: i < step ? '#00C853' : i === step ? 'linear-gradient(135deg, #00E5FF, #00C853)' : 'rgba(255,255,255,0.06)',
                  color: i <= step ? '#101828' : 'rgba(255,255,255,0.3)',
                }}
              >
                {i < step ? <RiCheckLine size={16} /> : i + 1}
              </div>
              <span className={`text-xs mt-1.5 font-medium hidden sm:block ${i === step ? 'text-white' : 'text-white/30'}`}>
                {s}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className="h-px flex-1 mx-2 transition-all duration-500"
                style={{ background: i < step ? '#00C853' : 'rgba(255,255,255,0.08)' }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step 0: Upload */}
      {step === 0 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
          {/* Image Upload */}
          <div className="glass-card p-5">
            <h3 className="font-semibold text-white text-sm mb-4 flex items-center gap-2">
              <RiImageLine style={{ color: '#00E5FF' }} />
              Upload Pollution Photo
            </h3>

            {image ? (
              <div className="relative rounded-xl overflow-hidden">
                <img src={image} alt="Uploaded" className="w-full h-56 object-cover" />
                <div
                  className="absolute inset-0"
                  style={{ background: 'linear-gradient(to top, rgba(16,24,40,0.8) 0%, transparent 60%)' }}
                />
                <button
                  className="absolute top-3 right-3 w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: 'rgba(16,24,40,0.8)', color: 'white' }}
                  onClick={() => { setImage(null); setImageFile(null); }}
                >
                  <RiCloseLine size={16} />
                </button>
                <div className="absolute bottom-3 left-3 text-xs text-white/60">
                  ✓ Image ready for AI analysis
                </div>
              </div>
            ) : (
              <div
                className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all"
                style={{ borderColor: 'rgba(0,229,255,0.2)', background: 'rgba(0,229,255,0.02)' }}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                onDragEnter={(e) => e.currentTarget.style.borderColor = 'rgba(0,229,255,0.5)'}
                onDragLeave={(e) => e.currentTarget.style.borderColor = 'rgba(0,229,255,0.2)'}
                onClick={() => fileRef.current?.click()}
              >
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3"
                  style={{ background: 'rgba(0,229,255,0.08)' }}
                >
                  <RiUploadLine size={28} style={{ color: '#00E5FF' }} />
                </div>
                <p className="text-white/60 text-sm mb-1">Drag & drop or click to upload</p>
                <p className="text-white/30 text-xs">JPG, PNG, WEBP up to 10MB</p>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} className="hidden" />
              </div>
            )}

            {/* Camera / Voice hints */}
            <div className="flex gap-2 mt-3">
              <button
                className="btn-ghost flex-1 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5"
                onClick={() => fileRef.current?.click()}
              >
                <RiCameraLine size={14} /> Use Camera
              </button>
              <button className="btn-ghost flex-1 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5">
                <RiMicLine size={14} /> Voice Note
              </button>
            </div>
          </div>

          {/* Location */}
          <div className="glass-card p-5">
            <h3 className="font-semibold text-white text-sm mb-4 flex items-center gap-2">
              <RiMapPinLine style={{ color: '#00C853' }} />
              Location
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter area, street, or landmark"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="input-field flex-1"
              />
              <button
                className="btn-ghost px-4 rounded-xl text-xs whitespace-nowrap flex items-center gap-1.5"
                onClick={getLocation}
                disabled={gettingLocation}
              >
                {gettingLocation ? (
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <RiMapPinLine size={14} /> Detect
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="glass-card p-5">
            <h3 className="font-semibold text-white text-sm mb-4">Additional Description (Optional)</h3>
            <textarea
              placeholder="Describe what you see, how long it's been happening, any relevant details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field resize-none"
              rows={3}
            />
          </div>

          <motion.button
            className="btn-primary w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2"
            onClick={runAIAnalysis}
            disabled={!image || !location}
            style={{ opacity: !image || !location ? 0.5 : 1 }}
            whileHover={{ scale: image && location ? 1.01 : 1 }}
            whileTap={{ scale: image && location ? 0.99 : 1 }}
          >
            <RiBrainLine size={20} />
            Analyze with AI
          </motion.button>
        </motion.div>
      )}

      {/* Step 1: Analyzing */}
      {step === 1 && detecting && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card p-12 text-center"
        >
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6" style={{ background: 'rgba(0,229,255,0.1)' }}>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            >
              <RiBrainLine size={36} style={{ color: '#00E5FF' }} />
            </motion.div>
          </div>
          <h3 className="text-xl font-bold text-white mb-2" style={{ fontFamily: 'Space Grotesk' }}>
            Gemini AI Analyzing...
          </h3>
          <p className="text-white/50 text-sm mb-6">Detecting pollution source, severity, and impact</p>
          <div className="space-y-2 max-w-xs mx-auto">
            {['Identifying pollution source', 'Estimating AQI impact', 'Analyzing root cause', 'Generating recommendations'].map((t, i) => (
              <motion.div
                key={t}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.4 }}
                className="flex items-center gap-2 text-sm text-white/50"
              >
                <motion.div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: '#00E5FF' }}
                  animate={{ scale: [1, 1.5, 1] }}
                  transition={{ duration: 1, repeat: Infinity, delay: i * 0.4 }}
                />
                {t}
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Step 2: Results */}
      {step === 2 && aiResult && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
          {/* AI Result Card */}
          <div
            className="glass-card p-5"
            style={{ background: 'rgba(0,229,255,0.03)', border: '1px solid rgba(0,229,255,0.15)' }}
          >
            <div className="flex items-center gap-2 mb-4">
              <RiBrainLine style={{ color: '#00E5FF' }} size={18} />
              <h3 className="font-semibold text-white text-sm">AI Analysis Results</h3>
              <span
                className="ml-auto text-xs px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}
              >
                {aiResult.confidenceScore}% confidence
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.04)' }}>
                <div className="text-xs text-white/40 mb-1">Pollution Source</div>
                <div className="text-sm font-semibold text-white">{aiResult.pollutionSource}</div>
              </div>
              <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.04)' }}>
                <div className="text-xs text-white/40 mb-1">Severity</div>
                <div className="text-sm font-semibold" style={{ color: sevColor }}>{aiResult.severity}</div>
              </div>
              <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.04)' }}>
                <div className="text-xs text-white/40 mb-1">Estimated AQI Impact</div>
                <div className="text-sm font-semibold" style={{ color: '#FF6B35' }}>+{aiResult.estimatedAQIImpact}</div>
              </div>
              <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.04)' }}>
                <div className="text-xs text-white/40 mb-1">Priority</div>
                <div className="text-sm font-semibold" style={{ color: '#FFB300' }}>{aiResult.priorityLevel}</div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.04)' }}>
                <div className="text-xs text-white/40 mb-1.5">Root Cause Analysis</div>
                <div className="text-sm text-white/80 leading-relaxed">{aiResult.rootCause}</div>
              </div>
              <div className="rounded-xl p-3" style={{ background: 'rgba(0,200,83,0.05)', border: '1px solid rgba(0,200,83,0.1)' }}>
                <div className="text-xs mb-1.5" style={{ color: '#00C853' }}>Your Recommendation</div>
                <div className="text-sm text-white/80 leading-relaxed">{aiResult.citizenRecommendation}</div>
              </div>
            </div>

            {aiResult.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {aiResult.tags.map(tag => (
                  <span
                    key={tag}
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{ background: 'rgba(0,229,255,0.06)', color: 'rgba(0,229,255,0.7)', border: '1px solid rgba(0,229,255,0.1)' }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Preview */}
          <div className="glass-card p-5">
            <h3 className="font-semibold text-white text-sm mb-3">Report Preview</h3>
            <div className="flex gap-4">
              {image && (
                <img src={image} alt="Report" className="w-24 h-20 object-cover rounded-xl flex-shrink-0" />
              )}
              <div className="min-w-0">
                <div className="font-medium text-white text-sm mb-1 line-clamp-2">
                  {aiResult.pollutionSource} reported at {location.split(',')[0]}
                </div>
                <div className="text-xs text-white/50 flex items-center gap-1">
                  <RiMapPinLine size={12} /> {location}
                </div>
                {description && (
                  <div className="text-xs text-white/40 mt-1 line-clamp-2">{description}</div>
                )}
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3">
            <button
              className="btn-ghost px-6 py-3.5 rounded-xl text-sm"
              onClick={() => { setStep(0); setAiResult(null); }}
            >
              Re-analyze
            </button>
            <motion.button
              className="btn-primary flex-1 py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2"
              onClick={submitReport}
              disabled={submitting}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <RiSendLine size={18} />
                  Submit Report (+50 pts)
                </>
              )}
            </motion.button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
