'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Sidebar from '@/components/Sidebar';

export default function VoiceAssistant() {
  const router = useRouter();
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [saved, setSaved] = useState(false);
  const recognitionRef = useRef<any>(null);
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';

  useEffect(()=>{
    if(!localStorage.getItem('token')){ router.push('/login'); return; }
    if(typeof window !== 'undefined' && !('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)){
      alert('Voice not supported in this browser. Use Chrome.');
    }
  },[]);

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognitionRef.current = recognition;

    recognition.onstart = () => setListening(true);
    recognition.onend   = () => setListening(false);

    recognition.onresult = (e:any) => {
      const t = Array.from(e.results)
        .map((r:any) => r[0].transcript)
        .join('');
      setTranscript(t);
    };

    recognition.start();
  };

  const stopAndProcess = () => {
    recognitionRef.current?.stop();
    setListening(false);
    if (transcript) processVoice();
  };

  const processVoice = async () => {
    if (!transcript.trim()) return;
    setProcessing(true); setResult(null); setSaved(false);
    try {
      const res = await axios.post(
        'http://localhost:5000/api/health/voice-command',
        { transcript },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResult(res.data);
      setHistory(h => [{
        transcript,
        result: res.data,
        time: new Date().toLocaleTimeString()
      }, ...h.slice(0,9)]);
    } catch(e){ console.log('Voice processing failed'); }
    setProcessing(false);
  };

  const saveMetrics = async () => {
    if (!result?.metrics) return;
    const metrics = Object.fromEntries(
      Object.entries(result.metrics).filter(([,v]) => v !== null)
    );
    if (!Object.keys(metrics).length) return;

    try {
      const dashRes = await axios.get(
        'http://localhost:5000/api/health/dashboard',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const last = dashRes.data.latestMetrics || {};

      await axios.post('http://localhost:5000/api/health/assessment', {
        height:            last.height || 170,
        weight:            metrics.weight || last.weight || 70,
        bloodPressure:     metrics.bloodPressure || last.bloodPressure || 120,
        glucose:           metrics.glucose || last.glucose || 95,
        cholesterol:       metrics.cholesterol || last.cholesterol || 180,
        heartRate:         metrics.heartRate || last.heartRate || 72,
        sleepHours:        metrics.sleepHours || last.sleepHours || 7,
        exerciseFrequency: metrics.exerciseFrequency || last.exerciseFrequency || 3,
        smoking:           last.smoking || false,
        alcohol:           last.alcohol || false,
        waterIntake:       metrics.waterIntake || last.waterIntake || 8,
        stressLevel:       metrics.stressLevel || last.stressLevel || 5,
        age:               last.age || 30,
      }, { headers: { Authorization: `Bearer ${token}` } });

      setSaved(true);
    } catch(e){ alert('Save failed'); }
  };

  const exampleCommands = [
    'My blood pressure today is 130 over 85',
    'I slept 7 hours last night and drank 6 glasses of water',
    'My glucose reading is 140 mg/dL',
    'I exercised 3 times this week and my stress level is 6',
    'My weight today is 78 kg',
  ];

  return (
    <div className="page-wrapper">
      <Sidebar/>
      <div className="page-main">
        <div style={{background:'#fff',padding:'16px 28px',
          borderBottom:'1px solid #e2e8f0'}}>
          <div style={{fontSize:16,fontWeight:700,color:'#1e293b'}}>
            🎤 Voice Health Assistant
          </div>
          <div style={{fontSize:12,color:'#94a3b8'}}>
            Speak your health metrics — AI extracts and saves automatically
          </div>
        </div>

        <div className="page-content">

          {/* VOICE BUTTON */}
          <div style={{background:'linear-gradient(135deg,#0f172a,#1e3a5f)',
            borderRadius:16,padding:'32px 20px',marginBottom:20,
            textAlign:'center'}}>
            <div style={{fontSize:13,color:'#94a3b8',marginBottom:20}}>
              Press and speak your health data naturally
            </div>

            {/* Mic button */}
            <div onClick={listening ? stopAndProcess : startListening}
              style={{width:90,height:90,borderRadius:'50%',margin:'0 auto 16px',
                background:listening?'#ef4444':'#38bdf8',
                display:'flex',alignItems:'center',justifyContent:'center',
                cursor:'pointer',fontSize:36,
                boxShadow:listening?'0 0 0 16px rgba(239,68,68,0.2)':
                  '0 0 0 8px rgba(56,189,248,0.15)',
                transition:'all 0.3s',transform:listening?'scale(1.1)':'scale(1)'}}>
              {listening ? '⏹' : '🎤'}
            </div>

            <div style={{fontSize:14,fontWeight:600,
              color:listening?'#ef4444':'#38bdf8',marginBottom:8}}>
              {listening ? 'Listening... Tap to stop' :
               processing ? '🤖 AI Processing...' :
               'Tap to Start Speaking'}
            </div>

            {/* Live transcript */}
            {transcript && (
              <div style={{background:'rgba(255,255,255,0.08)',borderRadius:10,
                padding:'12px 16px',maxWidth:400,margin:'0 auto',
                fontSize:14,color:'#e2e8f0',lineHeight:1.5}}>
                "{transcript}"
              </div>
            )}

            {/* Process button */}
            {transcript && !listening && (
              <button onClick={processVoice} disabled={processing}
                style={{marginTop:12,background:'#10b981',color:'#fff',
                  border:'none',padding:'10px 24px',borderRadius:8,
                  fontSize:13,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>
                {processing ? '🤖 Analyzing...' : '✓ Process Command'}
              </button>
            )}
          </div>

          {/* AI RESULT */}
          {result && (
            <div style={{background:'#fff',borderRadius:14,padding:'20px',
              border:'1px solid #e2e8f0',marginBottom:16}}>
              <div style={{fontSize:13,fontWeight:600,color:'#1e293b',marginBottom:12}}>
                🤖 AI Understood
              </div>

              {/* Response */}
              <div style={{background:'#f0fdf4',borderRadius:10,padding:'12px 14px',
                marginBottom:12}}>
                <div style={{fontSize:13,color:'#065f46',lineHeight:1.6}}>
                  ✅ {result.response}
                </div>
              </div>

              {/* Extracted metrics */}
              {result.metrics && Object.entries(result.metrics)
                .filter(([,v]) => v !== null).length > 0 && (
                <div style={{marginBottom:12}}>
                  <div style={{fontSize:11,fontWeight:600,color:'#64748b',
                    textTransform:'uppercase',marginBottom:8}}>
                    Extracted Metrics:
                  </div>
                  <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
                    {Object.entries(result.metrics)
                      .filter(([,v]) => v !== null)
                      .map(([k,v]:any)=>(
                        <span key={k} style={{background:'#eff6ff',color:'#1e40af',
                          fontSize:12,padding:'4px 12px',borderRadius:8,fontWeight:500}}>
                          {k}: <strong>{v}</strong>
                        </span>
                      ))}
                  </div>
                </div>
              )}

              {/* Missing metrics */}
              {result.missing?.length > 0 && (
                <div style={{background:'#fef3c7',borderRadius:8,
                  padding:'10px 12px',marginBottom:12}}>
                  <div style={{fontSize:11,color:'#92400e',marginBottom:4,fontWeight:600}}>
                    💬 You can also tell me:
                  </div>
                  <div style={{fontSize:12,color:'#78350f'}}>
                    {result.missing.join(' • ')}
                  </div>
                </div>
              )}

              {/* Save button */}
              {!saved ? (
                <button onClick={saveMetrics}
                  style={{background:'#0f172a',color:'#fff',border:'none',
                    padding:'10px 20px',borderRadius:8,fontSize:13,fontWeight:600,
                    cursor:'pointer',fontFamily:'inherit'}}>
                  💾 Save & Run AI Analysis
                </button>
              ) : (
                <div style={{display:'flex',gap:10,alignItems:'center'}}>
                  <div style={{background:'#d1fae5',color:'#065f46',
                    padding:'10px 16px',borderRadius:8,fontSize:13,fontWeight:600}}>
                    ✅ Saved! AI analysis running...
                  </div>
                  <button onClick={()=>router.push('/dashboard')}
                    style={{background:'#38bdf8',color:'#fff',border:'none',
                      padding:'10px 16px',borderRadius:8,fontSize:13,fontWeight:600,
                      cursor:'pointer',fontFamily:'inherit'}}>
                    View Dashboard →
                  </button>
                </div>
              )}
            </div>
          )}

          {/* EXAMPLE COMMANDS */}
          <div style={{background:'#fff',borderRadius:14,padding:'20px',
            border:'1px solid #e2e8f0',marginBottom:16}}>
            <div style={{fontSize:13,fontWeight:600,color:'#1e293b',marginBottom:12}}>
              💬 Example Voice Commands
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:8}}>
              {exampleCommands.map((cmd,i)=>(
                <div key={i}
                  onClick={()=>{ setTranscript(cmd); }}
                  style={{display:'flex',gap:10,padding:'10px 12px',
                    background:'#f8fafc',borderRadius:8,cursor:'pointer',
                    border:'1px solid #e2e8f0',alignItems:'center',
                    transition:'border-color 0.15s'}}>
                  <span style={{color:'#38bdf8',fontSize:16,flexShrink:0}}>🎤</span>
                  <div style={{fontSize:13,color:'#475569'}}>"{cmd}"</div>
                </div>
              ))}
            </div>
            <div style={{fontSize:11,color:'#94a3b8',marginTop:8}}>
              Click any example to use it, then press Process Command
            </div>
          </div>

          {/* HISTORY */}
          {history.length > 0 && (
            <div style={{background:'#fff',borderRadius:14,padding:'20px',
              border:'1px solid #e2e8f0'}}>
              <div style={{fontSize:13,fontWeight:600,color:'#1e293b',marginBottom:12}}>
                📋 Recent Commands
              </div>
              <div style={{display:'flex',flexDirection:'column',gap:8}}>
                {history.map((h:any,i:number)=>(
                  <div key={i} style={{padding:'10px 12px',background:'#f8fafc',
                    borderRadius:8,border:'1px solid #e2e8f0'}}>
                    <div style={{display:'flex',justifyContent:'space-between',
                      marginBottom:4}}>
                      <div style={{fontSize:12,color:'#64748b'}}>
                        🎤 "{h.transcript}"
                      </div>
                      <div style={{fontSize:10,color:'#94a3b8'}}>{h.time}</div>
                    </div>
                    <div style={{fontSize:11,color:'#10b981'}}>
                      ✅ {h.result?.response}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}