'use client';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const S = {
    page: { minHeight:'100vh', background:'linear-gradient(135deg,#0f172a 0%,#1e3a5f 100%)', display:'flex', flexDirection:'column' as const },
    nav: { display:'flex', alignItems:'center', justifyContent:'space-between', padding:'1.2rem 2rem' },
    logo: { fontWeight:700, fontSize:'1.1rem', color:'#38bdf8' },
    hero: { flex:1, display:'flex', flexDirection:'column' as const, alignItems:'center', justifyContent:'center', textAlign:'center' as const, padding:'3rem 2rem' },
    badge: { display:'inline-flex', alignItems:'center', gap:6, background:'rgba(56,189,248,0.1)', border:'1px solid rgba(56,189,248,0.25)', color:'#38bdf8', padding:'5px 14px', borderRadius:20, fontSize:12, marginBottom:'1.5rem' },
    h1: { fontSize:'2.8rem', fontWeight:700, color:'#fff', lineHeight:1.1, marginBottom:'1rem', maxWidth:600 },
    sub: { color:'#94a3b8', fontSize:'1rem', maxWidth:480, lineHeight:1.7, marginBottom:'2rem' },
    btnRow: { display:'flex', gap:12, marginBottom:'3rem' },
    btnPrimary: { background:'#38bdf8', border:'none', color:'#0f172a', padding:'12px 28px', borderRadius:10, fontSize:14, fontWeight:600, cursor:'pointer' },
    btnGhost: { background:'transparent', border:'1px solid rgba(255,255,255,0.2)', color:'#fff', padding:'12px 28px', borderRadius:10, fontSize:14, cursor:'pointer' },
    statsRow: { display:'flex', gap:12, flexWrap:'wrap' as const, justifyContent:'center', marginBottom:'3rem' },
    statCard: { background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:12, padding:'14px 20px', minWidth:130, textAlign:'left' as const },
    featureGrid: { display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, maxWidth:860, width:'100%', padding:'0 2rem 3rem' },
    featCard: { background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:12, padding:'1.2rem' },
  };

  return (
    <div style={S.page}>
      <nav style={S.nav}>
        <div style={S.logo}>AIHP <span style={{color:'#fff'}}>Platform</span></div>
        <div style={{display:'flex',gap:10}}>
          <button onClick={()=>router.push('/login')} style={{background:'transparent',border:'1px solid rgba(255,255,255,0.2)',color:'#fff',padding:'7px 18px',borderRadius:8,cursor:'pointer',fontSize:13}}>Login</button>
          <button onClick={()=>router.push('/register')} style={{background:'#38bdf8',border:'none',color:'#0f172a',padding:'7px 18px',borderRadius:8,cursor:'pointer',fontSize:13,fontWeight:600}}>Get Started</button>
        </div>
      </nav>

      <div style={S.hero}>
        <div style={S.badge}>
          <span style={{width:6,height:6,borderRadius:'50%',background:'#38bdf8',display:'inline-block'}}/>
          AI-Powered Health Analytics
        </div>
        <h1 style={S.h1}>Your <span style={{color:'#38bdf8'}}>Intelligent</span> Health Dashboard</h1>
        <p style={S.sub}>Predict diabetes, heart disease, stress, sleep disorders and obesity risk using advanced machine learning.</p>
        <div style={S.btnRow}>
          <button onClick={()=>router.push('/register')} style={S.btnPrimary}>Start Health Assessment</button>
          <button onClick={()=>router.push('/login')} style={S.btnGhost}>Login to Dashboard</button>
        </div>
        <div style={S.statsRow}>
          {[
            {label:'Health Score', val:'85/100', color:'#10b981'},
            {label:'Diabetes Risk', val:'Low', color:'#38bdf8'},
            {label:'Heart Risk', val:'Low', color:'#10b981'},
            {label:'Sleep Quality', val:'Moderate', color:'#f59e0b'},
          ].map(c=>(
            <div key={c.label} style={S.statCard}>
              <div style={{fontSize:11,color:'#64748b',marginBottom:4}}>{c.label}</div>
              <div style={{fontSize:'1.3rem',fontWeight:700,color:c.color}}>{c.val}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{display:'flex',justifyContent:'center',width:'100%'}}>
        <div style={S.featureGrid}>
          {[
            {icon:'🧠',title:'AI Predictions', desc:'5 ML models for disease risk'},
            {icon:'📊',title:'Live Dashboard', desc:'Real-time charts & analytics'},
            {icon:'📄',title:'PDF Reports', desc:'Download health reports'},
            {icon:'🔐',title:'JWT Auth', desc:'Secure login & registration'},
            {icon:'💡',title:'AI Insights', desc:'Personalized recommendations'},
            {icon:'📈',title:'Trend Tracking', desc:'Monitor metrics over time'},
          ].map(f=>(
            <div key={f.title} style={S.featCard}>
              <div style={{fontSize:24,marginBottom:8}}>{f.icon}</div>
              <div style={{fontSize:13,fontWeight:600,color:'#fff',marginBottom:4}}>{f.title}</div>
              <div style={{fontSize:12,color:'#64748b',lineHeight:1.5}}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}