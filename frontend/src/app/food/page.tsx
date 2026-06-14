'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Sidebar from '@/components/Sidebar';

export default function FoodAnalyzer() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  
  
  // Vision AI States
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [base64Data, setBase64Data] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageFile, setImageFile] = useState<File|null>(null);
const [imageLoading, setImageLoading] = useState(false);

  // Camera States
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!localStorage.getItem('token')) router.push('/login');
    
    // Cleanup camera on unmount
    return () => stopCamera();
  }, []);

  // 1. Handle Text Analysis
  const analyzeText = async (food?: string) => {
    const item = food || query.trim();
    if (!item) return;
    executeAnalysis('http://localhost:5000/api/health/analyze-food', { foodItem: item }, item);
  };

  // 2. Handle File Upload
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setImagePreview(base64String);
      setBase64Data(base64String);
      setQuery(''); 
    };
    reader.readAsDataURL(file);
  };

  // 3. Handle Live Camera
  const startCamera = async () => {
    try {
      clearImage();
      // 'environment' favors the rear camera on mobile
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      streamRef.current = stream;
      setIsCameraOpen(true);
      setQuery('');
    } catch (err) {
      alert('Camera access denied or unavailable.');
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const base64 = canvas.toDataURL('image/jpeg', 0.8); // 0.8 compresses it slightly for faster upload
      setImagePreview(base64);
      setBase64Data(base64);
      stopCamera();
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  // 4. Handle Image Analysis (for both Upload and Camera)
const analyzeImage = async () => {
    if (!base64Data) return;
    
    // 👇 FIX: Strip the "data:image/jpeg;base64," prefix before sending to backend
    const pureBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;

    executeAnalysis(
      'http://localhost:5000/api/health/analyze-food-image', 
      { base64Image: pureBase64 }, 
      'Scanned Image'
    );
  };

  const executeAnalysis = async (endpoint: string, payload: any, historyLabel: string) => {
    setLoading(true); 
    setResult(null);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(endpoint, payload, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      setResult(res.data.food);
      setHistory(h => [{ item: historyLabel, result: res.data.food }, ...h.slice(0,9)]);
      
      setQuery('');
      clearImage();
    } catch(e:any) {
      alert('Analysis failed: ' + (e.response?.data?.message || e.message));
    }
    setLoading(false);
  };

  const clearImage = () => {
    setImagePreview(null);
    setBase64Data(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    stopCamera();
  };

  // UI Helpers
  const scoreColor = (s:number) => s >= 7 ? '#10b981' : s >= 5 ? '#f59e0b' : '#ef4444';
  const scoreBg = (s:number) => s >= 7 ? '#d1fae5' : s >= 5 ? '#fef3c7' : '#fee2e2';
  const scoreLabel = (s:number) => s >= 7 ? 'Healthy' : s >= 5 ? 'Moderate' : 'Unhealthy';

  return (
    <div className="layout-wrapper">
      <Sidebar/>
      <div className="main-container">

        {/* TOPBAR */}
        <div className="topbar">
          <div className="topbar-title">🥗 AI Food & Vision Analyzer</div>
          <div className="topbar-subtitle">Powered by Ollama Vision — Multimodal nutritional scanning</div>
        </div>

        <div className="content-scroll">

{/* IMAGE UPLOAD */}
<div style={{marginTop:16,paddingTop:16,borderTop:'1px solid rgba(99,102,241,0.2)'}}>
  <div style={{fontSize:10,color:'#52525b',fontFamily:'monospace',marginBottom:8}}>
    OR UPLOAD FOOD IMAGE (requires LLaVA model):
  </div>
  <div style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap'}}>
    <label style={{background:'rgba(99,102,241,0.15)',border:'1px solid #312e81',
      color:'#a5b4fc',padding:'8px 16px',borderRadius:8,fontSize:12,
      cursor:'pointer',fontWeight:500}}>
      📷 Choose Image
      <input type="file" accept="image/*" style={{display:'none'}}
        onChange={e=>{
          const file = e.target.files?.[0];
          if (!file) return;
          setImageFile(file);
          const reader = new FileReader();
          reader.onload = ev => setImagePreview(ev.target?.result as string);
          reader.readAsDataURL(file);
        }}/>
    </label>
    {imageFile && (
      <span style={{fontSize:11,color:'#71717a'}}>{imageFile.name}</span>
    )}
    {imagePreview && (
      <button
        onClick={async()=>{
          setImageLoading(true); setResult(null);
          try {
            const token = localStorage.getItem('token');
            const res = await axios.post(
              'http://localhost:5000/api/health/analyze-food-image',
              { base64Image: imagePreview },
              { headers:{ Authorization:`Bearer ${token}` }, timeout:60000 }
            );
            setResult(res.data.food);
            setHistory(h=>[{ item:res.data.food.foodName, result:res.data.food }, ...h.slice(0,9)]);
            setImagePreview(null); setImageFile(null);
          } catch(e:any){
            alert('Image analysis failed: ' + (e.response?.data?.message || e.message));
          }
          setImageLoading(false);
        }}
        style={{background:'#6366f1',border:'none',color:'#fff',
          padding:'8px 16px',borderRadius:8,fontSize:12,fontWeight:600,
          cursor:'pointer',fontFamily:'inherit'}}>
        {imageLoading ? '🤖 Analyzing image...' : '🔍 Analyze Image'}
      </button>
    )}
  </div>

  {/* Image preview */}
  {imagePreview && (
    <div style={{marginTop:10,position:'relative',width:'fit-content'}}>
      <img src={imagePreview} alt="Food"
        style={{maxHeight:120,maxWidth:200,borderRadius:8,
          border:'1px solid #27272a',objectFit:'cover'}}/>
      <button onClick={()=>{ setImagePreview(null); setImageFile(null); }}
        style={{position:'absolute',top:-6,right:-6,background:'#ef4444',
          border:'none',color:'#fff',width:20,height:20,borderRadius:'50%',
          cursor:'pointer',fontSize:11,display:'flex',alignItems:'center',
          justifyContent:'center'}}>
        ✕
      </button>
    </div>
  )}

  <div style={{fontSize:10,color:'#52525b',marginTop:8}}>
    ⚠️ Requires <code style={{color:'#818cf8'}}>ollama pull llava</code> — large model (~4GB)
  </div>
</div>

          {/* LOADING ANIMATION */}
          {loading && (
            <div className="card loading-card">
              <div className="ai-core">
                <div className="core-glow"></div>
                <div className="core-scanner"></div>
                <div className="core-icon">{base64Data ? '👁️' : '🍱'}</div>
              </div>
              <div className="loading-text">
                {base64Data ? 'Processing visual data matrix...' : 'Synthesizing nutritional data...'}
              </div>
              <div className="loading-subtext">Cross-referencing with patient risk profile</div>
            </div>
          )}

          {/* RESULT DISPLAY */}
          {result && !loading && (
            <div className="result-container">
              <div className="result-header">
                <div className="result-header-left">
                  <div className="food-name">{result.foodName}</div>
                  <div className="food-verdict" style={{color:scoreColor(result.healthScore)}}>{result.verdict}</div>
                  <div className="food-reason">{result.reason}</div>
                </div>
                <div className="score-container">
                  <div className="score-circle" style={{ background: scoreBg(result.healthScore), border: `3px solid ${scoreColor(result.healthScore)}` }}>
                    <div className="score-value" style={{color:scoreColor(result.healthScore)}}>{result.healthScore}</div>
                    <div className="score-max" style={{color:scoreColor(result.healthScore)}}>/10</div>
                  </div>
                  <div className="score-label">{scoreLabel(result.healthScore)}</div>
                </div>
              </div>

              <div className="grid-4">
                {[
                  {l:'Calories', v:result.calories,  u:'kcal', c:'#fbbf24'},
                  {l:'Protein',  v:result.protein,   u:'g',    c:'#34d399'},
                  {l:'Carbs',    v:result.carbs,      u:'g',    c:'#38bdf8'},
                  {l:'Fat',      v:result.fat,        u:'g',    c:'#f87171'},
                  {l:'Fiber',    v:result.fiber,      u:'g',    c:'#a78bfa'},
                  {l:'Sugar',    v:result.sugar,      u:'g',    c:'#fb923c'},
                  {l:'Sodium',   v:result.sodium,     u:'mg',   c:'#94a3b8'},
                  {l:'Score',    v:result.healthScore,u:'/10',  c:scoreColor(result.healthScore)},
                ].map(n=>(
                  <div key={n.l} className="card metric-card">
                    <div className="metric-label">{n.l}</div>
                    <div className="metric-value" style={{color: n.c}}>{n.v}</div>
                    <div className="metric-unit">{n.u}</div>
                  </div>
                ))}
              </div>

              <div className="grid-2">
                <div className="card">
                  <div className="section-title">✅ Safe for / ❌ Avoid if</div>
                  <div className="list-group">
                    {result.safeFor?.map((s:string,i:number)=>(<div key={`s-${i}`} className="list-item"><span className="icon-safe">✓</span><span className="item-text">{s}</span></div>))}
                    {result.avoidFor?.map((s:string,i:number)=>(<div key={`a-${i}`} className="list-item"><span className="icon-avoid">✗</span><span className="item-text">{s}</span></div>))}
                  </div>
                </div>
                <div className="card">
                  <div className="section-title">🔄 Alternatives</div>
                  {result.alternatives?.map((alt:string,i:number)=>(
                    <div key={i} className="alt-item" onClick={()=>analyzeText(alt)}><span className="icon-arrow">→</span><span className="alt-text">{alt}</span></div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* HISTORY */}
          {history.length > 0 && !loading && (
            <div className="card">
              <div className="history-title">📋 Recent Analyses</div>
              <div className="history-tags">
                {history.map((h:any,i:number)=>(
                  <button key={i} onClick={()=>setResult(h.result)} className="history-btn">
                    <span style={{color:scoreColor(h.result.healthScore)}}>●</span>{h.item}
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

      <style>{`
        /* Base styles */
        .layout-wrapper { display: flex; min-height: 100vh; background: #09090b; color: #f4f4f5; font-family: 'Inter', sans-serif; }
        .main-container { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
        .content-scroll { flex: 1; overflow-y: auto; padding: 24px 28px; display: flex; flex-direction: column; gap: 20px; }
        .card { background: #18181b; border-radius: 12px; padding: 20px; border: 1px solid #27272a; }
        .topbar { background: rgba(9, 9, 11, 0.95); padding: 16px 28px; border-bottom: 1px solid #27272a; flex-shrink: 0; }
        .topbar-title { font-size: 18px; font-weight: 700; color: #fafafa; }
        .topbar-subtitle { font-size: 12px; color: #71717a; margin-top: 4px; }

        /* Input Grid */
        .input-card { background: linear-gradient(135deg, #0f172a, #1e1b4b); border: 1px solid #312e81; padding: 24px; }
        .input-grid { display: flex; align-items: stretch; gap: 24px; }
        .text-input-section, .image-input-section { flex: 1; display: flex; flex-direction: column; }
        .section-label { font-size: 11px; color: #818cf8; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 16px; align-items: center; }
        
        .divider { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; }
        .divider-line { width: 1px; flex: 1; background: #3730a3; opacity: 0.5; }
        .divider-text { font-size: 10px; color: #6366f1; font-weight: 700; font-family: monospace; }

        /* Inputs & Buttons */
        .search-input-group { display: flex; gap: 12px; margin-bottom: 16px; }
        .search-input { flex: 1; background: rgba(0,0,0,0.2); border: 1px solid #3730a3; border-radius: 8px; padding: 12px 16px; color: #f4f4f5; font-size: 14px; outline: none; transition: border-color 0.2s; }
        .search-input:focus { border-color: #6366f1; }
        .search-input:disabled { opacity: 0.5; cursor: not-allowed; }
        
        .btn-primary { background: #6366f1; border: none; color: #fff; padding: 12px 24px; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; transition: background 0.2s; white-space: nowrap; }
        .btn-primary:hover:not(:disabled) { background: #4f46e5; }
        .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
        .btn-secondary { background: transparent; border: 1px solid #ef4444; color: #ef4444; padding: 12px 24px; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
        .btn-secondary:hover { background: rgba(239, 68, 68, 0.1); }
        .btn-clear-small { background: transparent; color: #818cf8; border: none; font-size: 11px; cursor: pointer; text-decoration: underline; padding: 0; }
        .vision-btn { background: #10b981; }
        .vision-btn:hover:not(:disabled) { background: #059669; }

        /* Vision Options */
        .vision-options { display: flex; gap: 12px; height: 100%; min-height: 120px; }
        .upload-zone { flex: 1; border: 2px dashed #3730a3; border-radius: 12px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(0,0,0,0.2); cursor: pointer; transition: all 0.2s; padding: 20px; text-align: center; }
        .upload-zone:hover { border-color: #6366f1; background: rgba(99,102,241,0.05); }
        .camera-zone { border-color: #10b981; }
        .camera-zone:hover { border-color: #34d399; background: rgba(16, 185, 129, 0.05); }
        .upload-icon { font-size: 32px; margin-bottom: 8px; }
        .upload-text { font-size: 14px; font-weight: 600; color: #c7d2fe; }

        .preview-zone { display: flex; flex-direction: column; gap: 12px; height: 100%; }
        .image-preview { width: 100%; height: 200px; object-fit: cover; border-radius: 12px; border: 1px solid #3730a3; background: #000; }
        .live-video { transform: scaleX(-1); /* mirrors camera slightly for natural feel */ }
        .preview-actions { display: flex; gap: 12px; }
        .preview-actions button { flex: 1; }

        .popular-tags { display: flex; flex-wrap: wrap; gap: 8px; }
        .tag-btn { background: rgba(99, 102, 241, 0.15); border: 1px solid #312e81; color: #a5b4fc; padding: 6px 14px; border-radius: 20px; font-size: 12px; cursor: pointer; }

        /* Loading & Results */
        .loading-card { text-align: center; padding: 4rem 2rem; }
        .ai-core { position: relative; width: 80px; height: 80px; margin: 0 auto 24px auto; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: rgba(99, 102, 241, 0.1); border: 2px solid rgba(99, 102, 241, 0.3); overflow: hidden; }
        .core-glow { position: absolute; inset: 0; border-radius: 50%; box-shadow: 0 0 20px rgba(99, 102, 241, 0.5); animation: pulse-glow 2s infinite ease-in-out; }
        .core-scanner { position: absolute; top: -100%; left: 0; width: 100%; height: 10px; background: rgba(129, 140, 248, 0.8); animation: scan-line 1.5s infinite linear; }
        .core-icon { font-size: 32px; z-index: 2; animation: float 3s infinite ease-in-out; }
        .loading-text { font-size: 15px; color: #e2e8f0; font-family: monospace; font-weight: 600; margin-bottom: 8px; }
        
        .result-container { display: flex; flex-direction: column; gap: 16px; }
        .result-header { background: linear-gradient(135deg, #18181b, #1e293b); border-radius: 12px; padding: 24px; border: 1px solid #334155; display: flex; justify-content: space-between; align-items: center; }
        .food-name { font-size: 24px; font-weight: 800; }
        .food-verdict { font-size: 15px; font-weight: 700; margin-bottom: 8px; }
        .score-circle { width: 80px; height: 80px; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; }
        .score-value { font-size: 24px; font-weight: 800; line-height: 1; }
        
        .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
        .metric-card { text-align: center; padding: 16px; }
        .metric-label { font-size: 10px; color: #71717a; font-family: monospace; }
        .metric-value { font-size: 22px; font-weight: 800; }

        .list-item { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; font-size: 13px; text-transform: capitalize; }
        .icon-safe { color: #34d399; }
        .icon-avoid { color: #f87171; }
        .alt-item { padding: 10px; background: rgba(99, 102, 241, 0.1); border-radius: 8px; margin-bottom: 8px; cursor: pointer; font-size: 13px; color: #c7d2fe; }

        /* History */
        .history-title { font-size: 13px; font-weight: 700; color: #fafafa; margin-bottom: 12px; }
        .history-tags { display: flex; flex-wrap: wrap; gap: 8px; }
        .history-btn { background: #27272a; border: 1px solid #3f3f46; color: #d4d4d8; padding: 8px 16px; border-radius: 8px; font-size: 12px; cursor: pointer; font-family: inherit; display: flex; align-items: center; gap: 8px; transition: background 0.2s; }

        @keyframes scan-line { 0% { top: -10%; opacity: 0; } 10%, 90% { opacity: 1; } 100% { top: 110%; opacity: 0; } }
        @keyframes pulse-glow { 0%, 100% { transform: scale(1); opacity: 0.5; } 50% { transform: scale(1.1); opacity: 1; } }
        @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }

        @media (max-width: 900px) {
          .input-grid { flex-direction: column; }
          .divider-line { width: 100%; height: 1px; }
          .divider { flex-direction: row; margin: 16px 0; }
          .grid-4 { grid-template-columns: repeat(2, 1fr); }
          .grid-2 { grid-template-columns: 1fr; }
          .vision-options { flex-direction: row; }
        }
      `}</style>
    </div>
  );
}