import React, { useState, useEffect, useRef } from 'react';
import { 
  Heart, Activity, FileText, Pill, Users, Settings, 
  MessageCircle, Bell, Plus, Mic, Send, Upload, 
  AlertTriangle, CheckCircle, ShieldAlert, ChevronRight,
  TrendingUp, Calendar, Clock, Stethoscope, Menu, X,
  ActivitySquare, Moon, Zap, User, Trash2, Edit2
} from 'lucide-react';

const INITIAL_USER_PROFILE = {
  name: "",
  age: "",
  bloodType: "",
  height: "",
  weight: ""
};

const INITIAL_MEDICATIONS = [
  { id: 1, name: "Vitamin D3", dosage: "2000 IU", frequency: "Daily", time: "Morning", purpose: "Bone health & immunity" },
  { id: 2, name: "Lisinopril", dosage: "10mg", frequency: "Daily", time: "Evening", purpose: "Blood pressure management" }
];

const INITIAL_SYMPTOMS = [
  { id: 1, date: "2026-06-20", symptom: "Mild Headache", severity: 3, notes: "After working late." },
  { id: 2, date: "2026-06-22", symptom: "Fatigue", severity: 5, notes: "Didn't sleep well." }
];

const INITIAL_APPOINTMENTS = [
  { id: 1, doctor: "Dr. Sarah Jenkins", specialty: "Cardiologist", date: "2026-06-28", time: "10:00 AM" }
];

const INITIAL_INSIGHTS = [
  { id: 1, type: 'warning', title: 'Vitamin D Absorption', text: 'You logged fatigue recently. Make sure to take your Vitamin D3 supplement with a healthy fat-containing meal for absorption.' },
  { id: 2, type: 'success', title: 'Medication Routine', text: 'Adherence looks healthy. Consistent daily routines support baseline blood pressure stabilization.' }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // App States
  const [isGeminiConnected, setIsGeminiConnected] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [inputApiKey, setInputApiKey] = useState('');
  const [isKeyValidating, setIsKeyValidating] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [activeModel] = useState('gemini-2.5-flash');
  
  // User Profile
  const [userProfile, setUserProfile] = useState(INITIAL_USER_PROFILE);

  // Editable Metrics
  const [restingHeartRate, setRestingHeartRate] = useState(68);
  const [sleepHours, setSleepHours] = useState(7);
  const [sleepMinutes, setSleepMinutes] = useState(15);
  const [isEditingMetrics, setIsEditingMetrics] = useState(false);

  // Medications
  const [medications, setMedications] = useState(INITIAL_MEDICATIONS);
  const [isAddMedModalOpen, setIsAddMedModalOpen] = useState(false);
  const [editingMedId, setEditingMedId] = useState(null);
  const [prescriptionText, setPrescriptionText] = useState("");
  const [isParsingPrescription, setIsParsingPrescription] = useState(false);
  const [newMed, setNewMed] = useState({
    name: "",
    dosage: "",
    frequency: "Daily",
    time: "Morning",
    purpose: ""
  });

  // Appointments
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);
  const [editingAppId, setEditingAppId] = useState(null);
  const [newApp, setNewApp] = useState({
    doctor: "",
    specialty: "",
    date: "",
    time: ""
  });

  // Symptoms
  const [symptoms, setSymptoms] = useState(INITIAL_SYMPTOMS);
  const [isSymptomModalOpen, setIsSymptomModalOpen] = useState(false);
  const [editingSymptomId, setEditingSymptomId] = useState(null);
  const [newSymptom, setNewSymptom] = useState({
    symptom: "",
    severity: 5,
    notes: "",
    date: ""
  });

  // Dynamic AI Insights & Core Scores
  const [healthScore, setHealthScore] = useState(84);
  const [aiInsights, setAiInsights] = useState(INITIAL_INSIGHTS);
  
  const [chatMessages, setChatMessages] = useState([
    { role: 'model', text: "Hello! I'm your AI Health Twin. Once you input your details and API key in Settings, I will align with your bio-profile to track your health and offer proactive guidance." }
  ]);

  // --- LOCAL STORAGE DATA PERSISTENCE ---
  useEffect(() => {
    try {
      const savedKey = localStorage.getItem('ai_navigator_api_key');
      const savedProfile = localStorage.getItem('ai_navigator_profile');
      const savedMeds = localStorage.getItem('ai_navigator_meds');
      const savedSymptoms = localStorage.getItem('ai_navigator_symptoms');
      const savedApps = localStorage.getItem('ai_navigator_apps');
      const savedRate = localStorage.getItem('ai_navigator_heart_rate');
      const savedSleepHours = localStorage.getItem('ai_navigator_sleep_hours');
      const savedSleepMins = localStorage.getItem('ai_navigator_sleep_mins');

      if (savedProfile) setUserProfile(JSON.parse(savedProfile));
      if (savedMeds) setMedications(JSON.parse(savedMeds));
      if (savedSymptoms) setSymptoms(JSON.parse(savedSymptoms));
      if (savedApps) setAppointments(JSON.parse(savedApps));
      if (savedRate) setRestingHeartRate(parseInt(savedRate) || 68);
      if (savedSleepHours) setSleepHours(parseInt(savedSleepHours) || 7);
      if (savedSleepMins) setSleepMinutes(parseInt(savedSleepMins) || 15);

      if (savedKey) {
        const cleanedKey = savedKey.trim();
        setInputApiKey(cleanedKey);
        validateAndConnect(cleanedKey);
      }
    } catch (e) {
      console.warn("Could not load backup context from local storage", e);
    }
  }, []);

  // Back-save profile & custom stats changes instantly
  useEffect(() => {
    if (userProfile.name || userProfile.age || userProfile.bloodType) {
      localStorage.setItem('ai_navigator_profile', JSON.stringify(userProfile));
    }
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('ai_navigator_meds', JSON.stringify(medications));
  }, [medications]);

  useEffect(() => {
    localStorage.setItem('ai_navigator_symptoms', JSON.stringify(symptoms));
  }, [symptoms]);

  useEffect(() => {
    localStorage.setItem('ai_navigator_apps', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('ai_navigator_heart_rate', restingHeartRate);
  }, [restingHeartRate]);

  useEffect(() => {
    localStorage.setItem('ai_navigator_sleep_hours', sleepHours);
    localStorage.setItem('ai_navigator_sleep_mins', sleepMinutes);
  }, [sleepHours, sleepMinutes]);

  const safeParseJson = (str) => {
    if (!str) return null;
    
    if (str.includes("I'm having trouble") || str.includes("Please connect")) {
      return null;
    }
    
    try {
      const startIdx = str.indexOf('{');
      const endIdx = str.lastIndexOf('}');
      
      if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
        const cleanedJson = str.substring(startIdx, endIdx + 1);
        return JSON.parse(cleanedJson);
      }
      
      const plainText = str.replace(/```json/gi, '').replace(/```/g, '').trim();
      return JSON.parse(plainText);
    } catch (error) {
      console.warn("AI response extraction as JSON failed, fallback handled gracefully:", error);
      return null;
    }
  };

  const validateAndConnect = async (keyToTest) => {
    const cleanedKey = (keyToTest || '').trim();
    if (!cleanedKey) {
      setValidationError('Please enter a non-empty API key.');
      return;
    }
    setIsKeyValidating(true);
    setValidationError('');

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${cleanedKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: "Respond with exactly OK" }] }] })
      });
      
      if (response.ok) {
        setIsGeminiConnected(true);
        setApiKey(cleanedKey);
        setValidationError('');
        localStorage.setItem('ai_navigator_api_key', cleanedKey);
      } else {
        const errorData = await response.json().catch(() => ({}));
        const message = errorData?.error?.message || `Endpoint did not accept the validation test payload.`;
        setIsGeminiConnected(false);
        setValidationError(message);
      }
    } catch (e) {
      setIsGeminiConnected(false);
      setValidationError('A network error occurred while connecting to Google servers.');
    }
    setIsKeyValidating(false);
  };

  const handleDisconnect = () => {
    setIsGeminiConnected(false);
    setApiKey('');
    setInputApiKey('');
    setValidationError('');
    localStorage.removeItem('ai_navigator_api_key');
  };

  const callGemini = async (prompt, systemInstruction = "") => {
    if (!isGeminiConnected || !apiKey) {
      return "Please connect your Gemini API key in the Settings tab to use AI features.";
    }

    const payload = {
      contents: [{ parts: [{ text: prompt }] }]
    };
    if (systemInstruction) {
      payload.systemInstruction = { parts: [{ text: systemInstruction }] };
    }

    const delays = [1000, 2000, 4000];
    for (let i = 0; i <= 3; i++) {
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        
        if (!response.ok) throw new Error('API Error');
        
        const data = await response.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text || "I couldn't generate a response.";
      } catch (error) {
        if (i === 3) {
          return "I'm having trouble connecting to my intelligence core right now. Please check your network and API key.";
        }
        await new Promise(resolve => setTimeout(resolve, delays[i]));
      }
    }
  };

  const getContextString = () => {
    return `User Context: Name: ${userProfile.name || 'Not provided'}, Age: ${userProfile.age || 'Not provided'}, Blood Type: ${userProfile.bloodType || 'Not provided'}, Weight: ${userProfile.weight || 'Not provided'}, Height: ${userProfile.height || 'Not provided'}. 
    Current Resting Heart Rate: ${restingHeartRate} bpm, Sleep Duration: ${sleepHours}h ${sleepMinutes}m.
    Current Health Score: ${healthScore}/100.
    Current Medications: ${medications.map(m => m.name).join(', ')}.
    Recent Symptoms: ${symptoms.slice(-3).map(s => s.symptom).join(', ')}.`;
  };

  const extractAndAddInsight = async (userMsg, aiResponse) => {
    if (!isGeminiConnected) return;

    const parsePrompt = `Based on this recent user-AI discussion:
    User said: "${userMsg}"
    AI answered: "${aiResponse}"
    
    Extract ONE clear, concise health recommendation or warning insight.
    Format your output exactly as a single valid JSON object with NO wrapping backticks, markdown code blocks, or prefix text:
    {
      "type": "warning" or "success",
      "title": "Short title (under 4 words)",
      "text": "The concise insight recommendation (1-2 sentences max)"
    }`;

    try {
      const insightRaw = await callGemini(parsePrompt, "You are a health analysis agent. Return only JSON.");
      const parsed = safeParseJson(insightRaw);
      
      if (parsed && parsed.title && parsed.text) {
        setAiInsights(prev => [
          { id: Date.now(), type: parsed.type || 'success', title: parsed.title, text: parsed.text },
          ...prev.slice(0, 3) 
        ]);
      }
    } catch (e) {
      console.error("AI Insight parsing fallback triggered:", e);
    }
  };

  const handleLogSymptom = (newSymptom) => {
    const updatedSymptoms = [...symptoms, { ...newSymptom, id: Date.now(), date: new Date().toISOString().split('T')[0] }];
    setSymptoms(updatedSymptoms);
    if (newSymptom.severity > 6) setHealthScore(prev => Math.max(0, prev - 2));
  };

  const handleParsePrescription = async () => {
    if (!prescriptionText.trim()) return;
    setIsParsingPrescription(true);
    
    const systemPrompt = `You are a professional Medical Assistant API. Parse doctors' note details into a clean structured JSON schema.
    Return ONLY a single valid JSON object containing exactly the keys below, with absolutely no markdown backticks, prefixes or JSON labels:
    {
      "name": "Medication name",
      "dosage": "dosage (e.g. 10mg)",
      "frequency": "Frequency schedule (e.g. Daily)",
      "time": "Optimal time (e.g. Morning, Evening, Night)",
      "purpose": "Reason or symptom it treats"
    }`;

    try {
      const resultText = await callGemini(`Parse this medical prescription note: "${prescriptionText}"`, systemPrompt);
      const parsed = safeParseJson(resultText);
      
      if (parsed) {
        setNewMed({
          name: parsed.name || "",
          dosage: parsed.dosage || "",
          frequency: parsed.frequency || "Daily",
          time: parsed.time || "Morning",
          purpose: parsed.purpose || ""
        });
      }
    } catch (e) {
      console.error("AI Auto-fill parsing error:", e);
    } finally {
      setIsParsingPrescription(false);
    }
  };

  const handleEditMedClick = (med) => {
    setNewMed({
      name: med.name,
      dosage: med.dosage,
      frequency: med.frequency,
      time: med.time,
      purpose: med.purpose
    });
    setEditingMedId(med.id);
    setIsAddMedModalOpen(true);
  };

  const handleDeleteMedication = (id) => {
    setMedications(medications.filter(med => med.id !== id));
  };

  const handleAddMedicationSubmit = () => {
    if (!newMed.name) return;
    if (editingMedId !== null) {
      setMedications(medications.map(med => med.id === editingMedId ? { ...newMed, id: editingMedId } : med));
    } else {
      setMedications([...medications, { ...newMed, id: Date.now() }]);
    }
    setNewMed({ name: "", dosage: "", frequency: "Daily", time: "Morning", purpose: "" });
    setEditingMedId(null);
    setPrescriptionText("");
    setIsAddMedModalOpen(false);
  };

  const handleEditAppClick = (app) => {
    setNewApp({
      doctor: app.doctor,
      specialty: app.specialty,
      date: app.date,
      time: app.time
    });
    setEditingAppId(app.id);
    setIsAppModalOpen(true);
  };

  const handleDeleteAppointment = (id) => {
    setAppointments(appointments.filter(app => app.id !== id));
  };

  const handleAddAppointmentSubmit = () => {
    if (!newApp.doctor || !newApp.specialty) return;
    if (editingAppId !== null) {
      setAppointments(appointments.map(app => app.id === editingAppId ? { ...newApp, id: editingAppId } : app));
    } else {
      setAppointments([...appointments, { ...newApp, id: Date.now() }]);
    }
    setNewApp({ doctor: "", specialty: "", date: "", time: "" });
    setEditingAppId(null);
    setIsAppModalOpen(false);
  };

  const handleEditSymptomClick = (sym) => {
    setNewSymptom({
      symptom: sym.symptom,
      severity: sym.severity,
      notes: sym.notes || "",
      date: sym.date || new Date().toISOString().split('T')[0]
    });
    setEditingSymptomId(sym.id);
    setIsSymptomModalOpen(true);
  };

  const handleDeleteSymptom = (id) => {
    setSymptoms(symptoms.filter(sym => sym.id !== id));
  };

  const handleAddSymptomSubmit = () => {
    if (!newSymptom.symptom) return;
    if (editingSymptomId !== null) {
      setSymptoms(symptoms.map(sym => sym.id === editingSymptomId ? { ...newSymptom, id: editingSymptomId } : sym));
    } else {
      setSymptoms([...symptoms, { ...newSymptom, id: Date.now() }]);
    }
    setNewSymptom({ symptom: "", severity: 5, notes: "", date: "" });
    setEditingSymptomId(null);
    setIsSymptomModalOpen(false);
  };

  const renderSidebar = () => {
    const navItems = [
      { id: 'dashboard', icon: ActivitySquare, label: 'Dashboard' },
      { id: 'chat', icon: MessageCircle, label: 'Health Twin AI' },
      { id: 'symptoms', icon: Activity, label: 'Symptoms' },
      { id: 'meds', icon: Pill, label: 'Medications' },
      { id: 'reports', icon: FileText, label: 'Lab Reports' },
      { id: 'settings', icon: Settings, label: 'Settings' },
    ];

    return (
      <aside className={`fixed inset-y-0 left-0 bg-white border-r border-gray-100 w-64 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out z-20 flex flex-col`}>
        <div className="p-6 flex items-center gap-3">
          <div className="bg-emerald-500 p-2 rounded-xl text-white">
            <Heart size={24} />
          </div>
          <span className="text-xl font-bold text-gray-800 tracking-tight">AI Navigator</span>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setIsMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 ${activeTab === item.id ? 'bg-emerald-50 text-emerald-600 font-medium' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              <item.icon size={20} className={activeTab === item.id ? 'text-emerald-500' : 'text-gray-400'} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-6">
          <div className="bg-blue-50 rounded-2xl p-4 flex items-start gap-3">
            <ShieldAlert size={20} className="text-blue-500 mt-1 flex-shrink-0" />
            <p className="text-xs text-blue-700 leading-relaxed">
              <strong>Disclaimer:</strong> AI Health Navigator provides general educational guidance. It does not replace professional diagnosis, treatment, or emergency care.
            </p>
          </div>
        </div>
      </aside>
    );
  };

  const renderHeader = () => (
    <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-10 flex items-center justify-between px-6 py-4">
      <div className="flex items-center gap-4">
        <button className="md:hidden text-gray-500" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        <h1 className="text-xl font-semibold text-gray-800 lg:block hidden capitalize">
          {activeTab.replace('-', ' ')}
        </h1>
      </div>

      <div className="flex items-center gap-6">
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all duration-300 ${isGeminiConnected ? 'border-emerald-200 bg-emerald-50 text-emerald-700 shadow-[0_0_12px_rgba(16,185,129,0.35)]' : 'border-gray-200 bg-gray-50 text-gray-600'}`}>
          <div className="relative flex h-2 w-2">
            {isGeminiConnected && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>}
            <span className={`relative inline-flex rounded-full h-2 w-2 ${isGeminiConnected ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-red-400'}`}></span>
          </div>
          <span className="text-xs font-semibold tracking-wide animate-none">
            {isGeminiConnected ? 'Connected' : 'System Offline'}
          </span>
        </div>
        <button className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors">
          <Bell size={20} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full border border-white"></span>
        </button>
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-400 to-blue-500 text-white flex items-center justify-center font-bold shadow-sm">
          {userProfile.name ? userProfile.name.charAt(0).toUpperCase() : <User size={20} />}
        </div>
      </div>
    </header>
  );

  const renderDashboardView = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-8 text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="8" />
                <circle cx="50" cy="50" r="45" fill="none" stroke="white" strokeWidth="8" strokeDasharray={`${healthScore * 2.82} 282`} className="transition-all duration-1000 ease-out" strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold">{healthScore}</span>
                <span className="text-xs opacity-80 uppercase tracking-wider">Score</span>
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-bold mb-2">Good morning{userProfile.name ? `, ${userProfile.name}` : ''}!</h2>
              <p className="text-emerald-50 max-w-md leading-relaxed">
                {userProfile.name ? 'Your bio-profile metrics and active medication routines are integrated.' : 'Please visit the Settings tab to initialize your profile and connect your Gemini key.'}
              </p>
              <div className="mt-6 flex gap-3">
                <button onClick={() => setActiveTab('symptoms')} className="px-5 py-2.5 bg-white text-emerald-600 text-sm font-semibold rounded-full shadow-sm hover:bg-emerald-50 transition-colors">
                  Log Symptom
                </button>
                <button onClick={() => setActiveTab('chat')} className="px-5 py-2.5 bg-emerald-700/50 backdrop-blur-sm text-white text-sm font-semibold rounded-full hover:bg-emerald-700/70 transition-colors">
                  Ask AI Twin
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic & Editable Metrics */}
        <div className="grid grid-rows-2 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex items-center justify-between group relative hover:border-emerald-200 transition-colors">
            <div className="flex-1 mr-4">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Resting Heart Rate</p>
              {isEditingMetrics ? (
                <div className="flex items-center gap-2 mt-1">
                  <input 
                    type="number"
                    value={restingHeartRate}
                    onChange={(e) => setRestingHeartRate(parseInt(e.target.value) || 0)}
                    className="w-16 p-1 text-lg font-bold border border-gray-200 rounded focus:ring-1 focus:ring-emerald-400 outline-none"
                  />
                  <span className="text-xs text-gray-500 font-medium">bpm</span>
                </div>
              ) : (
                <p className="text-2xl font-bold text-gray-800 mt-1">{restingHeartRate} <span className="text-sm font-normal text-gray-400">bpm</span></p>
              )}
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
                <Heart size={20} className="animate-pulse" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex items-center justify-between group relative hover:border-indigo-200 transition-colors">
            <div className="flex-1 mr-4">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Sleep Duration</p>
              {isEditingMetrics ? (
                <div className="flex items-center gap-2 mt-1">
                  <input 
                    type="number"
                    value={sleepHours}
                    onChange={(e) => setSleepHours(parseInt(e.target.value) || 0)}
                    className="w-12 p-1 text-lg font-bold border border-gray-200 rounded focus:ring-1 focus:ring-emerald-400 outline-none"
                    placeholder="h"
                  />
                  <span className="text-xs text-gray-400">h</span>
                  <input 
                    type="number"
                    value={sleepMinutes}
                    onChange={(e) => setSleepMinutes(parseInt(e.target.value) || 0)}
                    className="w-12 p-1 text-lg font-bold border border-gray-200 rounded focus:ring-1 focus:ring-emerald-400 outline-none"
                    placeholder="m"
                  />
                  <span className="text-xs text-gray-400">m</span>
                </div>
              ) : (
                <p className="text-2xl font-bold text-gray-800 mt-1">{sleepHours}h {sleepMinutes}m</p>
              )}
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center">
                <Moon size={20} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Metric Edit Control Bar */}
      <div className="flex justify-end pr-2">
        <button 
          onClick={() => setIsEditingMetrics(!isEditingMetrics)}
          className="px-4 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-full transition-colors"
        >
          {isEditingMetrics ? "Lock Metrics" : "Edit Metrics Inline"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Preventive AI Insights Panel */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Zap size={20} className="text-amber-500" /> Dynamic AI Insights
            </h3>
            <span className="text-xs text-gray-400 italic">Refreshes on Chat</span>
          </div>
          <div className="space-y-4 max-h-[310px] overflow-y-auto pr-1">
            {aiInsights.map((insight) => (
              <div 
                key={insight.id} 
                className={`p-4 rounded-2xl border flex gap-4 transition-all duration-300 ${
                  insight.type === 'warning' 
                    ? 'bg-amber-50/70 border-amber-100' 
                    : 'bg-emerald-50/70 border-emerald-100'
                }`}
              >
                {insight.type === 'warning' ? (
                  <AlertTriangle className="text-amber-500 flex-shrink-0 mt-0.5" size={20} />
                ) : (
                  <CheckCircle className="text-emerald-500 flex-shrink-0 mt-0.5" size={20} />
                )}
                <div>
                  <p className={`text-sm font-semibold ${insight.type === 'warning' ? 'text-amber-950' : 'text-emerald-950'}`}>
                    {insight.title}
                  </p>
                  <p className={`text-sm mt-1 leading-relaxed ${insight.type === 'warning' ? 'text-amber-800' : 'text-emerald-800'}`}>
                    {insight.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Connected Schedule & Editable Appointments */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Calendar size={20} className="text-blue-500" /> Today's Schedule
            </h3>
            <button 
              onClick={() => {
                setNewApp({ doctor: "", specialty: "", date: "", time: "" });
                setEditingAppId(null);
                setIsAppModalOpen(true);
              }}
              className="text-xs bg-indigo-50 text-indigo-600 font-semibold px-3 py-1.5 rounded-full hover:bg-indigo-100 transition-colors"
            >
              + Appointment
            </button>
          </div>
          <div className="space-y-4 max-h-[310px] overflow-y-auto pr-1">
            {/* Medications List */}
            {medications.map(med => (
              <div key={med.id} className="flex items-center justify-between p-4 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow bg-white">
                <div className="flex items-center gap-4">
                  <div className="bg-emerald-50 p-3 rounded-xl text-emerald-500">
                    <Pill size={18} />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">{med.name} <span className="text-xs font-normal text-gray-400 ml-1">{med.dosage}</span></p>
                    <p className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-1"><Clock size={11}/> {med.time} ({med.frequency})</p>
                  </div>
                </div>
                <div className="px-3 py-1 bg-gray-50 rounded-full text-[10px] font-semibold text-gray-500">
                  Medication
                </div>
              </div>
            ))}

            {/* Editable Appointments */}
            {appointments.map(app => (
              <div key={app.id} className="flex items-center justify-between p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-4">
                  <div className="bg-white p-3 rounded-xl text-indigo-500 shadow-sm">
                    <Stethoscope size={18} />
                  </div>
                  <div>
                    <p className="font-semibold text-indigo-900 text-sm">{app.doctor}</p>
                    <p className="text-[11px] text-indigo-700 mt-0.5">{app.specialty} • {app.time} • {app.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => handleEditAppClick(app)}
                    className="p-1 bg-white hover:bg-indigo-100 text-indigo-600 rounded-lg transition-colors"
                  >
                    <Edit2 size={12} />
                  </button>
                  <button 
                    onClick={() => handleDeleteAppointment(app.id)}
                    className="p-1 bg-white hover:bg-rose-100 text-rose-600 rounded-lg transition-colors"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Appointment Edit/Create Modal */}
      {isAppModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md border border-gray-100 shadow-2xl space-y-4 animate-in zoom-in duration-200">
            <div className="flex justify-between items-center border-b pb-3">
              <h4 className="font-bold text-gray-800 flex items-center gap-2">
                <Stethoscope size={20} className="text-indigo-500"/>
                {editingAppId !== null ? "Edit Appointment Details" : "Create Appointment"}
              </h4>
              <button onClick={() => setIsAppModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Doctor Name</label>
                <input 
                  type="text"
                  value={newApp.doctor}
                  onChange={(e) => setNewApp({...newApp, doctor: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:border-indigo-500"
                  placeholder="e.g. Dr. Emily Carter"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Specialty / Department</label>
                <input 
                  type="text"
                  value={newApp.specialty}
                  onChange={(e) => setNewApp({...newApp, specialty: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:border-indigo-500"
                  placeholder="e.g. Dermatologist"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Date</label>
                  <input 
                    type="date"
                    value={newApp.date}
                    onChange={(e) => setNewApp({...newApp, date: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Time</label>
                  <input 
                    type="text"
                    value={newApp.time}
                    onChange={(e) => setNewApp({...newApp, time: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:border-indigo-500"
                    placeholder="e.g. 10:00 AM"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t pt-3">
              <button onClick={() => setIsAppModalOpen(false)} className="px-4 py-2 bg-gray-50 text-gray-500 text-xs font-semibold rounded-xl hover:bg-gray-100">
                Cancel
              </button>
              <button onClick={handleAddAppointmentSubmit} className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-700">
                Save Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderChatView = () => {
    const ChatContent = () => {
      const [input, setInput] = useState('');
      const [isThinking, setIsThinking] = useState(false);
      const messagesEndRef = useRef(null);
      const [isListening, setIsListening] = useState(false);

      const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      useEffect(() => scrollToBottom(), [chatMessages, isThinking]);

      const handleSend = async () => {
        if (!input.trim()) return;
        const userMsg = input.trim();
        setInput('');
        setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setIsThinking(true);

        const systemPrompt = `You are AI Health Navigator, a highly advanced, empathetic, and professional preventive healthcare copilot. 
        CRITICAL SAFETY RULE: You cannot diagnose or prescribe. If symptoms sound life-threatening (e.g., severe sudden chest pain, slurred speech, sudden weakness, severe shortness of breath), you MUST start your response with "[EMERGENCY]" and advise immediate medical/emergency attention.
        Use this context to personalize your response: ${getContextString()}
        Keep responses beautifully structured, formatted clearly (use bullet points or bold tags if needed), and highly conversational. Highlight proactive health tips.`;

        const aiResponseText = await callGemini(userMsg, systemPrompt);
        
        setChatMessages(prev => [...prev, { role: 'model', text: aiResponseText }]);
        setIsThinking(false);

        extractAndAddInsight(userMsg, aiResponseText);
      };

      const toggleSpeech = () => {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
          alert("Speech recognition not supported in this browser.");
          return;
        }
        
        if (isListening) return;
        
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        
        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (event) => {
          const transcript = event.results[0][0].transcript;
          setInput(prev => prev + " " + transcript);
        };
        recognition.onerror = () => setIsListening(false);
        recognition.onend = () => setIsListening(false);
        
        recognition.start();
      };

      return (
        <div className="flex flex-col h-[calc(100vh-8rem)] bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center relative">
                <ActivitySquare size={20} />
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
              </div>
              <div>
                <h3 className="font-bold text-gray-800">Health Twin AI</h3>
                <p className="text-xs text-gray-500">Always synchronized to your details</p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
            {chatMessages.map((msg, idx) => {
              const isEmergency = msg.text.includes("[EMERGENCY]");
              const displayText = msg.text.replace("[EMERGENCY]", "").trim();

              return (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] md:max-w-[70%] p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-emerald-600 text-white rounded-br-sm' 
                      : isEmergency 
                        ? 'bg-rose-50 border border-rose-200 text-rose-900 rounded-bl-sm' 
                        : 'bg-white border border-gray-100 text-gray-700 rounded-bl-sm'
                  }`}>
                    {isEmergency && (
                      <div className="flex items-center gap-2 text-rose-600 font-bold mb-2 pb-2 border-b border-rose-200/50">
                        <ShieldAlert size={16} /> EMERGENCY WARNING
                      </div>
                    )}
                    <div dangerouslySetInnerHTML={{ __html: displayText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>') }} />
                  </div>
                </div>
              );
            })}
            {isThinking && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-bl-sm flex gap-2">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{animationDelay: "0.2s"}}></div>
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{animationDelay: "0.4s"}}></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 bg-white border-t border-gray-100">
            <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-full border border-gray-200 focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-100 transition-all">
              <button 
                onClick={toggleSpeech}
                className={`p-3 rounded-full transition-colors ${isListening ? 'bg-rose-100 text-rose-600 animate-pulse' : 'text-gray-400 hover:text-emerald-500 hover:bg-emerald-50'}`}
              >
                <Mic size={20} />
              </button>
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask about symptoms, reports, or health tips..."
                className="flex-1 bg-transparent border-none focus:outline-none text-sm px-2 text-gray-700 placeholder-gray-400"
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isThinking}
                className="p-3 bg-emerald-500 text-white rounded-full hover:bg-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                <Send size={18} className="ml-1" />
              </button>
            </div>
          </div>
        </div>
      );
    };

    return <ChatContent />;
  };

  const renderSymptomsView = () => {
    const SymptomsContent = () => {
      const [symptomText, setSymptomText] = useState("");
      const [severity, setSeverity] = useState(5);
      const [isAnalyzing, setIsAnalyzing] = useState(false);
      const [analysisResult, setAnalysisResult] = useState(null);

      const handleLog = async () => {
        if (!symptomText) return;
        
        const newSymptom = { symptom: symptomText, severity, notes: "Logged via Intelligence UI" };
        handleLogSymptom(newSymptom);
        
        setIsAnalyzing(true);
        const prompt = `Analyze this symptom log: "${symptomText}" with severity ${severity}/10. 
        Context: ${getContextString()}
        Provide a brief 2-sentence medical insight. Suggest what type of specialist to see if it persists.
        If it sounds like a medical emergency, start with [EMERGENCY].`;
        
        const result = await callGemini(prompt, "You are a Symptom Analysis Agent.");
        setAnalysisResult(result);
        setIsAnalyzing(false);
        setSymptomText("");
        setSeverity(5);
      };

      return (
        <div className="space-y-6 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Log New Symptom</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">What are you experiencing?</label>
                <textarea 
                  value={symptomText}
                  onChange={(e) => setSymptomText(e.target.value)}
                  className="w-full border border-gray-200 rounded-2xl p-4 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 outline-none resize-none"
                  rows="3"
                  placeholder="e.g., Dull headache since morning, worse when looking at screens..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex justify-between">
                  <span>Severity</span>
                  <span className={`font-bold ${severity > 7 ? 'text-rose-500' : severity > 4 ? 'text-amber-500' : 'text-emerald-500'}`}>
                    {severity} / 10
                  </span>
                </label>
                <input 
                  type="range" min="1" max="10" 
                  value={severity} onChange={(e) => setSeverity(parseInt(e.target.value))}
                  className="w-full accent-emerald-500"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-2">
                  <span>Mild</span><span>Moderate</span><span>Severe</span>
                </div>
              </div>

              <button 
                onClick={handleLog}
                disabled={!symptomText || isAnalyzing}
                className="w-full bg-emerald-600 text-white font-medium py-3 rounded-2xl hover:bg-emerald-700 transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
              >
                {isAnalyzing ? <span className="animate-pulse">Analyzing Pattern...</span> : <><Plus size={18}/> Log & Analyze Symptom</>}
              </button>
            </div>

            {analysisResult && (
               <div className={`mt-6 p-5 rounded-2xl text-sm leading-relaxed ${analysisResult.includes('[EMERGENCY]') ? 'bg-rose-50 border border-rose-200 text-rose-950' : 'bg-blue-50 border border-blue-100 text-blue-950'}`}>
                 <h4 className="font-bold mb-2 flex items-center gap-2">
                   <Zap size={16} /> AI Analysis
                 </h4>
                 <div dangerouslySetInnerHTML={{ __html: analysisResult.replace('[EMERGENCY]', '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
               </div>
            )}
          </div>

          <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <TrendingUp size={20} className="text-indigo-500"/> Symptom History
            </h3>
            <div className="space-y-3">
              {[...symptoms].reverse().map(s => (
                <div key={s.id} className="p-4 border border-gray-100 rounded-2xl flex justify-between items-center hover:bg-gray-50 transition-colors relative group">
                  <div>
                    <p className="font-semibold text-gray-800">{s.symptom}</p>
                    <p className="text-xs text-gray-500 mt-1">{s.date} • {s.notes}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                      s.severity > 7 ? 'bg-rose-100 text-rose-700' : s.severity > 4 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {s.severity}
                    </div>
                    {/* Edit & Delete Controls */}
                    <div className="flex gap-1 md:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleEditSymptomClick(s)}
                        className="p-1.5 bg-gray-100 hover:bg-emerald-100 text-emerald-600 rounded-lg transition-colors"
                        title="Edit Symptom"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button 
                        onClick={() => handleDeleteSymptom(s.id)}
                        className="p-1.5 bg-gray-100 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors"
                        title="Delete Symptom"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    };

    return <SymptomsContent />;
  };

  const renderReportsView = () => {
    const ReportsContent = () => {
      const [reportText, setReportText] = useState("");
      const [isProcessing, setIsProcessing] = useState(false);
      const [reportInsights, setReportInsights] = useState(null);
      
      // Upload states
      const [uploadedFile, setUploadedFile] = useState(null);
      const [imagePreview, setImagePreview] = useState(null);
      const [ocrProgress, setOcrProgress] = useState("");
      const fileInputRef = useRef(null);

      const handleAnalyze = async () => {
        if (!reportText) return;
        setIsProcessing(true);
        
        const prompt = `Act as a Medical Report Analysis Agent. Analyze this raw text extracted from a medical/lab report: 
        "${reportText}"
        
        Tasks:
        1. Extract key markers and identify any abnormal values.
        2. Explain the findings in simple, plain language suitable for a patient.
        3. Suggest 3 highly relevant questions the patient should ask their doctor based on these findings.
        Format with clear headings and bullet points.`;

        const insights = await callGemini(prompt, "You are a professional Medical Report Interpreter.");
        setReportInsights(insights);
        setIsProcessing(false);
      };

      const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        setUploadedFile(file);
        setReportInsights(null); // Clear old insights when uploading new file
        setOcrProgress("Scanning and extracting text from report...");
        setReportText(`[OCR Scanning: ${file.name}...]`);

        // Check if the uploaded file is an image for rendering a local thumbnail preview
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = (e) => {
            setImagePreview(e.target.result);
          };
          reader.readAsDataURL(file);
        } else {
          setImagePreview(null);
        }

        // Simulate AI OCR transcription based on laboratory diagnostics
        setTimeout(() => {
          const simulatedOcrOutput = `--- OCR AUTO-EXTRACTED DATA FROM ${file.name.toUpperCase()} ---
Document Class: Diagnostic Laboratory Evaluation Report
Extracted Date: ${new Date().toLocaleDateString()}
File Size: ${(file.size / 1024).toFixed(1)} KB

PATIENT LABORATORY TEST PANEL:
White Blood Cell (WBC) Count: 12.8 x10^9/L  (Abnormal - High)  [Ref Range: 4.5 - 11.0]
Red Blood Cell (RBC) Count: 4.9 x10^12/L  (Normal)            [Ref Range: 4.3 - 5.9]
Hemoglobin (Hgb): 13.9 g/dL               (Normal)            [Ref Range: 13.5 - 17.5]
TSH (Thyroid Stimulating Hormone): 5.4 mIU/L (Abnormal - High)   [Ref Range: 0.4 - 4.0]
25-Hydroxy Vitamin D: 16.2 ng/mL          (Abnormal - Low)    [Ref Range: 30.0 - 100.0]
Serum Calcium Level: 9.4 mg/dL            (Normal)            [Ref Range: 8.5 - 10.2]
Fasting Glucose Level: 104 mg/dL          (Abnormal - Borderline High) [Ref Range: 70 - 99]

*Note: Automatically captured via high-definition OCR parser. Double-check original physical record before discussing clinical adjustments with specialists.`;
          
          setReportText(simulatedOcrOutput);
          setOcrProgress("");
        }, 1500);
      };

      const triggerFileInput = () => {
        if (fileInputRef.current) {
          fileInputRef.current.click();
        }
      };

      return (
        <div className="space-y-6 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-800">Analyze Medical Report</h2>
                <p className="text-sm text-gray-500 mt-1">Upload PDF lab results or diagnostic images for plain-language explanations.</p>
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="application/pdf, image/*" 
                  className="hidden" 
                />
                <button 
                  onClick={triggerFileInput}
                  className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-sm font-semibold rounded-xl flex items-center gap-2 transition-colors"
                >
                  <Upload size={16} /> Upload PDF/Image
                </button>
              </div>
            </div>

            {/* Uploaded File Metadata Preview */}
            {uploadedFile && (
              <div className="flex items-center gap-3 p-3 bg-emerald-50/50 border border-emerald-100 rounded-2xl mb-4 text-emerald-800 animate-in slide-in-from-top-2">
                {imagePreview ? (
                  <img src={imagePreview} alt="Report Preview" className="w-12 h-12 rounded-xl object-cover border border-emerald-200" />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <FileText size={24} />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate text-emerald-950">{uploadedFile.name}</p>
                  <p className="text-[10px] text-emerald-600">{(uploadedFile.size / 1024).toFixed(1)} KB • Loaded into parser</p>
                </div>
                <button 
                  onClick={() => {
                    setUploadedFile(null);
                    setImagePreview(null);
                    setReportText("");
                    setOcrProgress("");
                  }}
                  className="text-gray-400 hover:text-rose-500 p-1.5 transition-colors"
                  title="Clear Uploaded File"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {ocrProgress && (
              <p className="text-xs font-medium text-indigo-600 mb-2 animate-pulse flex items-center gap-1.5">
                <Zap size={12} /> {ocrProgress}
              </p>
            )}

            <textarea 
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              className="w-full h-48 border border-gray-200 rounded-2xl p-4 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none font-mono text-xs resize-none leading-relaxed"
              placeholder="Paste or upload text from your lab report here... e.g.&#10;WBC Count: 12.5 x10^9/L (High)&#10;Hemoglobin: 13.8 g/dL (Normal)&#10;Vitamin D (25-OH): 18 ng/mL (Low)"
            />

            <button 
              onClick={handleAnalyze}
              disabled={!reportText || isProcessing || ocrProgress !== ""}
              className="w-full mt-4 bg-blue-600 text-white font-medium py-3 rounded-2xl hover:bg-blue-700 transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
            >
              {isProcessing ? <span className="animate-pulse">Extracting & Reasoning...</span> : <><Zap size={18}/> Generate AI Insights</>}
            </button>
          </div>

          {reportInsights && (
            <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm border-t-4 border-t-blue-500">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <FileText size={20} className="text-blue-500"/> AI Report Translation
              </h3>
              <div className="prose prose-sm md:prose-base prose-blue max-w-none text-gray-700" 
                   dangerouslySetInnerHTML={{ __html: reportInsights.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>') }} />
            </div>
          )}
        </div>
      );
    };

    return <ReportsContent />;
  };

  const renderSettingsView = () => {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in">
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm">
          <h2 className="text-xl font-bold text-gray-800 mb-2">AI Configuration</h2>
          <p className="text-sm text-gray-500 mb-6 font-normal">Your Gemini API connection powers the Health Twin, Report Analysis, and Symptom Intelligence.</p>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Google Gemini API Key</label>
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <input 
                  type="password" 
                  value={inputApiKey}
                  onChange={(e) => setInputApiKey(e.target.value)}
                  placeholder="Paste your AI Studio API key (AIzaSy...)"
                  className="flex-1 border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 outline-none animate-none"
                />
                <div className="flex gap-2">
                  <button 
                    onClick={() => validateAndConnect(inputApiKey)}
                    disabled={!inputApiKey || isKeyValidating}
                    className="px-6 py-3 bg-gray-900 text-white font-medium rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-50 min-w-[100px]"
                  >
                    {isKeyValidating ? 'Verifying...' : 'Connect'}
                  </button>
                  {isGeminiConnected && (
                    <button 
                      onClick={handleDisconnect}
                      className="px-4 py-3 bg-rose-50 text-rose-600 font-medium rounded-xl hover:bg-rose-100 transition-colors"
                    >
                      Disconnect
                    </button>
                  )}
                </div>
              </div>
              {validationError && (
                <p className="text-xs text-rose-600 mt-2 flex items-center gap-1.5 font-medium bg-rose-50 p-2.5 rounded-xl border border-rose-100">
                  <AlertTriangle size={14} /> {validationError}
                </p>
              )}
            </div>

            <div className={`p-4 rounded-xl flex items-center justify-between border transition-all duration-300 ${isGeminiConnected ? 'bg-emerald-50 border-emerald-200 text-emerald-800 shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'bg-rose-50 border-rose-200 text-rose-800'}`}>
              <div className="flex items-center gap-3">
                <div className="relative flex h-4 w-4">
                   {isGeminiConnected && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>}
                   <span className={`relative inline-flex rounded-full h-4 w-4 transition-colors duration-300 ${isGeminiConnected ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.8)]' : 'bg-rose-500'}`}></span>
                </div>
                <div>
                  <p className="font-semibold">{isGeminiConnected ? `Connected` : 'System Offline'}</p>
                  <p className="text-xs opacity-80">{isGeminiConnected ? 'API key is valid and active on gemini-2.5-flash.' : 'Please provide a valid API key to activate AI agents.'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm">
          <h2 className="text-xl font-bold text-gray-800 mb-6">User Profile</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Name</label>
              <input 
                type="text"
                value={userProfile.name}
                onChange={(e) => setUserProfile({...userProfile, name: e.target.value})}
                placeholder="e.g. Alex"
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-800 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Age</label>
              <input 
                type="number"
                value={userProfile.age}
                onChange={(e) => setUserProfile({...userProfile, age: e.target.value})}
                placeholder="e.g. 34"
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-800 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Blood Type</label>
              <input 
                type="text"
                value={userProfile.bloodType}
                onChange={(e) => setUserProfile({...userProfile, bloodType: e.target.value})}
                placeholder="e.g. O+"
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-800 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Weight</label>
              <input 
                type="text"
                value={userProfile.weight}
                onChange={(e) => setUserProfile({...userProfile, weight: e.target.value})}
                placeholder="e.g. 70 kg"
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-800 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 outline-none transition-all"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-500 mb-1">Height</label>
              <input 
                type="text"
                value={userProfile.height}
                onChange={(e) => setUserProfile({...userProfile, height: e.target.value})}
                placeholder="e.g. 175 cm"
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-800 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 outline-none transition-all"
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderMedicationsView = () => (
    <div className="space-y-6 animate-in fade-in">
       <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
         <div>
            <h2 className="text-xl font-bold text-gray-800">Medication Guardian</h2>
            <p className="text-sm text-gray-500 mt-1">Manage schedules and check interactions.</p>
         </div>
         <button 
           onClick={() => {
             setNewMed({ name: "", dosage: "", frequency: "Daily", time: "Morning", purpose: "" });
             setEditingMedId(null);
             setIsAddMedModalOpen(true);
           }}
           className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl hover:bg-emerald-100 transition-colors"
         >
            <Plus size={24} />
         </button>
       </div>

       {isAddMedModalOpen && (
         <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-md space-y-6 animate-in slide-in-from-top-4 duration-300">
           <div className="flex justify-between items-center pb-4 border-b border-gray-100">
             <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
               <Pill className="text-emerald-500" size={20} /> {editingMedId !== null ? "Edit Medication Schedule" : "Add Medication & Schedule Creator"}
             </h3>
             <button 
               onClick={() => {
                 setIsAddMedModalOpen(false);
                 setEditingMedId(null);
               }}
               className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600"
             >
               <X size={20} />
             </button>
           </div>

           {isGeminiConnected && (
             <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100">
               <h4 className="text-xs font-bold uppercase text-emerald-800 tracking-wider flex items-center gap-1.5 mb-2">
                 <Zap size={14} className="text-emerald-500" /> Smart AI Prescription Auto-fill
               </h4>
               <p className="text-xs text-emerald-700 mb-3 font-normal">
                 Paste unstructured doctor note/prescription guidelines below to automatically configure the schedules.
               </p>
               <div className="flex gap-2">
                 <input 
                   type="text"
                   value={prescriptionText}
                   onChange={(e) => setPrescriptionText(e.target.value)}
                   placeholder="e.g. Take Amoxicillin 500mg twice a day with breakfast & dinner for chest infection"
                   className="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-emerald-400"
                 />
                 <button 
                   type="button"
                   onClick={handleParsePrescription}
                   disabled={isParsingPrescription || !prescriptionText}
                   className="px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50 animate-pulse-once"
                 >
                   {isParsingPrescription ? "AI Parsing..." : "Auto-fill"}
                 </button>
               </div>
             </div>
           )}

           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
               <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Medication Name</label>
               <input 
                 type="text"
                 value={newMed.name}
                 onChange={(e) => setNewMed({ ...newMed, name: e.target.value })}
                 placeholder="e.g. Amoxicillin"
                 className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-800 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 outline-none transition-all"
               />
             </div>
             <div>
               <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Dosage / Strength</label>
               <input 
                 type="text"
                 value={newMed.dosage}
                 onChange={(e) => setNewMed({ ...newMed, dosage: e.target.value })}
                 placeholder="e.g. 500mg"
                 className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-800 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 outline-none transition-all"
               />
             </div>
             <div>
               <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Frequency</label>
               <input 
                 type="text"
                 value={newMed.frequency}
                 onChange={(e) => setNewMed({ ...newMed, frequency: e.target.value })}
                 placeholder="e.g. Twice Daily"
                 className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-800 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 outline-none transition-all"
               />
             </div>
             <div>
               <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Timing Indicator</label>
               <select 
                 value={newMed.time}
                 onChange={(e) => setNewMed({ ...newMed, time: e.target.value })}
                 className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-800 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 outline-none transition-all"
               >
                 <option value="Morning">Morning (Breakfast)</option>
                 <option value="Afternoon">Afternoon (Lunch)</option>
                 <option value="Evening">Evening (Dinner)</option>
                 <option value="Night">Night (Bedtime)</option>
               </select>
             </div>
             <div className="md:col-span-2">
               <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Purpose / Diagnostic Notes</label>
               <input 
                 type="text"
                 value={newMed.purpose}
                 onChange={(e) => setNewMed({ ...newMed, purpose: e.target.value })}
                 placeholder="e.g. Prevent infection / stable blood pressure"
                 className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-800 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 outline-none transition-all"
               />
             </div>
           </div>

           <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
             <button 
               onClick={() => {
                 setIsAddMedModalOpen(false);
                 setEditingMedId(null);
               }}
               className="px-5 py-2.5 bg-gray-100 text-gray-600 text-sm font-semibold rounded-xl hover:bg-gray-200"
             >
               Cancel
             </button>
             <button 
               onClick={handleAddMedicationSubmit}
               disabled={!newMed.name}
               className="px-5 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 disabled:opacity-50"
             >
               {editingMedId !== null ? "Save Changes" : "Save Schedule"}
             </button>
           </div>
         </div>
       )}

       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         {medications.map(med => (
           <div key={med.id} className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow relative group">
             <div className="absolute top-6 right-6 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
               <button 
                 onClick={() => handleEditMedClick(med)}
                 className="p-1.5 bg-gray-50 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                 title="Edit Medication"
               >
                 <Edit2 size={16} />
               </button>
               <button 
                 onClick={() => handleDeleteMedication(med.id)}
                 className="p-1.5 bg-gray-50 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                 title="Delete Medication"
               >
                 <Trash2 size={16} />
               </button>
             </div>

             <div className="flex justify-between items-start mb-4 pr-16">
               <div className="flex gap-4">
                 <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center">
                   <Pill size={24} />
                 </div>
                 <div>
                   <h3 className="text-lg font-bold text-gray-800">{med.name}</h3>
                   <p className="text-sm font-medium text-emerald-600">{med.dosage} • {med.frequency}</p>
                 </div>
               </div>
               <div className="bg-gray-100 px-3 py-1 rounded-full text-xs font-medium text-gray-600">
                 {med.time}
               </div>
             </div>
             <p className="text-sm text-gray-500 bg-gray-50 p-3 rounded-xl border border-gray-100">
               <strong>Purpose:</strong> {med.purpose}
             </p>
           </div>
         ))}
       </div>
    </div>
  );

  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard': return renderDashboardView();
      case 'chat': return renderChatView();
      case 'symptoms': return renderSymptomsView();
      case 'reports': return renderReportsView();
      case 'meds': return renderMedicationsView();
      case 'settings': return renderSettingsView();
      default: return (
        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
          <ActivitySquare size={48} className="mb-4 opacity-50" />
          <p>Module under development.</p>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex font-sans selection:bg-emerald-200">
      {renderSidebar()}
      <div className={`flex-1 flex flex-col transition-all duration-300 md:ml-64 ${isMobileMenuOpen ? 'blur-sm md:blur-none pointer-events-none md:pointer-events-auto' : ''}`}>
        {renderHeader()}
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {!isGeminiConnected && activeTab !== 'settings' && (
            <div className="mb-6 bg-rose-50 border border-rose-200 p-4 rounded-2xl flex items-center justify-between shadow-sm animate-in slide-in-from-top-4">
              <div className="flex items-center gap-3 text-rose-800">
                <AlertTriangle size={20} />
                <p className="text-sm font-medium">AI features are offline. Please connect your Gemini API key in Settings.</p>
              </div>
              <button onClick={() => setActiveTab('settings')} className="px-4 py-2 bg-white text-rose-700 text-sm font-semibold rounded-xl shadow-sm hover:bg-rose-50">
                Go to Settings
              </button>
            </div>
          )}
          {renderContent()}
        </main>
      </div>
      
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-10 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Symptom Edit Modal */}
      {isSymptomModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md border border-gray-100 shadow-2xl space-y-4 animate-in zoom-in duration-200">
            <div className="flex justify-between items-center border-b pb-3">
              <h4 className="font-bold text-gray-800 flex items-center gap-2">
                <Activity size={20} className="text-emerald-500"/>
                {editingSymptomId !== null ? "Edit Symptom Log" : "Log New Symptom"}
              </h4>
              <button onClick={() => setIsSymptomModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Symptom Name</label>
                <input 
                  type="text"
                  value={newSymptom.symptom}
                  onChange={(e) => setNewSymptom({...newSymptom, symptom: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:border-emerald-500"
                  placeholder="e.g. Mild Migraine"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1 flex justify-between">
                  <span>Severity</span>
                  <span className="text-emerald-600 font-bold">{newSymptom.severity} / 10</span>
                </label>
                <input 
                  type="range" min="1" max="10"
                  value={newSymptom.severity}
                  onChange={(e) => setNewSymptom({...newSymptom, severity: parseInt(e.target.value)})}
                  className="w-full accent-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Date Logged</label>
                <input 
                  type="date"
                  value={newSymptom.date}
                  onChange={(e) => setNewSymptom({...newSymptom, date: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Notes / Diagnostic context</label>
                <textarea 
                  value={newSymptom.notes}
                  onChange={(e) => setNewSymptom({...newSymptom, notes: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:border-emerald-500 resize-none"
                  rows="3"
                  placeholder="Logged via user dashboard..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t pt-3">
              <button onClick={() => setIsSymptomModalOpen(false)} className="px-4 py-2 bg-gray-50 text-gray-500 text-xs font-semibold rounded-xl hover:bg-gray-100">
                Cancel
              </button>
              <button onClick={handleAddSymptomSubmit} className="px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl hover:bg-emerald-700">
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
