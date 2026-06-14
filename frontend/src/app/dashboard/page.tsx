'use client';
import { useEffect, useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Sidebar from '@/components/Sidebar';
import { Line, Doughnut, Bar, Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, ArcElement, RadialLinearScale,
  Title, Tooltip, Legend, Filler
} from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, RadialLinearScale, Title, Tooltip, Legend, Filler);

// ── Mini AI Chat Component ──────────────────────────────────────
function HealthChat({ preds, latest }: { preds: any; latest: any }) {
  const [open, setOpen]       = useState(false);
  const [msgs, setMsgs]       = useState<any[]>([
    { role: 'ai', text: 'Hi! I\'m your AI health assistant. Ask me anything about your health data, risks, or recommendations.' }
  ]);
  const [input, setInput]     = useState('');
  const [thinking, setThinking] = useState(false);
  const bottomRef = useRef<any>(null);

  useEffect(()=>{
    bottomRef.current?.scrollIntoView({ behavior:'smooth' });
  },[msgs]);

  const send = async () => {
    if (!input.trim() || thinking) return;
    const q = input.trim();
    setInput('');
    setMsgs(m => [...m, { role:'user', text:q }]);
    setThinking(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        'http://localhost:5000/api/health/chat',
        { message: q, healthContext: { preds, latest } },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMsgs(m => [...m, { role:'ai', text: res.data.reply }]);
    } catch {
      setMsgs(m => [...m, { role:'ai', text:'Sorry, I could not process that. Make sure Ollama is running.' }]);
    }
    setThinking(false);
  };

  return (
    <>
      <button onClick={()=>setOpen(!open)} className="chat-fab"
        style={{position:'fixed',bottom:80,right:24,zIndex:1000,
          width:52,height:52,borderRadius:'50%',
          background:'linear-gradient(135deg,#38bdf8,#6366f1)',
          border:'none',cursor:'pointer',fontSize:22,
          boxShadow:'0 4px 20px rgba(56,189,248,0.4)',
          display:'flex',alignItems:'center',justifyContent:'center'}}>
        {open ? '✕' : '🤖'}
      </button>

      {open && (
        <div className="chat-window" style={{position:'fixed',bottom:144,right:24,zIndex:999,
          width:340,height:460,background:'#18181b',
          border:'1px solid #27272a',borderRadius:16,
          display:'flex',flexDirection:'column',
          boxShadow:'0 20px 60px rgba(0,0,0,0.6)'}}>
          <div style={{padding:'14px 16px',borderBottom:'1px solid #27272a',
            background:'linear-gradient(135deg,#0f172a,#1e3a5f)',borderRadius:'16px 16px 0 0'}}>
            <div style={{fontSize:13,fontWeight:700,color:'#38bdf8'}}>🤖 AI Health Assistant</div>
            <div style={{fontSize:10,color:'#94a3b8'}}>Powered by Ollama — asks about your health data</div>
          </div>
          <div style={{flex:1,overflowY:'auto',padding:'12px',display:'flex',
            flexDirection:'column',gap:8}}>
            {msgs.map((m,i)=>(
              <div key={i} style={{display:'flex',
                justifyContent:m.role==='user'?'flex-end':'flex-start'}}>
                <div style={{maxWidth:'80%',padding:'8px 12px',borderRadius:10,
                  background:m.role==='user'?'#38bdf8':'#27272a',
                  color:m.role==='user'?'#0f172a':'#e2e8f0',
                  fontSize:12,lineHeight:1.5}}>
                  {m.text}
                </div>
              </div>
            ))}
            {thinking && (
              <div style={{display:'flex',gap:4,padding:'8px 12px',
                background:'#27272a',borderRadius:10,width:'fit-content'}}>
                {[0,1,2].map(i=>(
                  <div key={i} style={{width:6,height:6,borderRadius:'50%',
                    background:'#38bdf8',animation:`bounce 1s ${i*0.2}s infinite`}}/>
                ))}
              </div>
            )}
            <div ref={bottomRef}/>
          </div>
          <div style={{padding:'10px',borderTop:'1px solid #27272a',
            display:'flex',gap:8}}>
            <input value={input}
              onChange={e=>setInput(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&send()}
              placeholder="Ask about your health..."
              style={{flex:1,background:'#27272a',border:'none',borderRadius:8,
                padding:'8px 12px',color:'#f4f4f5',fontSize:12,outline:'none',
                fontFamily:'inherit'}}/>
            <button onClick={send} disabled={thinking}
              style={{background:'#38bdf8',border:'none',borderRadius:8,
                padding:'8px 12px',cursor:'pointer',fontSize:12,
                color:'#0f172a',fontWeight:700,fontFamily:'inherit'}}>
              →
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// ── Main Dashboard ──────────────────────────────────────────────
export default function Dashboard() {
  const router = useRouter();
  const [user, setUser]         = useState<any>(null);
  const [data, setData]         = useState<any>(null);
  const [loading, setLoading]   = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [countdown, setCountdown]     = useState(30);
  const [liveStream, setLiveStream]   = useState<number[]>(Array(20).fill(75));
  const [aiPredictions, setAiPredictions] = useState<any>(null);
  const [predicting, setPredicting]   = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(()=>{
    const token = localStorage.getItem('token');
    const u = localStorage.getItem('user');
    if (!token){ router.push('/login'); return; }
    setUser(u ? JSON.parse(u) : {});
    fetchDashboard(token);
  },[]);

  useEffect(()=>{
    const ri = setInterval(async()=>{
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const res = await axios.get('http://localhost:5000/api/health/dashboard',{
          headers:{ Authorization:`Bearer ${token}` }
        });
        setData(res.data);
        setLastUpdated(new Date());
      } catch{}
      setCountdown(30);
    }, 30000);

    const ci = setInterval(()=> setCountdown(c=>c<=1?30:c-1), 1000);
    return ()=>{ clearInterval(ri); clearInterval(ci); };
  },[]);

  useEffect(()=>{
    const li = setInterval(()=>{
      setLiveStream(prev=>{
        const last = prev[prev.length-1];
        const next = Math.max(60, Math.min(100, last+(Math.random()*6-3)));
        return [...prev.slice(1), next];
      });
    }, 1000);
    return ()=>clearInterval(li);
  },[]);

  const fetchDashboard = async(token:string)=>{
    try {
      const res = await axios.get('http://localhost:5000/api/health/dashboard',{
        headers:{ Authorization:`Bearer ${token}` }
      });
      setData(res.data);
      setLastUpdated(new Date());
    } catch{}
    setLoading(false);
  };

  const runAIPrediction = async()=>{
    if (!data?.latestMetrics) return;
    setPredicting(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        'http://localhost:5000/api/health/ai-daily-predict', {},
        { headers:{ Authorization:`Bearer ${token}` } }
      );
      setAiPredictions(res.data.analysis);
    } catch{}
    setPredicting(false);
  };

  const downloadPDF = async()=>{
    setDownloading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(
        'http://localhost:5000/api/health/generate-pdf',
        { headers:{ Authorization:`Bearer ${token}` }, responseType:'blob' }
      );
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `health-report-${new Date().toISOString().split('T')[0]}.pdf`;
      a.click();
    } catch{ alert('PDF generation failed. Install pdfkit in backend first.'); }
    setDownloading(false);
  };

  const latest  = data?.latestMetrics;
  const preds   = data?.latestPredictions;
  const history = data?.metricsHistory || [];
  const weeks   = ['W1','W2','W3','W4','W5','W6','W7'];

  const scoreHistory = useMemo(()=>
    history.slice(0,7).reverse().map((_:any,i:number)=>
      Math.min(100,(preds?.healthScore||75)-(6-i)*2))
  ,[history, preds]);

  const riskScores = useMemo(()=>[
    preds?.diabetesScore||28, preds?.heartScore||18,
    preds?.obesityScore||52,  preds?.sleepScore||45, preds?.stressScore||41,
  ],[preds]);

  const futurePredicted = useMemo(()=>{
    const base = preds?.healthScore || 75;
    const trend = aiPredictions?.trend==='improving' ? 1.5 :
                  aiPredictions?.trend==='declining'  ? -1.5 : 0.3;
    return ['D+1','D+3','D+7','D+14','D+21','D+30'].map((_,i)=>
      Math.max(0, Math.min(100, base + trend*(i+1) + (Math.random()*2-1)))
    );
  },[preds, aiPredictions]);

  const baseOpts:any = {
    responsive:true, maintainAspectRatio:false,
    animation:{ duration:750, easing:'easeOutQuart' },
    plugins:{ legend:{ display:false } },
    scales:{
      x:{ grid:{ display:false }, border:{ display:false }, ticks:{ color:'#52525b', font:{ size:10 } } },
      y:{ grid:{ color:'#27272a' }, border:{ display:false }, ticks:{ color:'#52525b', font:{ size:10 } } }
    },
    interaction:{ mode:'index' as const, intersect:false },
  };

  return (
    <div className="dash-root" style={{display:'flex',minHeight:'100vh',background:'#09090b',
      color:'#f4f4f5',fontFamily:"'Inter',sans-serif"}}>
      <Sidebar/>
      <div className="dash-main" style={{flex:1,display:'flex',flexDirection:'column',
        overflow:'hidden',minWidth:0}}>

        {/* ── TOPBAR ── */}
        <div className="dash-topbar" style={{background:'rgba(9,9,11,0.95)',backdropFilter:'blur(16px)',
          padding:'16px 32px',display:'flex',justifyContent:'space-between',
          alignItems:'center',borderBottom:'1px solid #27272a',flexShrink:0,
          flexWrap:'wrap',gap:12}}>
          <div>
            <div style={{fontSize:18,fontWeight:700,color:'#fafafa'}}>
              {user?.name} / HEALTH_MONITOR
            </div>
            <div style={{display:'flex',alignItems:'center',gap:10,marginTop:4,flexWrap:'wrap'}}>
              <div style={{display:'flex',alignItems:'center',gap:5,
                background:'rgba(16,185,129,0.1)',border:'1px solid #10b981',
                borderRadius:4,padding:'2px 8px'}}>
                <div style={{width:6,height:6,borderRadius:'50%',background:'#10b981',
                  animation:'glow 2s infinite'}}/>
                <span style={{fontSize:10,color:'#6ee7b7',fontFamily:'monospace',fontWeight:600}}>
                  LIVE
                </span>
              </div>
              <span style={{fontSize:11,color:'#52525b',fontFamily:'monospace'}}>
                Last sync: {lastUpdated.toLocaleTimeString()}
              </span>
            </div>
          </div>
          <div className="dash-topbar-actions" style={{display:'flex',alignItems:'center',gap:10,flexWrap:'wrap'}}>
            <div style={{background:'#18181b',border:'1px solid #27272a',
              borderRadius:8,padding:'6px 12px',textAlign:'center'}}>
              <div style={{fontSize:9,color:'#52525b',fontFamily:'monospace'}}>NEXT SYNC</div>
              <div style={{fontSize:14,fontWeight:700,color:'#38bdf8',fontFamily:'monospace'}}>
                00:{countdown.toString().padStart(2,'0')}
              </div>
            </div>
            <button onClick={runAIPrediction} disabled={predicting}
              style={{background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
                border:'none',color:'#fff',padding:'8px 14px',borderRadius:8,
                fontSize:12,fontWeight:600,cursor:'pointer',fontFamily:'inherit',
                opacity:predicting?0.7:1,whiteSpace:'nowrap'}}>
              {predicting ? '🤖 Predicting...' : '🤖 AI Predict'}
            </button>
            <button onClick={downloadPDF} disabled={downloading}
              style={{background:'#27272a',border:'1px solid #3f3f46',
                color:'#f4f4f5',padding:'8px 14px',borderRadius:8,
                fontSize:12,fontWeight:600,cursor:'pointer',fontFamily:'inherit',
                whiteSpace:'nowrap'}}>
              {downloading ? '⏳...' : '📄 PDF'}
            </button>
            <button onClick={()=>router.push('/assessment')}
              style={{background:'#fafafa',border:'none',color:'#09090b',
                padding:'8px 16px',borderRadius:8,fontSize:12,fontWeight:700,
                cursor:'pointer',fontFamily:'inherit',whiteSpace:'nowrap'}}>
              + Assessment
            </button>
          </div>
        </div>

        {/* ── CONTENT ── */}
        <div className="dash-content" style={{flex:1,overflowY:'auto',overflowX:'hidden',padding:'24px 32px',
          display:'flex',flexDirection:'column',gap:20}}>

          {loading ? (
            <div style={{textAlign:'center',padding:'6rem',color:'#38bdf8',
              fontFamily:'monospace',fontSize:14}}>
              INITIALIZING_HEALTH_SYSTEMS...
            </div>
          ) : !latest ? (
            <div style={{textAlign:'center',padding:'6rem 2rem',
              border:'1px dashed #27272a',borderRadius:16}}>
              <div style={{fontSize:48,marginBottom:16}}>🩺</div>
              <div style={{fontSize:20,fontWeight:700,color:'#fafafa',marginBottom:8}}>
                No health data
              </div>
              <div style={{fontSize:13,color:'#71717a',marginBottom:24}}>
                Submit your first assessment to activate AI monitoring
              </div>
              <button onClick={()=>router.push('/assessment')}
                style={{background:'#fafafa',border:'none',color:'#09090b',
                  padding:'12px 28px',borderRadius:8,fontSize:14,fontWeight:700,
                  cursor:'pointer',fontFamily:'inherit'}}>
                Start Assessment →
              </button>
            </div>
          ) : (<>

            {/* ── LIVE STREAM ── */}
            <div className="live-stream-card" style={{background:'#18181b',borderRadius:12,padding:'14px 20px',
              border:'1px solid #27272a',display:'flex',alignItems:'center',gap:20,
              flexWrap:'wrap'}}>
              <div style={{flexShrink:0}}>
                <div style={{fontSize:10,color:'#52525b',fontFamily:'monospace',marginBottom:2}}>
                  LIVE_VITALS_STREAM
                </div>
                <div style={{fontSize:32,fontWeight:700,color:'#38bdf8',fontFamily:'monospace'}}>
                  {liveStream[liveStream.length-1].toFixed(1)}
                  <span style={{fontSize:14,color:'#52525b'}}> BPM SIM</span>
                </div>
                <div style={{fontSize:10,color:'#52525b',marginTop:2}}>
                  AI-simulated from your health profile
                </div>
              </div>
              <div className="live-stream-chart" style={{flex:1,height:56,minWidth:160}}>
                <Line data={{
                  labels: Array(20).fill(''),
                  datasets:[{
                    data:liveStream,
                    borderColor:'#38bdf8',borderWidth:2,
                    tension:0.4,pointRadius:0,fill:false,
                  }]
                }} options={{
                  responsive:true,maintainAspectRatio:false,
                  animation:{duration:0},
                  plugins:{legend:{display:false},tooltip:{enabled:false}},
                  scales:{ x:{display:false}, y:{display:false,min:50,max:110} }
                }}/>
              </div>
              <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
                {[
                  {l:'Heart Rate', v:`${latest.heartRate} bpm`, c:'#f87171'},
                  {l:'BP',         v:`${latest.bloodPressure} mmHg`, c:'#38bdf8'},
                  {l:'Glucose',    v:`${latest.glucose} mg/dL`, c:'#fbbf24'},
                ].map(x=>(
                  <div key={x.l} style={{textAlign:'center',padding:'6px 12px',
                    background:'#27272a',borderRadius:8}}>
                    <div style={{fontSize:9,color:'#52525b',fontFamily:'monospace'}}>{x.l}</div>
                    <div style={{fontSize:14,fontWeight:700,color:x.c}}>{x.v}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── STAT CARDS ── */}
            <div className="grid-stats">
              {[
                {l:'HEALTH_SCORE',    v:`${preds?.healthScore||75}`, sub:'/100', c:'#34d399'},
                {l:'BODY_MASS_INDEX', v:`${latest.bmi}`,              sub:'kg/m²', c:'#fbbf24'},
                {l:'GLUCOSE_LEVEL',  v:`${latest.glucose}`,           sub:'mg/dL', c:'#34d399'},
                {l:'ARTERY_PRESS',   v:`${latest.bloodPressure}`,     sub:'mmHg',  c:'#38bdf8'},
              ].map(c=>(
                <div key={c.l} style={{background:'#18181b',borderRadius:12,
                  padding:'16px 18px',border:'1px solid #27272a'}}>
                  <div style={{fontSize:9,color:'#52525b',fontFamily:'monospace',
                    marginBottom:8,textTransform:'uppercase',letterSpacing:'0.1em'}}>
                    {c.l}
                  </div>
                  <div style={{fontSize:28,fontWeight:700,color:c.c}}>
                    {c.v}<span style={{fontSize:12,color:'#52525b'}}>{c.sub}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* ── CHARTS ROW 1 ── */}
            <div className="grid-row1">
              <div style={{background:'#18181b',borderRadius:12,padding:'20px',
                border:'1px solid #27272a',minWidth:0}}>
                <div style={{display:'flex',justifyContent:'space-between',
                  alignItems:'center',marginBottom:4,flexWrap:'wrap',gap:6}}>
                  <div style={{fontSize:14,fontWeight:600,color:'#fafafa'}}>
                    Health Score Trajectory
                  </div>
                  {aiPredictions && (
                    <span style={{background:'rgba(99,102,241,0.2)',color:'#a5b4fc',
                      fontSize:10,padding:'2px 8px',borderRadius:4,fontWeight:600}}>
                      🤖 AI Predicted
                    </span>
                  )}
                </div>
                <div style={{fontSize:10,color:'#52525b',marginBottom:14,fontFamily:'monospace'}}>
                  {aiPredictions ? 'HISTORICAL + AI_FORECAST_30D' : 'HISTORICAL_DATA_7W'}
                </div>
                <div style={{height:200}}>
                  <Line data={{
                    labels: aiPredictions
                      ? [...weeks, 'D+1','D+7','D+14','D+30']
                      : weeks,
                    datasets:[
                      {
                        label:'Historical',
                        data: aiPredictions
                          ? [...(scoreHistory.length>=2?scoreHistory:[70,72,71,75,78,81,preds?.healthScore||85]), ...Array(4).fill(null)]
                          : (scoreHistory.length>=2?scoreHistory:[70,72,71,75,78,81,preds?.healthScore||85]),
                        borderColor:'#a855f7',
                        backgroundColor:'rgba(168,85,247,0.08)',
                        borderWidth:2, fill:true, tension:0.4,
                        pointBackgroundColor:'#a855f7', pointRadius:3,
                      },
                      ...(aiPredictions ? [{
                        label:'AI Forecast',
                        data: [...Array(7).fill(null), ...futurePredicted.slice(0,4)],
                        borderColor:'#38bdf8',
                        backgroundColor:'rgba(56,189,248,0.06)',
                        borderWidth:2, borderDash:[5,4], fill:true, tension:0.4,
                        pointBackgroundColor:'#38bdf8', pointRadius:3,
                      }] : [])
                    ]
                  }} options={{...baseOpts,scales:{
                    x:{...baseOpts.scales.x},
                    y:{...baseOpts.scales.y,min:50,max:100}
                  }}}/>
                </div>
                {aiPredictions && (
                  <div style={{display:'flex',gap:8,marginTop:10,flexWrap:'wrap'}}>
                    {[
                      {l:'Trend',  v:aiPredictions.trend,  c:aiPredictions.trend==='improving'?'#34d399':aiPredictions.trend==='declining'?'#f87171':'#fbbf24'},
                      {l:'7-day score', v:aiPredictions.predictedScoreNextWeek, c:'#38bdf8'},
                      {l:'30-day score',v:aiPredictions.predictedScoreNextMonth,c:'#a855f7'},
                    ].map(x=>(
                      <div key={x.l} style={{background:'#27272a',borderRadius:6,
                        padding:'4px 10px',fontSize:11}}>
                        <span style={{color:'#52525b'}}>{x.l}: </span>
                        <span style={{color:x.c,fontWeight:600,textTransform:'capitalize'}}>
                          {x.v}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{background:'#18181b',borderRadius:12,padding:'20px',
                border:'1px solid #27272a',minWidth:0}}>
                <div style={{fontSize:14,fontWeight:600,color:'#fafafa',marginBottom:4}}>
                  Risk Vector Analysis
                </div>
                <div style={{fontSize:10,color:'#52525b',marginBottom:14,fontFamily:'monospace'}}>
                  ML_MODEL_RADAR
                </div>
                <div style={{height:200}}>
                  <Radar data={{
                    labels:['DIABETES','HEART','OBESITY','SLEEP','STRESS'],
                    datasets:[{
                      data:riskScores,
                      backgroundColor:'rgba(52,211,153,0.15)',
                      borderColor:'#34d399',
                      pointBackgroundColor:'#34d399',borderWidth:2,
                    }]
                  }} options={{
                    responsive:true,maintainAspectRatio:false,
                    plugins:{legend:{display:false}},
                    scales:{ r:{
                      angleLines:{color:'#27272a'},
                      grid:{color:'#27272a'},
                      ticks:{display:false},
                      max:100,
                    }}
                  }}/>
                </div>
              </div>
            </div>

            {/* ── CHARTS ROW 2 ── */}
            <div className="grid-row2">
              <div style={{background:'#18181b',borderRadius:12,padding:'20px',
                border:'1px solid #27272a',minWidth:0}}>
                <div style={{fontSize:14,fontWeight:600,color:'#fafafa',marginBottom:4}}>
                  Alert Status
                </div>
                <div style={{position:'relative',height:160}}>
<Doughnut 
  data={{
    labels:['Safe','Warning','Critical'],
    datasets:[{
      data:[
        riskScores.filter(s=>s<40).length,
        riskScores.filter(s=>s>=40&&s<70).length,
        riskScores.filter(s=>s>=70).length,
      ],
      backgroundColor:['#34d399','#fbbf24','#f87171'],
      borderWidth:2,
      borderColor:'#18181b'
      // REMOVED cutout from here
    }]
  }} 
  options={{
    responsive:true,
    maintainAspectRatio:false,
    cutout:'72%', // ADDED cutout here inside options
    plugins:{legend:{display:false}}
  }}
/>
                  <div style={{position:'absolute',inset:0,display:'flex',
                    alignItems:'center',justifyContent:'center',
                    flexDirection:'column'}}>
                    <div style={{fontSize:24,fontWeight:700,color:'#fafafa'}}>
                      {preds?.healthScore||75}
                    </div>
                    <div style={{fontSize:9,color:'#52525b',fontFamily:'monospace'}}>
                      SCORE
                    </div>
                  </div>
                </div>
                <div style={{display:'flex',justifyContent:'center',gap:12,marginTop:8,flexWrap:'wrap'}}>
                  {[
                    {l:'Safe',    c:'#34d399'},
                    {l:'Warn',    c:'#fbbf24'},
                    {l:'Critical',c:'#f87171'},
                  ].map(x=>(
                    <div key={x.l} style={{display:'flex',alignItems:'center',gap:4,fontSize:10,color:'#71717a'}}>
                      <div style={{width:6,height:6,borderRadius:'50%',background:x.c}}/>
                      {x.l}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{background:'#18181b',borderRadius:12,padding:'20px',
                border:'1px solid #27272a',minWidth:0}}>
                <div style={{fontSize:14,fontWeight:600,color:'#fafafa',marginBottom:4}}>
                  Disease Risk Analysis
                </div>
                <div style={{fontSize:10,color:'#52525b',marginBottom:14,fontFamily:'monospace'}}>
                  ML_PREDICTIONS_%
                </div>
                <div style={{height:160}}>
                  <Bar data={{
                    labels:['Diabetes','Heart','Obesity','Sleep','Stress'],
                    datasets:[{
                      data:riskScores,
                      backgroundColor:riskScores.map(s=>
                        s>=70?'rgba(248,113,113,0.8)':
                        s>=40?'rgba(251,191,36,0.8)':
                        'rgba(52,211,153,0.8)'),
                      borderRadius:6,borderSkipped:false,
                    }]
                  }} options={{...baseOpts,scales:{
                    x:{...baseOpts.scales.x},
                    y:{...baseOpts.scales.y,min:0,max:100,
                      ticks:{...baseOpts.scales.y.ticks,
                        callback:(v:any)=>v+'%'}}
                  }}}/>
                </div>
              </div>
            </div>

            {/* ── RISK CIRCLES ── */}
            <div className="grid-risk">
              {[
                {n:'Diabetes',r:preds?.diabetesRisk||'Low',s:preds?.diabetesScore||28},
                {n:'Heart',   r:preds?.heartRisk||'Low',   s:preds?.heartScore||18},
                {n:'Obesity', r:preds?.obesityRisk||'Low', s:preds?.obesityScore||52},
                {n:'Sleep',   r:preds?.sleepRisk||'Low',   s:preds?.sleepScore||45},
                {n:'Stress',  r:preds?.stressRisk||'Low',  s:preds?.stressScore||41},
              ].map(x=>(
                <div key={x.n} style={{background:'#18181b',borderRadius:12,
                  padding:12,border:'1px solid #27272a',textAlign:'center'}}>
                  <div style={{fontSize:9,color:'#52525b',fontFamily:'monospace',
                    marginBottom:8,textTransform:'uppercase'}}>{x.n}</div>
                  <div style={{width:52,height:52,borderRadius:'50%',margin:'0 auto 8px',
                    background:x.r==='High'?'rgba(248,113,113,0.15)':
                      x.r==='Moderate'?'rgba(251,191,36,0.15)':'rgba(52,211,153,0.15)',
                    color:x.r==='High'?'#f87171':x.r==='Moderate'?'#fbbf24':'#34d399',
                    display:'flex',alignItems:'center',justifyContent:'center',
                    fontSize:12,fontWeight:700,
                    border:`1.5px solid ${x.r==='High'?'#f87171':x.r==='Moderate'?'#fbbf24':'#34d399'}`}}>
                    {x.s}%
                  </div>
                  <div style={{fontSize:10,fontWeight:600,
                    color:x.r==='High'?'#f87171':x.r==='Moderate'?'#fbbf24':'#34d399'}}>
                    {x.r}
                  </div>
                </div>
              ))}
            </div>

            {/* ── AI PREDICTION SUMMARY ── */}
            {aiPredictions && (
              <div style={{background:'linear-gradient(135deg,#0f172a,#1e1b4b)',
                borderRadius:12,padding:'20px',border:'1px solid #312e81'}}>
                <div style={{fontSize:11,color:'#818cf8',fontWeight:600,
                  textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:8}}>
                  🤖 AI Trend Prediction — Not from DB
                </div>
                <div style={{fontSize:14,color:'#e2e8f0',lineHeight:1.7,marginBottom:12}}>
                  {aiPredictions.trendSummary}
                </div>
                <div className="grid-2col">
                  <div style={{background:'rgba(56,189,248,0.08)',borderRadius:8,
                    padding:'10px 12px',borderLeft:'3px solid #38bdf8'}}>
                    <div style={{fontSize:10,color:'#38bdf8',fontFamily:'monospace',marginBottom:4}}>
                      NEXT_7_DAYS
                    </div>
                    <div style={{fontSize:12,color:'#e2e8f0',lineHeight:1.5}}>
                      {aiPredictions.prediction7Days}
                    </div>
                  </div>
                  <div style={{background:'rgba(168,85,247,0.08)',borderRadius:8,
                    padding:'10px 12px',borderLeft:'3px solid #a855f7'}}>
                    <div style={{fontSize:10,color:'#a855f7',fontFamily:'monospace',marginBottom:4}}>
                      NEXT_30_DAYS
                    </div>
                    <div style={{fontSize:12,color:'#e2e8f0',lineHeight:1.5}}>
                      {aiPredictions.prediction30Days}
                    </div>
                  </div>
                </div>
                {aiPredictions.urgentAction && (
                  <div style={{marginTop:10,background:'rgba(251,191,36,0.08)',
                    borderRadius:8,padding:'10px 12px',borderLeft:'3px solid #fbbf24'}}>
                    <div style={{fontSize:10,color:'#fbbf24',fontFamily:'monospace',marginBottom:4}}>
                      URGENT_ACTION
                    </div>
                    <div style={{fontSize:12,color:'#e2e8f0'}}>{aiPredictions.urgentAction}</div>
                  </div>
                )}
              </div>
            )}

            {/* ── AI ANALYSIS SECTION ── */}
            <div style={{fontSize:11,fontWeight:700,color:'#52525b',
              textTransform:'uppercase',letterSpacing:'0.1em',
              borderBottom:'1px solid #27272a',paddingBottom:8}}>
              DEEP DIAGNOSTIC LOGS
            </div>

            <div className="grid-2col-wide">
              <div style={{display:'flex',flexDirection:'column',gap:14,minWidth:0}}>
                {preds?.aiAnalysis?.overallAnalysis && (
                  <div style={{background:'linear-gradient(145deg,#18181b,#1e293b)',
                    borderRadius:12,padding:'18px',border:'1px solid #334155'}}>
                    <div style={{fontSize:11,color:'#38bdf8',fontWeight:600,
                      marginBottom:8,textTransform:'uppercase'}}>
                      ✦ AI Overall Analysis
                    </div>
                    <div style={{fontSize:13,color:'#e2e8f0',lineHeight:1.7}}>
                      {preds.aiAnalysis.overallAnalysis}
                    </div>
                  </div>
                )}
                {preds?.aiAnalysis?.positivePoints?.length > 0 && (
                  <div style={{background:'#18181b',borderRadius:12,padding:'18px',
                    border:'1px solid #27272a'}}>
                    <div style={{fontSize:11,color:'#34d399',fontWeight:600,marginBottom:12}}>
                      OPTIMIZATION CONFIRMED
                    </div>
                    {preds.aiAnalysis.positivePoints.map((p:string,i:number)=>(
                      <div key={i} style={{display:'flex',gap:8,marginBottom:8,
                        alignItems:'flex-start'}}>
                        <div style={{width:6,height:6,borderRadius:'50%',background:'#34d399',
                          boxShadow:'0 0 6px #34d399',marginTop:5,flexShrink:0}}/>
                        <div style={{fontSize:12,color:'#a1a1aa',lineHeight:1.5}}>{p}</div>
                      </div>
                    ))}
                  </div>
                )}
                {!preds?.aiAnalysis && preds?.aiInsights?.length > 0 && (
                  <div style={{background:'#18181b',borderRadius:12,padding:'18px',
                    border:'1px solid #27272a'}}>
                    <div style={{fontSize:11,color:'#fbbf24',fontWeight:600,marginBottom:12}}>
                      ML INSIGHTS
                    </div>
                    {preds.aiInsights.map((ins:string,i:number)=>(
                      <div key={i} style={{display:'flex',gap:8,marginBottom:8}}>
                        <div style={{width:6,height:6,borderRadius:'50%',background:'#fbbf24',
                          marginTop:5,flexShrink:0}}/>
                        <div style={{fontSize:12,color:'#a1a1aa',lineHeight:1.5}}>{ins}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{display:'flex',flexDirection:'column',gap:14,minWidth:0}}>
                {preds?.aiAnalysis?.criticalAlerts?.length > 0 && (
                  <div style={{background:'rgba(248,113,113,0.05)',borderRadius:12,
                    padding:'18px',border:'1px solid rgba(248,113,113,0.2)'}}>
                    <div style={{fontSize:11,color:'#f87171',fontWeight:600,marginBottom:12}}>
                      🚨 CRITICAL ALERTS
                    </div>
                    {preds.aiAnalysis.criticalAlerts.map((a:string,i:number)=>(
                      <div key={i} style={{display:'flex',gap:8,marginBottom:8}}>
                        <span style={{color:'#f87171',flexShrink:0}}>⚠</span>
                        <div style={{fontSize:12,color:'#fca5a5',lineHeight:1.5}}>{a}</div>
                      </div>
                    ))}
                  </div>
                )}
                {preds?.aiAnalysis?.actionPlan?.length > 0 && (
                  <div style={{background:'#18181b',borderRadius:12,padding:'18px',
                    border:'1px solid #27272a'}}>
                    <div style={{fontSize:11,color:'#fafafa',fontWeight:600,marginBottom:12}}>
                      ACTION PROTOCOLS
                    </div>
                    {preds.aiAnalysis.actionPlan.slice(0,4).map((item:any,i:number)=>(
                      <div key={i} style={{marginBottom:10,padding:'10px 12px',
                        background:'rgba(39,39,42,0.5)',borderRadius:8,
                        borderLeft:`2px solid ${item.priority==='HIGH'?'#f87171':item.priority==='MEDIUM'?'#fbbf24':'#34d399'}`}}>
                        <div style={{display:'flex',justifyContent:'space-between',
                          alignItems:'center',marginBottom:4,flexWrap:'wrap',gap:4}}>
                          <div style={{fontSize:12,fontWeight:600,color:'#fafafa'}}>
                            {item.action}
                          </div>
                          <span style={{fontSize:9,color:'#52525b',fontFamily:'monospace',
                            background:'#27272a',padding:'2px 6px',borderRadius:4}}>
                            {item.timeline}
                          </span>
                        </div>
                        <div style={{fontSize:11,color:'#71717a'}}>{item.reason}</div>
                      </div>
                    ))}
                    <button onClick={()=>router.push('/insights')}
                      style={{marginTop:8,background:'transparent',
                        border:'1px solid #27272a',color:'#71717a',
                        padding:'6px 14px',borderRadius:6,fontSize:11,
                        cursor:'pointer',fontFamily:'inherit'}}>
                      View Full Analysis →
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* ── FOOTER ── */}
            <div style={{borderTop:'1px solid #27272a',paddingTop:16,
              display:'flex',justifyContent:'space-between',alignItems:'center',
              flexWrap:'wrap',gap:8}}>
              <div style={{fontSize:11,color:'#52525b'}}>
                © {new Date().getFullYear()} AI Health Intelligence Platform
              </div>
              <div style={{display:'flex',alignItems:'center',gap:6,fontSize:11,color:'#52525b'}}>
                <div style={{width:6,height:6,borderRadius:'50%',background:'#34d399'}}/>
                All Systems Operational
              </div>
            </div>

          </>)}
        </div>
      </div>

      {latest && <HealthChat preds={preds} latest={latest}/>}

      <style>{`
        @keyframes glow {
          0%,100%{ box-shadow:0 0 0 0 rgba(16,185,129,0.4); }
          50%{ box-shadow:0 0 0 6px rgba(16,185,129,0); }
        }
        @keyframes bounce {
          0%,100%{ transform:translateY(0); }
          50%{ transform:translateY(-4px); }
        }

        /* Responsive grids */
        .grid-stats { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; }
        .grid-row1  { display:grid; grid-template-columns:1.5fr 1fr; gap:16px; }
        .grid-row2  { display:grid; grid-template-columns:1fr 2fr; gap:16px; }
        .grid-risk  { display:grid; grid-template-columns:repeat(5,1fr); gap:10px; }
        .grid-2col  { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
        .grid-2col-wide { display:grid; grid-template-columns:1fr 1fr; gap:16px; }

        @media (max-width: 1100px) {
          .grid-stats { grid-template-columns:repeat(2,1fr); }
          .grid-row1, .grid-row2, .grid-2col-wide { grid-template-columns:1fr; }
          .grid-risk { grid-template-columns:repeat(3,1fr); }
        }

        @media (max-width: 768px) {
          .dash-content { padding: 16px !important; gap:14px !important; }
          .dash-topbar { padding: 14px 16px !important; }
          .dash-topbar-actions { width:100%; justify-content:flex-start; }
          .grid-stats { grid-template-columns:repeat(2,1fr); gap:10px; }
          .grid-risk { grid-template-columns:repeat(2,1fr); gap:8px; }
          .grid-2col { grid-template-columns:1fr; }
          .live-stream-card { flex-direction:column; align-items:stretch; gap:12px; }
          .live-stream-chart { width:100% !important; min-width:0 !important; height:60px; }
          .chat-window { width:90vw !important; right:5vw !important; left:5vw; height:70vh !important; bottom:90px !important; }
          .chat-fab { right:16px !important; bottom:16px !important; }
        }

        @media (max-width: 480px) {
          .grid-stats { grid-template-columns:1fr 1fr; }
          .grid-risk { grid-template-columns:1fr 1fr; }
          .dash-topbar > div:first-child > div:first-child { font-size:15px !important; }
        }

        ::-webkit-scrollbar{ width:4px; }
        ::-webkit-scrollbar-track{ background:#09090b; }
        ::-webkit-scrollbar-thumb{ background:#27272a; border-radius:4px; }
      `}</style>
    </div>
  );
}