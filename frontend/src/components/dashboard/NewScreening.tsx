import React, { useState, useRef } from 'react';
import { useDashboard, type Screening } from './dashboardState';
import { 
  Upload, 
  RefreshCw, 
  Trash2, 
  Cpu, 
  ArrowLeft, 
  CheckCircle, 
  XCircle, 
  Printer, 
  Download, 
  Maximize2, 
  ZoomIn, 
  ZoomOut, 
  Sparkles, 
  ShieldCheck, 
  AlertTriangle,
  FileDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Custom Eye Retinal Fundus & Heatmap SVG generators to run offline, fast, and gorgeous.
const RetinaFundusSVG: React.FC<{ heatmap?: boolean }> = ({ heatmap = false }) => {
  return (
    <svg viewBox="0 0 400 400" className="w-full h-full rounded-full bg-[#1a0f08] border-4 border-amber-950/20 shadow-inner">
      {/* Retinal base tissue glow */}
      <radialGradient id="tissue" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#d35400" />
        <stop offset="70%" stopColor="#a04000" />
        <stop offset="100%" stopColor="#5e1d00" />
      </radialGradient>
      <circle cx="200" cy="200" r="190" fill="url(#tissue)" />

      {/* Optic Disc */}
      <radialGradient id="opticDisc" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fef5d1" />
        <stop offset="60%" stopColor="#f39c12" />
        <stop offset="100%" stopColor="#a04000" stopOpacity="0" />
      </radialGradient>
      <circle cx="110" cy="200" r="30" fill="url(#opticDisc)" opacity="0.85" />
      <circle cx="110" cy="200" r="10" fill="#fef9e7" opacity="0.9" />

      {/* Macula */}
      <circle cx="260" cy="200" r="22" fill="#5e1d00" opacity="0.5" />
      <circle cx="260" cy="200" r="8" fill="#3a1300" opacity="0.6" />

      {/* Major Blood Vessels */}
      <g stroke="#900c3f" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.75">
        {/* Branch 1 */}
        <path d="M 110 200 C 130 190, 160 170, 180 140 C 190 120, 220 110, 250 100" />
        <path d="M 180 140 C 185 150, 195 160, 205 165" strokeWidth="1.5" />
        <path d="M 220 110 C 230 120, 240 122, 250 125" strokeWidth="1.5" />
        
        {/* Branch 2 */}
        <path d="M 110 200 C 120 215, 140 230, 170 250 C 190 260, 210 280, 230 310" />
        <path d="M 170 250 C 180 240, 190 235, 200 232" strokeWidth="1.5" />

        {/* Branch 3 */}
        <path d="M 110 200 C 90 180, 80 160, 60 140 C 50 130, 35 125, 20 120" />
        {/* Branch 4 */}
        <path d="M 110 200 C 95 210, 85 230, 70 260 C 60 280, 45 300, 30 310" />
      </g>

      {/* Fine capillaries (vascular grid) */}
      <g stroke="#c70039" strokeWidth="1" fill="none" strokeLinecap="round" opacity="0.5">
        <path d="M 260 200 C 270 190, 280 195, 290 190" />
        <path d="M 260 200 C 250 205, 245 210, 240 215" />
        <path d="M 260 200 C 265 210, 270 220, 280 225" />
        <path d="M 110 200 C 100 200, 95 195, 80 192" />
        {/* DR Microaneurysms dots */}
        <circle cx="210" cy="150" r="1.5" fill="#f1c40f" opacity="0.9" />
        <circle cx="230" cy="120" r="2" fill="#c70039" />
        <circle cx="160" cy="230" r="1.5" fill="#c70039" />
        <circle cx="180" cy="260" r="2.5" fill="#f1c40f" opacity="0.8" />
        <circle cx="280" cy="240" r="1.8" fill="#c70039" />
        <circle cx="245" cy="170" r="2" fill="#c70039" />
      </g>

      {/* Heatmap overlay for Grad-CAM */}
      {heatmap && (
        <g opacity="0.75" style={{ mixBlendMode: 'color-dodge' }}>
          {/* Main Hotspot 1 (Vascular changes) */}
          <radialGradient id="hotspot1" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff0000" stopOpacity="0.85" />
            <stop offset="40%" stopColor="#ff9f00" stopOpacity="0.6" />
            <stop offset="70%" stopColor="#ffff00" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <circle cx="190" cy="145" r="55" fill="url(#hotspot1)" />

          {/* Hotspot 2 */}
          <radialGradient id="hotspot2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff0000" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#ff9f00" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <circle cx="250" cy="230" r="45" fill="url(#hotspot2)" />

          {/* Cooler zones */}
          <radialGradient id="coolspot" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00ffcc" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <circle cx="130" cy="220" r="60" fill="url(#coolspot)" />
        </g>
      )}
    </svg>
  );
};

export const NewScreening: React.FC = () => {
  const { addScreening } = useDashboard();

  // Workflow phases
  const [phase, setPhase] = useState<'form' | 'scanning' | 'result'>('form');

  // Upload state
  const [dragActive, setDragActive] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [patientId, setPatientId] = useState(`RS-${Math.floor(1000 + Math.random() * 9000)}`);
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [eye, setEye] = useState<'Left' | 'Right'>('Right');
  const [doctorNotes, setDoctorNotes] = useState('');

  // Scanning simulation telemetry
  const [scanProgress, setScanProgress] = useState(0);
  const [scanConsoleLog, setScanConsoleLog] = useState<string[]>([]);

  // Result view interactive parameters
  const [sliderVal, setSliderVal] = useState(50);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [hasSaved, setHasSaved] = useState(false);
  const [decision, setDecision] = useState<'accepted' | 'rejected' | null>(null);

  // Hardcoded simulated prediction result matching the patient details
  const mockPrediction: Omit<Screening, 'id' | 'date'> = {
    patientId: patientId,
    patientName: fullName || 'Anonymous Patient',
    age: parseInt(age) || 45,
    gender: gender,
    eye: eye,
    prediction: 'Severe',
    confidence: 93.8,
    status: 'Pending Review',
    doctorNotes: doctorNotes,
    findings: [
      'High density of microaneurysms near macular margin',
      'Extensive cotton wool spots in inferior-temporal quadrant',
      'Preretinal bleeding risk due to high intraretinal microvascular abnormalities (IRMA)'
    ],
    lesions: ['Hard Exudates', 'Microaneurysms', 'IRMA', 'Cotton Wool Spots'],
    suggestedAction: 'Refer to Vitreoretinal Specialist. Laser photocoagulation recommended within 14 days.',
    aiNotes: 'Vascular map indicates high-risk Diabetic Retinopathy features. Model recommends urgent referral.',
    probabilityScores: {
      'No DR': 0.5,
      'Mild': 1.8,
      'Moderate': 3.9,
      'Severe': 93.8,
      'Proliferative': 4.5
    }
  };

  // Drag and Drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImagePreview(event.target?.result as string);
      };
      reader.readAsDataURL(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImagePreview(event.target?.result as string);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleChooseFile = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
  };

  // Run AI Scanner Animation
  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePreview) return;

    setPhase('scanning');
    setScanProgress(0);
    setScanConsoleLog(['Initializing deep neural weights...', 'Image resolution: 2048 x 2048 px (RGB)', 'Optimizing fundus lighting ratios...']);

    const telemetryLogs = [
      'Segmenting vascular structures...',
      'Mapping optic disc boundaries...',
      'Analyzing macular thickness profiles...',
      'Detecting hard exudate regions...',
      'Counting localized microaneurysms...',
      'Computing probability metrics (Softmax)...',
      'Grad-CAM localization heatmap computed.',
      'Analysis compilation finished.'
    ];

    const timer = setInterval(() => {
      setScanProgress(prev => {
        const next = prev + 1;
        
        // Push log lines dynamically
        if (next === 20) setScanConsoleLog(l => [...l, telemetryLogs[0], telemetryLogs[1]]);
        if (next === 40) setScanConsoleLog(l => [...l, telemetryLogs[2], telemetryLogs[3]]);
        if (next === 60) setScanConsoleLog(l => [...l, telemetryLogs[4]]);
        if (next === 80) setScanConsoleLog(l => [...l, telemetryLogs[5], telemetryLogs[6]]);
        if (next === 95) setScanConsoleLog(l => [...l, telemetryLogs[7]]);

        if (next >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            setPhase('result');
          }, 600);
          return 100;
        }
        return next;
      });
    }, 40);
  };

  const handleSaveReport = () => {
    const combinedNotes = `${doctorNotes}\n\nClinical Decision Notes: ${clinicalNotes}`;
    addScreening({
      ...mockPrediction,
      doctorNotes: combinedNotes,
      status: decision === 'accepted' ? 'Completed' : decision === 'rejected' ? 'Rejected' : 'Pending Review'
    });
    setHasSaved(true);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="h-full">
      {/* 1. FORM & UPLOADER WORKSPACE */}
      {phase === 'form' && (
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight">New Diagnostic Screening</h1>
            <p className="text-sm text-brand-textSecondary mt-1">Upload fundus ocular photography to perform automated CNN-based Diabetic Retinopathy screening.</p>
          </div>

          <form onSubmit={handleAnalyze} className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* Left Column: Drag & Drop Uploader */}
            <div className="flex flex-col gap-6">
              <div 
                onDragEnter={handleDrag} 
                onDragOver={handleDrag} 
                onDragLeave={handleDrag} 
                onDrop={handleDrop}
                className={`glass border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center h-[340px] transition-all relative ${
                  dragActive ? 'border-brand-cyan bg-brand-cyan/5' : 'border-white/10 hover:border-white/20'
                }`}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="image/*" 
                  className="hidden" 
                />

                {imagePreview ? (
                  <div className="absolute inset-0 p-4 flex flex-col items-center justify-center">
                    <div className="relative w-56 h-56 rounded-full overflow-hidden border border-white/10 shadow-lg">
                      <img src={imagePreview} alt="Ocular preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/10 backdrop-blur-[1px] flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={handleChooseFile}
                          className="p-2 rounded-full bg-black/60 border border-white/20 text-white hover:text-brand-cyan transition-colors"
                        >
                          <RefreshCw size={16} />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 mt-4">
                      <span className="text-xs text-brand-textSecondary">Fundus Image Loaded</span>
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="text-xs text-brand-danger hover:underline flex items-center gap-1"
                      >
                        <Trash2 size={12} /> Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-4 text-brand-cyan shadow-lg shadow-black/10">
                      <Upload size={22} className="animate-bounce" />
                    </div>
                    <h3 className="text-sm font-semibold text-white">Upload Retinal Photography</h3>
                    <p className="text-xs text-brand-textSecondary mt-2 max-w-[280px]">
                      Drag and drop your high-resolution fundus scan, or <span className="text-brand-cyan cursor-pointer hover:underline" onClick={handleChooseFile}>browse local files</span>.
                    </p>
                    <span className="text-[10px] text-brand-textSecondary/50 mt-4">Supports PNG, JPG up to 15MB</span>
                  </div>
                )}
              </div>

              {/* Patient Intake ID generator / modifier */}
              <div className="glass p-5 rounded-2xl space-y-4">
                <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Diagnostic ID</h4>
                <div className="flex gap-3">
                  <input
                    type="text"
                    required
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    placeholder="Patient ID (e.g. RS-4012)"
                    className="flex-1 h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white placeholder-brand-textSecondary focus:outline-none focus:border-brand-blue/50 focus:bg-white/[0.08] transition-all font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setPatientId(`RS-${Math.floor(1000 + Math.random() * 9000)}`)}
                    className="h-10 px-3.5 border border-white/10 rounded-xl text-xs text-brand-textSecondary hover:text-white hover:bg-white/5 transition-all"
                  >
                    Generate
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Patient Information */}
            <div className="flex flex-col gap-6">
              <div className="glass p-6 rounded-2xl space-y-4">
                <h4 className="text-xs font-semibold text-white uppercase tracking-wider pb-2 border-b border-white/5">Patient Demographics</h4>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] text-brand-textSecondary block mb-1.5 font-medium">Full Name</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white placeholder-brand-textSecondary focus:outline-none focus:border-brand-blue/50 focus:bg-white/[0.08] transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] text-brand-textSecondary block mb-1.5 font-medium">Age (Years)</label>
                      <input
                        type="number"
                        required
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        placeholder="e.g. 54"
                        className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white placeholder-brand-textSecondary focus:outline-none focus:border-brand-blue/50 focus:bg-white/[0.08] transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-brand-textSecondary block mb-1.5 font-medium">Gender</label>
                      <select
                        value={gender}
                        onChange={(e: any) => setGender(e.target.value)}
                        className="w-full h-10 rounded-xl bg-brand-secondaryBg border border-brand-textSecondary/15 px-3 text-xs text-brand-textPrimary focus:outline-none focus:border-brand-blue/50 transition-all"
                      >
                        <option value="Male" className="bg-brand-secondaryBg text-brand-textPrimary">Male</option>
                        <option value="Female" className="bg-brand-secondaryBg text-brand-textPrimary">Female</option>
                        <option value="Other" className="bg-brand-secondaryBg text-brand-textPrimary">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] text-brand-textSecondary block mb-1.5 font-medium">Target Ocular Eye</label>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setEye('Left')}
                          className={`flex-1 h-10 rounded-xl text-xs font-semibold border transition-all ${
                            eye === 'Left' 
                              ? 'bg-brand-blue/10 border-brand-blue text-brand-textPrimary shadow-sm' 
                              : 'bg-brand-secondaryBg/40 border-brand-textSecondary/15 text-brand-textSecondary hover:text-brand-textPrimary'
                          }`}
                        >
                          OS (Left Eye)
                        </button>
                        <button
                          type="button"
                          onClick={() => setEye('Right')}
                          className={`flex-1 h-10 rounded-xl text-xs font-semibold border transition-all ${
                            eye === 'Right' 
                              ? 'bg-brand-blue/10 border-brand-blue text-brand-textPrimary shadow-sm' 
                              : 'bg-brand-secondaryBg/40 border-brand-textSecondary/15 text-brand-textSecondary hover:text-brand-textPrimary'
                          }`}
                        >
                          OD (Right Eye)
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-col justify-end">
                      <span className="text-[10px] text-brand-textSecondary leading-normal">
                        Ocular designation refers to the patient eye currently examined. Left Eye (Oculus Sinister) / Right Eye (Oculus Dexter).
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] text-brand-textSecondary block mb-1.5 font-medium">Doctor Clinical Notes</label>
                    <textarea
                      rows={3}
                      value={doctorNotes}
                      onChange={(e) => setDoctorNotes(e.target.value)}
                      placeholder="Add patient background context or concerns..."
                      className="w-full rounded-xl bg-white/5 border border-white/10 p-3 text-xs text-white placeholder-brand-textSecondary focus:outline-none focus:border-brand-blue/50 focus:bg-white/[0.08] transition-all resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Submit CTA Button */}
              <button
                type="submit"
                disabled={!imagePreview}
                className={`w-full flex items-center justify-center gap-2 h-12 rounded-full font-semibold text-xs tracking-wide shadow-xl transition-all ${
                  imagePreview 
                    ? 'bg-gradient-to-r from-brand-blue to-brand-cyan hover:from-brand-blue/90 hover:to-brand-cyan/90 text-white shadow-brand-blue/20 hover:scale-[1.01] active:scale-[0.99] cursor-pointer' 
                    : 'bg-white/5 border border-white/10 text-brand-textSecondary cursor-not-allowed'
                }`}
              >
                <Cpu size={16} /> Analyze Retina Fundus
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 2. SCANNING SIMULATION PAGE */}
      {phase === 'scanning' && (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-180px)] py-12 relative">
          <div className="max-w-md w-full text-center space-y-8 relative z-10">
            {/* Hologram Scanner Area */}
            <div className="relative w-64 h-64 mx-auto rounded-full overflow-hidden border border-brand-cyan/30 bg-[#100b08] shadow-2xl shadow-brand-cyan/15 flex items-center justify-center">
              {/* Fundus Background */}
              <RetinaFundusSVG />
              
              {/* Scan Laser sweeping bar */}
              <motion.div
                animate={{ top: ['0%', '98%', '0%'] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-brand-cyan to-transparent shadow-[0_0_12px_rgba(6,182,212,0.8)] z-20 pointer-events-none"
              />
              {/* Mesh Overlay */}
              <div className="absolute inset-0 bg-grid-pattern opacity-15 pointer-events-none" />
            </div>

            {/* Title & Telemetry */}
            <div>
              <h2 className="text-xl font-display font-bold text-white flex items-center justify-center gap-2">
                <Sparkles className="text-brand-cyan animate-pulse" size={18} /> RetinaSight AI Analysis
              </h2>
              <p className="text-xs text-brand-textSecondary mt-1">Deploying convolutional networks & segmentation models</p>
            </div>

            {/* Circular Progress bar and Numeric Indicator */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-brand-textSecondary px-1 font-mono">
                <span>CONVOLUTION MATRIX</span>
                <span className="text-brand-cyan">{scanProgress}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-brand-blue to-brand-cyan rounded-full transition-all" style={{ width: `${scanProgress}%` }} />
              </div>
            </div>

            {/* Scanning Logging console */}
            <div className="glass bg-[#03060c]/60 p-4 rounded-xl text-left border border-white/5 font-mono text-[9px] text-[#A0AEC0] h-32 overflow-y-auto space-y-1.5 shadow-inner">
              {scanConsoleLog.map((log, idx) => (
                <div key={idx} className="flex gap-2 items-start leading-normal">
                  <span className="text-brand-cyan font-bold select-none">&gt;&gt;</span>
                  <span className="text-slate-300">{log}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. DIAGNOSTIC RESULTS WORKSPACE */}
      {phase === 'result' && (
        <div className="space-y-8">
          {/* Header Action toolbar */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <button
              onClick={() => {
                setPhase('form');
                setImagePreview(null);
                setHasSaved(false);
                setDecision(null);
                setClinicalNotes('');
              }}
              className="flex items-center gap-1.5 text-xs text-brand-textSecondary hover:text-white transition-colors"
            >
              <ArrowLeft size={14} /> Back to Screening
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs text-brand-textSecondary">Diagnostic Result Complete</span>
              <span className="h-2 w-2 rounded-full bg-brand-success shadow-lg shadow-brand-success/50 animate-pulse" />
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            {/* Left Side: Large AI Result & Interactive comparison slider */}
            <div className="xl:col-span-8 space-y-6">
              
              {/* Primary AI metrics overview */}
              <div className="glass p-6 rounded-2xl relative overflow-hidden border border-brand-cyan/20 bg-gradient-to-r from-brand-cyan/[0.02] to-transparent shadow-xl">
                <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-brand-purple/5 blur-2xl pointer-events-none" />
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] text-brand-cyan uppercase tracking-wider font-semibold font-mono">RetinaSight Classification</span>
                    <h2 className="text-2xl font-display font-bold text-white leading-tight">
                      {mockPrediction.prediction} Diabetic Retinopathy (DR)
                    </h2>
                    <p className="text-xs text-brand-textSecondary mt-0.5">Identified in the right eye (OD) of patient {mockPrediction.patientName}</p>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">AI Confidence</span>
                      <span className="text-3xl font-display font-bold text-brand-cyan">{mockPrediction.confidence}%</span>
                    </div>
                    <div className="text-right pl-6 border-l border-white/10">
                      <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">Risk Level</span>
                      <span className="text-lg font-bold text-brand-danger flex items-center gap-1.5 mt-1">
                        <AlertTriangle size={16} /> Urgent
                      </span>
                    </div>
                  </div>
                </div>

                {/* Sub Telemetry details */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-4 border-t border-white/5 text-[10px] text-brand-textSecondary">
                  <div>
                    <span className="block text-brand-textSecondary/70">Model Version</span>
                    <span className="font-mono text-white/90 font-medium">RetinaVision v2.4.1</span>
                  </div>
                  <div>
                    <span className="block text-brand-textSecondary/70">Execution Speed</span>
                    <span className="font-mono text-white/90 font-medium">1.4 seconds</span>
                  </div>
                  <div>
                    <span className="block text-brand-textSecondary/70">Precision Rate</span>
                    <span className="font-mono text-white/90 font-medium">98.4% ROC-AUC</span>
                  </div>
                  <div>
                    <span className="block text-brand-textSecondary/70">Scan Frame</span>
                    <span className="font-mono text-white/90 font-medium">Ocular-OD-4K</span>
                  </div>
                </div>
              </div>

              {/* Grad-CAM Heatmap slider visualizer */}
              <div className="glass p-6 rounded-2xl flex flex-col gap-4 shadow-lg">
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <div>
                    <h4 className="text-sm font-semibold text-white">Grad-CAM Spatial Overlay</h4>
                    <p className="text-[11px] text-brand-textSecondary mt-0.5">Drag slider to compare raw fundus photography with CNN heatmap focus area</p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setZoom(prev => Math.max(1, prev - 0.2))}
                      className="p-1.5 rounded-lg border border-white/5 bg-white/5 text-brand-textSecondary hover:text-white"
                    >
                      <ZoomOut size={14} />
                    </button>
                    <button 
                      onClick={() => setZoom(prev => Math.min(2.5, prev + 0.2))}
                      className="p-1.5 rounded-lg border border-white/5 bg-white/5 text-brand-textSecondary hover:text-white"
                    >
                      <ZoomIn size={14} />
                    </button>
                    <button 
                      onClick={() => setIsFullscreen(true)}
                      className="p-1.5 rounded-lg border border-white/5 bg-white/5 text-brand-textSecondary hover:text-white"
                    >
                      <Maximize2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Slider Interactive Window */}
                <div className="relative w-full max-w-lg mx-auto aspect-square rounded-2xl overflow-hidden border border-white/10 bg-black/40 flex items-center justify-center">
                  <div 
                    className="w-[90%] h-[90%] select-none transition-transform"
                    style={{ transform: `scale(${zoom})` }}
                  >
                    {/* Underlying Fundus Scan (Always full opacity) */}
                    <div className="absolute inset-0 z-10 flex items-center justify-center p-4">
                      <RetinaFundusSVG />
                    </div>

                    {/* Clipping Heatmap (Overlaid, width based on slider) */}
                    <div 
                      className="absolute inset-0 z-20 flex items-center justify-center p-4 overflow-hidden pointer-events-none"
                      style={{ clipPath: `inset(0 ${100 - sliderVal}% 0 0)` }}
                    >
                      <RetinaFundusSVG heatmap={true} />
                    </div>
                  </div>

                  {/* Horizontal slider input */}
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={sliderVal}
                    onChange={(e) => setSliderVal(parseInt(e.target.value))}
                    className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[80%] h-1 bg-white/20 rounded-full appearance-none outline-none z-30 cursor-pointer accent-brand-cyan"
                  />
                  
                  {/* Badge Indicators overlay */}
                  <div className="absolute top-4 left-4 z-30 bg-black/60 border border-white/10 rounded-md px-2 py-0.5 text-[9px] font-mono text-brand-textSecondary">
                    Fundus Scan
                  </div>
                  <div className="absolute top-4 right-4 z-30 bg-brand-cyan/25 border border-brand-cyan/20 rounded-md px-2 py-0.5 text-[9px] font-mono text-brand-cyan">
                    Grad-CAM
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side: Disease Probability, Clinician summary & decision buttons */}
            <div className="xl:col-span-4 space-y-6">
              
              {/* Probability score charts */}
              <div className="glass p-5 rounded-2xl space-y-4 shadow-lg">
                <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Neural Stage Probability</h4>
                
                <div className="space-y-3">
                  {Object.entries(mockPrediction.probabilityScores).map(([stage, score]) => {
                    const isDetected = stage === mockPrediction.prediction;
                    return (
                      <div key={stage} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span className={isDetected ? 'text-white font-semibold' : 'text-brand-textSecondary'}>{stage}</span>
                          <span className={isDetected ? 'text-brand-cyan font-semibold font-mono' : 'text-brand-textSecondary/80 font-mono'}>
                            {score}%
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${score}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                            className={`h-full rounded-full ${
                              isDetected ? 'bg-gradient-to-r from-brand-blue to-brand-cyan' : 'bg-white/10'
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Lesions Checklist and Findings summary */}
              <div className="glass p-5 rounded-2xl space-y-4 shadow-lg">
                <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Automated Clinical Findings</h4>
                
                <ul className="space-y-2.5">
                  {mockPrediction.findings.map((f, idx) => (
                    <li key={idx} className="flex gap-2 items-start text-xs text-brand-textSecondary leading-relaxed">
                      <span className="mt-1 w-1.5 h-1.5 rounded-full bg-brand-purple flex-shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-3 border-t border-white/5">
                  <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block mb-2">Detected Lesion Biomarkers</span>
                  <div className="flex flex-wrap gap-1.5">
                    {mockPrediction.lesions.map((l, i) => (
                      <span key={i} className="text-[9px] font-semibold bg-white/5 border border-white/10 rounded-md px-2 py-0.5 text-white/90">
                        {l}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Save & Approve Panel */}
              <div className="glass p-5 rounded-2xl space-y-4 shadow-lg">
                <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Clinician Decision Panel</h4>
                
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setDecision('accepted')}
                      className={`flex items-center justify-center gap-1.5 h-10 rounded-xl text-xs font-semibold border transition-all ${
                        decision === 'accepted'
                          ? 'bg-brand-success/15 border-brand-success text-brand-success'
                          : 'bg-white/5 border-white/10 text-brand-textSecondary hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <CheckCircle size={14} /> Accept AI
                    </button>
                    <button
                      onClick={() => setDecision('rejected')}
                      className={`flex items-center justify-center gap-1.5 h-10 rounded-xl text-xs font-semibold border transition-all ${
                        decision === 'rejected'
                          ? 'bg-brand-danger/15 border-brand-danger text-brand-danger'
                          : 'bg-white/5 border-white/10 text-brand-textSecondary hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <XCircle size={14} /> Reject AI
                    </button>
                  </div>

                  <div>
                    <label className="text-[10px] text-brand-textSecondary block mb-1.5">Add Clinical Override Notes</label>
                    <textarea
                      rows={2}
                      value={clinicalNotes}
                      onChange={(e) => setClinicalNotes(e.target.value)}
                      placeholder="Add clinical decisions, override reasons, or special diagnostic findings..."
                      className="w-full rounded-xl bg-brand-secondaryBg border border-brand-textSecondary/15 p-2.5 text-xs text-brand-textPrimary placeholder:text-brand-textSecondary focus:outline-none focus:border-brand-blue/50 transition-all resize-none"
                    />
                  </div>

                  {hasSaved ? (
                    <div className="bg-brand-success/15 border border-brand-success/20 rounded-xl p-3 text-center text-xs text-brand-success font-semibold flex items-center justify-center gap-2">
                      <ShieldCheck size={16} /> Saved to Clinical Directory
                    </div>
                  ) : (
                    <button
                      onClick={handleSaveReport}
                      className="w-full flex items-center justify-center gap-1.5 h-10 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan hover:from-brand-blue/90 hover:to-brand-cyan/90 text-white font-semibold text-xs shadow-lg transition-all active:scale-[0.98]"
                    >
                      <FileDown size={14} /> Save Report File
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      onClick={handlePrint}
                      className="flex items-center justify-center gap-1.5 h-9 rounded-xl border border-white/10 text-xs font-semibold text-brand-textSecondary hover:text-white hover:bg-white/5 transition-all"
                    >
                      <Printer size={13} /> Print
                    </button>
                    <button
                      onClick={handlePrint}
                      className="flex items-center justify-center gap-1.5 h-9 rounded-xl border border-white/10 text-xs font-semibold text-brand-textSecondary hover:text-white hover:bg-white/5 transition-all"
                    >
                      <Download size={13} /> PDF Report
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Overlay Zoom Modal */}
      <AnimatePresence>
        {isFullscreen && (
          <div className="fixed inset-0 z-50 bg-black flex items-center justify-center p-4">
            <button
              onClick={() => setIsFullscreen(false)}
              className="absolute top-6 right-6 p-2 rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20 z-50"
            >
              <XCircle size={22} />
            </button>
            <div className="relative w-full max-w-3xl aspect-square flex items-center justify-center">
              <div className="absolute inset-0 flex items-center justify-center">
                <RetinaFundusSVG />
              </div>
              <div 
                className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none"
                style={{ clipPath: `inset(0 ${100 - sliderVal}% 0 0)` }}
              >
                <RetinaFundusSVG heatmap={true} />
              </div>
              
              <input
                type="range"
                min="0"
                max="100"
                value={sliderVal}
                onChange={(e) => setSliderVal(parseInt(e.target.value))}
                className="absolute bottom-6 w-[80%] h-1 bg-white/20 rounded-full appearance-none outline-none z-30 cursor-pointer accent-brand-cyan"
              />
            </div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
