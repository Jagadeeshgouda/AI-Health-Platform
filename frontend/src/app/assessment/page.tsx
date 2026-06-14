'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Sidebar from '@/components/Sidebar';

export default function Assessment() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    height:'', weight:'', bloodPressure:'', glucose:'',
    cholesterol:'', heartRate:'', sleepHours:'', exerciseFrequency:'',
    smoking:false, alcohol:false, waterIntake:'', stressLevel:'', age:''
  });

  const set = (k:string, v:any) => setForm(f=>({...f,[k]:v}));

  const submit = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/health/assessment', form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess(true);
      setTimeout(()=>router.push('/dashboard'), 2000);
    } catch(e) { alert('Submission failed'); }
    setLoading(false);
  };

  const inputStyle = {
    width:'100%', border:'1px solid #e2e8f0', borderRadius:8,
    padding:'10px 14px', fontSize:13, color:'#1e293b',
    outline:'none', fontFamily:'inherit', background:'#fff'
  };
  const labelStyle = {
    display:'block' as const, fontSize:12, fontWeight:500 as const,
    color:'#475569', marginBottom:6
  };

  return (
    <div style={{display:'flex',minHeight:'100vh',background:'#f1f5f9',fontFamily:'"Plus Jakarta Sans",sans-serif'}}>
      <Sidebar/>
      <div style={{flex:1,display:'flex',flexDirection:'column'}}>
        <div style={{background:'#fff',padding:'16px 28px',borderBottom:'1px solid #e2e8f0'}}>
          <div style={{fontSize:16,fontWeight:700,color:'#1e293b'}}>Health Assessment</div>
          <div style={{fontSize:12,color:'#94a3b8'}}>Fill in your health metrics for AI analysis</div>
        </div>

        <div style={{flex:1,padding:'28px',overflowY:'auto'}}>
          {success ? (
            <div style={{textAlign:'center',padding:'4rem'}}>
              <div style={{fontSize:56,marginBottom:16}}>✅</div>
              <div style={{fontSize:20,fontWeight:700,color:'#1e293b',marginBottom:8}}>Assessment Submitted!</div>
              <div style={{color:'#94a3b8',fontSize:14}}>Redirecting to your dashboard...</div>
            </div>
          ) : (
            <div style={{maxWidth:800,margin:'0 auto'}}>

              {/* PROGRESS */}
              <div style={{display:'flex',gap:8,marginBottom:32}}>
                {['Basic Info','Health Metrics','Lifestyle'].map((s,i)=>(
                  <div key={s} style={{flex:1}}>
                    <div style={{height:4,borderRadius:4,marginBottom:6,
                      background:step>i+1?'#10b981':step===i+1?'#38bdf8':'#e2e8f0'}}/>
                    <div style={{fontSize:11,color:step===i+1?'#1e293b':'#94a3b8',fontWeight:step===i+1?600:400}}>{s}</div>
                  </div>
                ))}
              </div>

              <div style={{background:'#fff',borderRadius:16,padding:'28px',border:'1px solid #e2e8f0'}}>

                {step===1 && (
                  <>
                    <div style={{fontSize:15,fontWeight:700,color:'#1e293b',marginBottom:20}}>Basic Information</div>
                    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
                      {[
                        {label:'Age',         key:'age',    type:'number', ph:'25'},
                        {label:'Height (cm)', key:'height', type:'number', ph:'175'},
                        {label:'Weight (kg)', key:'weight', type:'number', ph:'70'},
                      ].map(f=>(
                        <div key={f.key}>
                          <label style={labelStyle}>{f.label}</label>
                          <input type={f.type} placeholder={f.ph}
                            value={(form as any)[f.key]}
                            onChange={e=>set(f.key,e.target.value)}
                            style={inputStyle}/>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {step===2 && (
                  <>
                    <div style={{fontSize:15,fontWeight:700,color:'#1e293b',marginBottom:20}}>Health Metrics</div>
                    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
                      {[
                        {label:'Blood Pressure (mmHg)', key:'bloodPressure', ph:'120'},
                        {label:'Glucose (mg/dL)',       key:'glucose',       ph:'95'},
                        {label:'Cholesterol (mg/dL)',   key:'cholesterol',   ph:'180'},
                        {label:'Heart Rate (bpm)',      key:'heartRate',     ph:'72'},
                      ].map(f=>(
                        <div key={f.key}>
                          <label style={labelStyle}>{f.label}</label>
                          <input type="number" placeholder={f.ph}
                            value={(form as any)[f.key]}
                            onChange={e=>set(f.key,e.target.value)}
                            style={inputStyle}/>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {step===3 && (
                  <>
                    <div style={{fontSize:15,fontWeight:700,color:'#1e293b',marginBottom:20}}>Lifestyle Factors</div>
                    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
                      {[
                        {label:'Sleep Hours/night',     key:'sleepHours',        ph:'7'},
                        {label:'Exercise days/week',    key:'exerciseFrequency', ph:'3'},
                        {label:'Water intake (glasses)',key:'waterIntake',       ph:'8'},
                        {label:'Stress Level (1-10)',   key:'stressLevel',       ph:'5'},
                      ].map(f=>(
                        <div key={f.key}>
                          <label style={labelStyle}>{f.label}</label>
                          <input type="number" placeholder={f.ph}
                            value={(form as any)[f.key]}
                            onChange={e=>set(f.key,e.target.value)}
                            style={inputStyle}/>
                        </div>
                      ))}
                      <div>
                        <label style={labelStyle}>Smoking</label>
                        <select value={form.smoking?'yes':'no'}
                          onChange={e=>set('smoking',e.target.value==='yes')}
                          style={inputStyle}>
                          <option value="no">No</option>
                          <option value="yes">Yes</option>
                        </select>
                      </div>
                      <div>
                        <label style={labelStyle}>Alcohol</label>
                        <select value={form.alcohol?'yes':'no'}
                          onChange={e=>set('alcohol',e.target.value==='yes')}
                          style={inputStyle}>
                          <option value="no">No</option>
                          <option value="yes">Yes</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                <div style={{display:'flex',justifyContent:'space-between',marginTop:28}}>
                  {step>1 ? (
                    <button onClick={()=>setStep(s=>s-1)}
                      style={{background:'transparent',border:'1px solid #e2e8f0',color:'#64748b',
                        padding:'10px 24px',borderRadius:8,cursor:'pointer',fontSize:13,fontFamily:'inherit'}}>
                      ← Back
                    </button>
                  ) : <div/>}
                  {step<3 ? (
                    <button onClick={()=>setStep(s=>s+1)}
                      style={{background:'#0f172a',color:'#fff',border:'none',padding:'10px 24px',
                        borderRadius:8,cursor:'pointer',fontSize:13,fontWeight:600,fontFamily:'inherit'}}>
                      Next →
                    </button>
                  ) : (
                    <button onClick={submit} disabled={loading}
                      style={{background:'#10b981',color:'#fff',border:'none',padding:'10px 28px',
                        borderRadius:8,cursor:'pointer',fontSize:13,fontWeight:600,fontFamily:'inherit'}}>
                      {loading ? 'Submitting...' : '✅ Submit Assessment'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}