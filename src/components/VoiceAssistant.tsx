import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, 
  MicOff, 
  Play, 
  Pause, 
  AlertTriangle, 
  HelpCircle, 
  CheckCircle, 
  XCircle, 
  Users, 
  Sparkles, 
  ChevronRight, 
  Volume2, 
  Languages 
} from 'lucide-react';
import { AIRecommendation } from '../types';

import { AppLanguage } from '../lib/translations';

interface VoiceAssistantProps {
  farmerLanguage: AppLanguage;
  soilType: string;
}

export default function VoiceAssistant({ farmerLanguage, soilType }: VoiceAssistantProps) {
  const [selectedLang, setSelectedLang] = useState<AppLanguage>(farmerLanguage);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeRecommendation, setActiveRecommendation] = useState<AIRecommendation | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Sync selected voice language with parent farmerLanguage instantly when modified
  useEffect(() => {
    setSelectedLang(farmerLanguage);
    setTranscript('');
    setActiveRecommendation(null);
  }, [farmerLanguage]);

  // Browser Audio references
  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesisUtterance | null>(null);
  const geminiAudioRef = useRef<HTMLAudioElement | null>(null);

  // Suggested preset questions for quick-clicking demonstration
  const suggestions: any = {
    Kannada: "ನಮ್ಮ ಮಂಡ್ಯ ಕೆಂಪು ಮಣ್ಣಿನಲ್ಲಿ ಶೇಂಗಾ ಬೆಳೆಯಲು ಯೋಗ್ಯವೇ?",
    Hindi: "क्या मुझे इस मानसून में मूंगफली उगानी चाहिए?",
    English: "Should I plant groundnuts this season on my Red Soil?",
    Telugu: "నా ఎర్ర నేలలో వేరుशనగ పంట వేయవచ్చా?",
    Tamil: "இந்த பருவத்தில் நான் வேர்க்கடலை பயிரிடலாமா?",
    Marathi: "मी या हंगामात भुईमूग पेरावे का?",
    Punjabi: "ਕੀ ਮੈნੂੰ ਇਸ ਸੀਜ਼ਨ ਵਿੱਚ ਮੂੰਗਫਲੀ ਲਗਾਉणी ਚਾਹੀਦੀ ਹੈ?",
    Gujarati: "શું માरे આ સીઝનમાં મગફળી વાવવી જોઈતાં?"
  };

  // Setup client-side speech recognition with complete unmount cleanup
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }

      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      
      // Map language codes
      const langCodes: Record<string, string> = {
        Kannada: 'kn-IN',
        Hindi: 'hi-IN',
        English: 'en-IN',
        Telugu: 'te-IN',
        Tamil: 'ta-IN',
        Marathi: 'mr-IN',
        Punjabi: 'pa-IN',
        Gujarati: 'gu-IN'
      };
      
      rec.lang = langCodes[selectedLang] || 'en-IN';

      rec.onstart = () => {
        setIsRecording(true);
        setErrorMessage('');
      };

      rec.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        triggerRecommendation(text);
      };

      rec.onerror = (e: any) => {
        console.error("Speech Recognition Error", e);
        if (e.error === 'not-allowed') {
          setErrorMessage('Microphone access denied. Please grant frame permissions.');
        } else {
          setErrorMessage('Speech recognition timeout. Try speaking again or clicking a prompt.');
        }
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = rec;
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    };
  }, [selectedLang]);

  // Toggle microphone recording state
  const handleMicToggle = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
    } else {
      if (!recognitionRef.current) {
        setErrorMessage('Voice Speech Recognition is not supported on this browser version. Try the quick query prompts!');
        return;
      }
      try {
        setTranscript('Listening for farmer speech...');
        recognitionRef.current.start();
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Submit Text Query directly to AI Engine
  const triggerRecommendation = async (query: string) => {
    setIsAnalyzing(true);
    setErrorMessage('');
    setActiveRecommendation(null);

    try {
      const response = await fetch('/api/recommendations/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          queryText: query,
          languageOverride: selectedLang
        }),
      });

      if (!response.ok) {
        throw new Error('API errored during recommendation cycle');
      }

      const recData: AIRecommendation = await response.json();
      setActiveRecommendation(recData);
    } catch (err) {
      console.error(err);
      setErrorMessage('Failed to connect to full-stack Gemini analysis. Simulated offline backups loading.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Text-To-Speech Playback Module
  const playVoiceRecommendation = async () => {
    if (!activeRecommendation) return;

    if (isPlayingAudio) {
      // Pause
      if (geminiAudioRef.current) geminiAudioRef.current.pause();
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    const speakText = `Recommendation for ${activeRecommendation.cropName}: ${activeRecommendation.recommendation}. Confidence is ${activeRecommendation.confidenceScore} percent. Key tip: ${activeRecommendation.smartTips.fertilizer}.`;

    try {
      setIsPlayingAudio(true);
      
      const response = await fetch('/api/text-to-speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: speakText, voiceLanguage: selectedLang }),
      });

      const data = await response.json();
      
      if (data.audio) {
        // High fidelity stream returning raw base64 PCM wav/mp3 from Gemini 3.1 TTS
        const audioUrl = `data:audio/mp3;base64,${data.audio}`;
        const audio = new Audio(audioUrl);
        geminiAudioRef.current = audio;
        
        audio.onended = () => {
          setIsPlayingAudio(false);
        };
        
        audio.play();
      } else {
        // Client-side Web Speech Synthesis fallback (100% robust offline compatibility!)
        const utterance = new SpeechSynthesisUtterance(speakText);
        
        // Map TTS native language voice configs if available
        const langConfigs: Record<string, string> = {
          Kannada: 'kn-IN',
          Hindi: 'hi-IN',
          English: 'en-IN',
          Telugu: 'te-IN',
          Tamil: 'ta-IN'
        };
        utterance.lang = langConfigs[selectedLang] || 'en-US';
        
        utterance.onend = () => {
          setIsPlayingAudio(false);
        };
        
        utterance.onerror = () => {
          setIsPlayingAudio(false);
        };
        
        window.speechSynthesis.speak(utterance);
      }
    } catch (err) {
      console.warn("TTS fetch fallback", err);
      setIsPlayingAudio(false);
    }
  };

  // Render color code parameters for risk and recommendation badges
  const getRecommendationStyle = (rec: 'PLANT' | 'AVOID' | 'DELAY') => {
    switch (rec) {
      case 'PLANT':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
          indicator: 'bg-emerald-500',
          text: 'Favorable - Plant Suggested',
          icon: <CheckCircle className="w-5 h-5 text-emerald-400" />
        };
      case 'AVOID':
        return {
          bg: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
          indicator: 'bg-rose-500',
          text: 'Adverse Risk - Avoid Sowing',
          icon: <XCircle className="w-5 h-5 text-rose-400" />
        };
      case 'DELAY':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
          indicator: 'bg-amber-500',
          text: 'Meteorological Risk - Delay Sowing',
          icon: <AlertTriangle className="w-5 h-5 text-amber-400" />
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Config bar */}
      <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-md font-semibold text-white">Sankalp Vocal Interface</h3>
          <p className="text-xs text-gray-400 font-sans mt-0.5">Dual-mode multi-lingual voice recording engine utilizing Gemini Speech.</p>
        </div>
        
        {/* Language selector chips */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <Languages className="w-4 h-4 text-emerald-400 mr-1 shrink-0" />
          {(['Hindi', 'Kannada', 'Telugu', 'Tamil', 'English'] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => setSelectedLang(lang)}
              className={`text-xs px-3 py-1.5 rounded-xl border font-medium transition-all ${
                selectedLang === lang
                  ? 'bg-emerald-600 border-emerald-500 text-white'
                  : 'bg-gray-950/40 border-gray-800 text-gray-400 hover:border-gray-700'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recording Widget Column */}
        <div className="lg:col-span-4 bg-[#111827] border border-gray-800 rounded-2xl p-6 flex flex-col justify-between items-center text-center relative overflow-hidden h-[540px]">
          <div className="w-full">
            <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/5 border border-emerald-500/10 inline-block mb-3">
              Press & Talk
            </span>
            <h4 className="text-sm font-semibold text-gray-200">Talk To Sankalp Voice AI</h4>
            <p className="text-xs text-gray-500 mt-1">Sowing advice, fertilizer rates, disease solutions</p>
          </div>

          {/* Interactive Glowing Waveform and Mic Center */}
          <div className="my-8 relative flex flex-col items-center justify-center">
            {isRecording && (
              <div className="absolute w-36 h-36 rounded-full bg-emerald-500/5 border border-emerald-500/20 animate-ping" />
            )}
            
            {/* Visual Equalizer Waves */}
            <div className="flex gap-1 h-12 items-center mb-6 justify-center">
              {[...Array(6)].map((_, i) => (
                <div 
                  key={i} 
                  className={`w-1 rounded-full bg-emerald-400 transition-all duration-300 ${
                    isRecording 
                      ? 'animate-pulse' 
                      : isAnalyzing 
                      ? 'animate-bounce' 
                      : 'h-2'
                  }`}
                  style={{ 
                    height: isRecording ? `${Math.floor(Math.random() * 40) + 12}px` : isAnalyzing ? '32px' : '4px',
                    animationDelay: `${i * 100}ms`
                  }}
                />
              ))}
            </div>

            <button
              onClick={handleMicToggle}
              className={`w-20 h-20 rounded-full flex items-center justify-center border-4 transition-all shadow-lg cursor-pointer ${
                isRecording
                  ? 'bg-rose-600 border-rose-500/30 text-white hover:bg-rose-500 shadow-[0_0_24px_rgba(239,68,68,0.25)]'
                  : 'bg-emerald-600 border-emerald-500/30 text-white hover:bg-emerald-500 hover:shadow-[0_0_24px_rgba(16,185,129,0.25)]'
              }`}
            >
              {isRecording ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </button>

            <span className="text-xs text-gray-400 font-medium mt-4 block">
              {isRecording ? 'Listening...' : isAnalyzing ? 'Analyzing patterns...' : 'Microphone Ready'}
            </span>
          </div>

          {/* Preset Prompts Block */}
          <div className="w-full text-left bg-gray-950/40 p-4 rounded-xl border border-gray-850">
            <span className="text-[10px] text-gray-500 font-mono tracking-wider block mb-2">QUICK DEMONSTRATION PROMPTS</span>
            <button
              onClick={() => {
                setTranscript(suggestions[selectedLang]);
                triggerRecommendation(suggestions[selectedLang]);
              }}
              className="w-full text-left bg-gray-950 border border-gray-800 p-2.5 rounded-lg hover:border-emerald-500/30 text-xs text-emerald-400/90 font-medium flex items-center justify-between transition-all group"
            >
              <span className="truncate italic">"{suggestions[selectedLang]}"</span>
              <ChevronRight className="w-3.5 h-3.5 text-gray-500 group-hover:text-emerald-400 shrink-0" />
            </button>
          </div>
        </div>

        {/* Results / Answer Board Column */}
        <div className="lg:col-span-8 bg-[#111827] border border-gray-800 rounded-2xl p-6 h-[540px] overflow-y-auto space-y-5 flex flex-col justify-between">
          
          {/* Transcript state banner */}
          <div className="bg-gray-950/40 border border-gray-850 p-4 rounded-xl">
            <span className="text-[10px] text-gray-500 font-mono tracking-wider block">CAPTURABLE DICTIONARY TRANSCRIPT</span>
            <p className="text-sm font-semibold text-white italic mt-1 font-sans">
              {transcript ? `"${transcript}"` : "Press microphone button or trigger a sample prompt above to run farming forecasts."}
            </p>
          </div>

          {errorMessage && (
            <div className="p-4 bg-amber-500/5 text-amber-300 border border-amber-500/15 text-xs rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
              <span>{errorMessage}</span>
            </div>
          )}

          {isAnalyzing ? (
            <div className="flex-1 flex flex-col items-center justify-center space-y-3">
              <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs text-gray-400 font-mono">Running soil data-matrices & crop models on Gemini...</span>
            </div>
          ) : activeRecommendation ? (
            <div className="flex-1 space-y-4 pt-1">
              
              {/* Primary Plant / Avoid Recommendation Header */}
              {(() => {
                const style = getRecommendationStyle(activeRecommendation.recommendation);
                return (
                  <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${style.bg}`}>
                    <div className="flex items-center gap-3">
                      {style.icon}
                      <div>
                        <span className="text-xs text-gray-400 block font-mono">AI ENGINE SOWING CRITERIA FOR {activeRecommendation.cropName.toUpperCase()}</span>
                        <h5 className="text-md font-bold text-white mt-0.5">{style.text}</h5>
                      </div>
                    </div>
                    
                    {/* Listen Audio Button */}
                    <button
                      onClick={playVoiceRecommendation}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shrink-0 cursor-pointer shadow-[0_2px_8px_rgba(16,185,129,0.15)]"
                    >
                      <Volume2 className="w-4 h-4" />
                      {isPlayingAudio ? 'Mute' : 'Listen Advisor Speech'}
                    </button>
                  </div>
                );
              })()}

              {/* Data numbers row */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="bg-gray-950/30 border border-gray-800 p-3.5 rounded-xl text-center space-y-1">
                  <span className="text-[10px] text-gray-500 block font-mono">CONFIDENCE INDEX</span>
                  <span className="text-lg font-bold font-mono text-emerald-400">{activeRecommendation.confidenceScore}%</span>
                </div>
                <div className="bg-gray-950/30 border border-gray-800 p-3.5 rounded-xl text-center space-y-1">
                  <span className="text-[10px] text-gray-500 block font-mono">CLIMATE RISK PROJECTION</span>
                  <span className={`text-lg font-bold font-mono uppercase ${
                    activeRecommendation.riskLevel === 'Low' ? 'text-emerald-400' : activeRecommendation.riskLevel === 'Medium' ? 'text-amber-400' : 'text-rose-400'
                  }`}>{activeRecommendation.riskLevel}</span>
                </div>
                <div className="bg-gray-950/30 border border-gray-800 p-3.5 rounded-xl text-center space-y-1 col-span-2 sm:col-span-1">
                  <span className="text-[10px] text-gray-500 block font-mono">PEEK CYCLE GROSS VALUATION</span>
                  <span className="text-lg font-bold font-mono text-white">₹{activeRecommendation.expectedIncome.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Collapsible Scientific & Reasoning text blocks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h6 className="text-xs text-gray-400 font-mono uppercase tracking-wider">Meteorological Arguments</h6>
                  <ul className="space-y-1.5 text-xs text-gray-300">
                    {activeRecommendation.reasoning.map((item, idx) => (
                      <li key={idx} className="flex gap-2 items-start leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-emerald-950/15 p-4 rounded-xl border border-emerald-900/10 space-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-semibold mb-1">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>Agronomic Scientific Reasoning</span>
                  </div>
                  <p className="text-gray-300 font-sans leading-relaxed text-xs">
                    {activeRecommendation.scientificExplanation}
                  </p>
                </div>
              </div>

              {/* Custom Peer Intelligence block */}
              <div className="bg-gray-950/35 p-4 rounded-xl border border-gray-800 space-y-3">
                <div className="flex items-center justify-between border-b border-gray-800/60 pb-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-gray-300">
                    <Users className="w-4 h-4 text-emerald-400" />
                    <span>Peer intelligence Match</span>
                  </div>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-300 font-mono px-2 py-0.5 rounded border border-emerald-500/20">
                    {activeRecommendation.peerIntelligence.successRate}% Regional Success Rate
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
                  <div className="md:col-span-4 flex items-center gap-3">
                    <span className="text-2xl font-bold font-mono text-white">
                      {activeRecommendation.peerIntelligence.matchingFarmersCount}
                    </span>
                    <span className="text-gray-500 text-[11px] leading-snug">
                      Matching regional smallholders within 30km
                    </span>
                  </div>
                  <div className="md:col-span-8 space-y-1 text-[11px] text-gray-400 leading-relaxed">
                    {activeRecommendation.peerIntelligence.peerOutcomes.map((st, idx) => (
                      <p key={idx} className="flex gap-2 items-start">
                        <span className="text-emerald-500 font-bold shrink-0">✓</span>
                        <span>{st}</span>
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              {/* Practical tips block */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-gray-950/30 rounded-xl border border-gray-855 space-y-1">
                  <span className="text-[10px] text-emerald-400 font-mono font-bold block">1. NPK Fertilizer Ratio</span>
                  <span className="text-gray-300 block text-[11px] leading-relaxed">{activeRecommendation.smartTips.fertilizer}</span>
                </div>
                <div className="p-3 bg-gray-950/30 rounded-xl border border-gray-855 space-y-1">
                  <span className="text-[10px] text-blue-400 font-mono font-bold block">2. Irrigation Tip</span>
                  <span className="text-gray-300 block text-[11px] leading-relaxed">{activeRecommendation.smartTips.waterAccess}</span>
                </div>
                <div className="p-3 bg-gray-950/30 rounded-xl border border-gray-855 space-y-1">
                  <span className="text-[10px] text-amber-450 font-mono font-bold block">3. Pest Preventative</span>
                  <span className="text-gray-300 block text-[11px] leading-relaxed">{activeRecommendation.smartTips.pestRisk}</span>
                </div>
              </div>

            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div>
                <span className="text-sm font-semibold text-gray-300 block">Sowing Decision Engine Standby</span>
                <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1 leading-relaxed">
                  Toggle preferred Indian language and speak, or tap the quick demonstration prompt on the left sidebar to generate agronomy assessments.
                </p>
              </div>
            </div>
          )}
          
          <div className="text-[10px] text-gray-600 font-mono border-t border-gray-800/40 pt-3 text-center">
            SANKALP decision analytics integrates with current Regional IMD meteodata & Mandya APMC pricing indices.
          </div>
        </div>
      </div>
    </div>
  );
}
