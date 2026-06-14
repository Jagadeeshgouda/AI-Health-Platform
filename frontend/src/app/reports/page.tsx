'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Sidebar from '@/components/Sidebar';

export default function Reports() {
  const router = useRouter();
  const [reports, setReports] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);

  useEffect(()=>{
    const token = localStorage.getItem('token');
    const u = localStorage.getItem('user');
    if(!token){ router.push('/login'); return; }
    if(u) setUser(JSON.parse(u));
    axios.get('http://localhost:5000/api/health/reports',{
      headers:{Authorization:`Bearer ${token}`}
    }).then(r=>setReports(r.data.reports||[])).catch(console.log);
  },[]);

  const riskColor = (r:string) => r==='High'?'#ef4444':r==='Moderate'?'#f59e0b':'#10b981';

  return (
    <div style={{display:'flex',minHeight:'100vh',background:'#f1f5f9',fontFamily:'"Plus Jakarta Sans",sans-serif'}}>
      <Sidebar/>
      <div style={{flex:1,display:'flex',flexDirection:'column'}}>
        <div style={{background:'#fff',padding:'16px 28px',borderBottom:'1px solid #e2e8f0',
          display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <div>
            <div style={{fontSize:16,fontWeight:700,color:'#1e293b'}}>Health Reports</div>
            <div style={{fontSize:12,color:'#94a3b8'}}>Your assessment history</div>
          </div>
        </div>
        <div style={{flex:1,padding:'28px',overflowY:'auto'}}>
          {reports.length===0 ? (
            <div style={{textAlign:'center',padding:'4rem',color:'#94a3b8'}}>
              <div style={{fontSize:40,marginBottom:12}}>📄</div>
              <div style={{fontSize:16,fontWeight:600,color:'#1e293b',marginBottom:8}}>No reports yet</div>
              <div style={{fontSize:13,marginBottom:20}}>Submit a health assessment to generate your first report</div>
              <button onClick={()=>router.push('/assessment')}
                style={{background:'#0f172a',color:'#fff',border:'none',padding:'10px 24px',
                  borderRadius:8,cursor:'pointer',fontSize:13,fontWeight:600,fontFamily:'inherit'}}>
                + New Assessment
              </button>
            </div>
          ) : (
            <div style={{display:'flex',flexDirection:'column',gap:14}}>
              {reports.map((r:any,i:number)=>(
                <div key={r._id} style={{background:'#fff',borderRadius:14,padding:'20px 24px',
                  border:'1px solid #e2e8f0'}}>
                  <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:16}}>
                    <div>
                      <div style={{fontSize:14,fontWeight:600,color:'#1e293b'}}>
                        Report #{reports.length - i}
                      </div>
                      <div style={{fontSize:12,color:'#94a3b8'}}>
                        {new Date(r.createdAt).toLocaleDateString('en-US',{
                          weekday:'long', year:'numeric', month:'long', day:'numeric'
                        })}
                      </div>
                    </div>
                    <div style={{fontSize:22,fontWeight:700,color:'#10b981'}}>
                      {r.healthScore}/100
                    </div>
                  </div>
                  <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:14}}>
                    {[
                      {label:'Diabetes', val:r.diabetesRisk},
                      {label:'Heart',    val:r.heartRisk},
                      {label:'Obesity',  val:r.obesityRisk},
                      {label:'Sleep',    val:r.sleepRisk},
                      {label:'Stress',   val:r.stressRisk},
                    ].map(x=>(
                      <span key={x.label} style={{fontSize:11,padding:'4px 12px',borderRadius:20,fontWeight:600,
                        background:x.val==='High'?'#fee2e2':x.val==='Moderate'?'#fef3c7':'#d1fae5',
                        color:riskColor(x.val||'Low')}}>
                        {x.label}: {x.val||'Low'}
                      </span>
                    ))}
                  </div>
                  {r.aiInsights?.length > 0 && (
                    <div style={{borderTop:'1px solid #f1f5f9',paddingTop:12}}>
                      <div style={{fontSize:11,color:'#94a3b8',marginBottom:8,fontWeight:500}}>AI INSIGHTS</div>
                      {r.aiInsights.slice(0,2).map((ins:string,j:number)=>(
                        <div key={j} style={{fontSize:12,color:'#475569',marginBottom:4,
                          paddingLeft:12,borderLeft:'2px solid #38bdf8'}}>
                          {ins}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}