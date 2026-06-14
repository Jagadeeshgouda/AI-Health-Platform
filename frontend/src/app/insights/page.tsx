'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Sidebar from '@/components/Sidebar';

export default function Insights() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    const token = localStorage.getItem('token');
    if(!token){ router.push('/login'); return; }
    axios.get('http://localhost:5000/api/health/dashboard',{
      headers:{Authorization:`Bearer ${token}`}
    }).then(r=>{ setData(r.data); setLoading(false); })
      .catch(()=>setLoading(false));
  },[]);

  const preds  = data?.latestPredictions;
  const ai     = preds?.aiAnalysis;

  const riskColor = (r:string) => r==='High'?'#ef4444':r==='Moderate'?'#f59e0b':'#10b981';
  const riskBg    = (r:string) => r==='High'?'#fee2e2':r==='Moderate'?'#fef3c7':'#d1fae5';
  const priBg     = (p:string) => p==='HIGH'?'#fee2e2':p==='MEDIUM'?'#fef3c7':'#d1fae5';
  const priColor  = (p:string) => p==='HIGH'?'#991b1b':p==='MEDIUM'?'#92400e':'#065f46';

  const card = {background:'#fff',borderRadius:14,padding:'20px 24px',border:'1px solid #e2e8f0',marginBottom:16};

  return (
    <div className="page-wrapper">
      <Sidebar/>
      <div className="page-main">
        <div style={{background:'#fff',padding:'16px 28px',borderBottom:'1px solid #e2e8f0'}}>
          <div style={{fontSize:16,fontWeight:700,color:'#1e293b'}}>🧠 AI Health Analysis</div>
          <div style={{fontSize:12,color:'#94a3b8'}}>
            Powered by Claude AI + ML Models — personalized analysis for you
          </div>
        </div>

        <div className="page-content">
          {loading ? (
            <div style={{textAlign:'center',padding:'4rem',color:'#94a3b8'}}>
              <div style={{fontSize:32,marginBottom:12}}>🤖</div>
              Loading AI analysis...
            </div>
          ) : !preds ? (
            <div style={{textAlign:'center',padding:'4rem'}}>
              <div style={{fontSize:48,marginBottom:16}}>🩺</div>
              <div style={{fontSize:18,fontWeight:700,color:'#1e293b',marginBottom:8}}>
                No analysis yet
              </div>
              <div style={{fontSize:13,color:'#94a3b8',marginBottom:24}}>
                Submit a health assessment to get your personalized AI analysis
              </div>
              <button onClick={()=>router.push('/assessment')}
                style={{background:'#0f172a',color:'#fff',border:'none',padding:'12px 28px',
                  borderRadius:10,fontSize:14,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>
                Start Assessment →
              </button>
            </div>
          ) : (
            <>
              {/* OVERALL ANALYSIS */}
              {ai?.overallAnalysis && (
                <div style={{...card,background:'linear-gradient(135deg,#0f172a,#1e3a5f)',
                  border:'none',color:'#fff'}}>
                  <div style={{fontSize:11,color:'#38bdf8',fontWeight:600,
                    textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:8}}>
                    🤖 Claude AI Overall Analysis
                  </div>
                  <div style={{fontSize:15,lineHeight:1.7,color:'#e2e8f0'}}>
                    {ai.overallAnalysis}
                  </div>
                  <div style={{marginTop:12,fontSize:11,color:'#64748b'}}>
                    Health Score: <span style={{color:'#10b981',fontWeight:700,fontSize:16}}>
                      {preds.healthScore}/100
                    </span>
                  </div>
                </div>
              )}

              {/* CRITICAL ALERTS */}
              {ai?.criticalAlerts?.length > 0 && (
                <div style={{...card,background:'#fee2e2',border:'1px solid #fecaca'}}>
                  <div style={{fontSize:13,fontWeight:700,color:'#991b1b',marginBottom:12}}>
                    🚨 Critical Health Alerts
                  </div>
                  {ai.criticalAlerts.map((alert:string, i:number)=>(
                    <div key={i} style={{display:'flex',gap:8,marginBottom:8,
                      alignItems:'flex-start'}}>
                      <span style={{color:'#ef4444',flexShrink:0}}>⚠️</span>
                      <div style={{fontSize:13,color:'#991b1b',lineHeight:1.5}}>{alert}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* RISK EXPLANATIONS */}
              {ai?.riskExplanations && (
                <div style={card}>
                  <div style={{fontSize:13,fontWeight:700,color:'#1e293b',marginBottom:16}}>
                    📊 What Your ML Predictions Actually Mean
                  </div>
                  <div style={{display:'flex',flexDirection:'column',gap:12}}>
                    {[
                      {key:'diabetes', label:'Diabetes',     risk:preds.diabetesRisk, score:preds.diabetesScore},
                      {key:'heart',    label:'Heart Disease', risk:preds.heartRisk,    score:preds.heartScore},
                      {key:'obesity',  label:'Obesity',       risk:preds.obesityRisk,  score:preds.obesityScore},
                      {key:'sleep',    label:'Sleep Disorder',risk:preds.sleepRisk,    score:preds.sleepScore},
                      {key:'stress',   label:'Stress',        risk:preds.stressRisk,   score:preds.stressScore},
                    ].map(r=>(
                      <div key={r.key} style={{background:'#f8fafc',borderRadius:10,
                        padding:'14px 16px',border:`1px solid ${riskBg(r.risk)}`}}>
                        <div style={{display:'flex',alignItems:'center',
                          justifyContent:'space-between',marginBottom:8}}>
                          <div style={{fontSize:13,fontWeight:600,color:'#1e293b'}}>
                            {r.label}
                          </div>
                          <div style={{display:'flex',alignItems:'center',gap:8}}>
                            <span style={{fontSize:13,fontWeight:700,color:riskColor(r.risk)}}>
                              {r.score?.toFixed(1)}%
                            </span>
                            <span style={{background:riskBg(r.risk),color:riskColor(r.risk),
                              fontSize:10,padding:'2px 10px',borderRadius:20,fontWeight:600}}>
                              {r.risk}
                            </span>
                          </div>
                        </div>
                        {/* Progress bar */}
                        <div style={{height:6,background:'#e2e8f0',borderRadius:3,marginBottom:8}}>
                          <div style={{height:6,borderRadius:3,
                            width:`${Math.min(r.score||0,100)}%`,
                            background:riskColor(r.risk),transition:'width 0.5s'}}/>
                        </div>
                        <div style={{fontSize:12,color:'#475569',lineHeight:1.6}}>
                          {(ai.riskExplanations as any)[r.key]}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ACTION PLAN */}
              {ai?.actionPlan?.length > 0 && (
                <div style={card}>
                  <div style={{fontSize:13,fontWeight:700,color:'#1e293b',marginBottom:16}}>
                    📋 Your Personalized Action Plan
                  </div>
                  <div style={{display:'flex',flexDirection:'column',gap:10}}>
                    {ai.actionPlan.map((item:any, i:number)=>(
                      <div key={i} style={{display:'flex',gap:12,padding:'12px',
                        background:'#f8fafc',borderRadius:10,
                        borderLeft:`4px solid ${priColor(item.priority)}`}}>
                        <div style={{flexShrink:0}}>
                          <span style={{background:priBg(item.priority),color:priColor(item.priority),
                            fontSize:9,padding:'2px 8px',borderRadius:20,fontWeight:700}}>
                            {item.priority}
                          </span>
                        </div>
                        <div style={{flex:1}}>
                          <div style={{fontSize:13,fontWeight:600,color:'#1e293b',marginBottom:2}}>
                            {item.action}
                          </div>
                          <div style={{fontSize:12,color:'#64748b',marginBottom:2}}>
                            {item.reason}
                          </div>
                          <div style={{fontSize:11,color:'#94a3b8'}}>
                            ⏱ {item.timeline}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* DIET + EXERCISE */}
              <div className="grid-2">
                {ai?.dietRecommendations?.length > 0 && (
                  <div style={card}>
                    <div style={{fontSize:13,fontWeight:700,color:'#1e293b',marginBottom:12}}>
                      🥗 Diet Recommendations
                    </div>
                    {ai.dietRecommendations.map((item:string, i:number)=>(
                      <div key={i} style={{display:'flex',gap:8,marginBottom:8,
                        alignItems:'flex-start'}}>
                        <span style={{color:'#10b981',flexShrink:0,marginTop:2}}>✓</span>
                        <div style={{fontSize:13,color:'#475569',lineHeight:1.5}}>{item}</div>
                      </div>
                    ))}
                  </div>
                )}
                {ai?.exerciseRecommendations?.length > 0 && (
                  <div style={card}>
                    <div style={{fontSize:13,fontWeight:700,color:'#1e293b',marginBottom:12}}>
                      🏃 Exercise Plan
                    </div>
                    {ai.exerciseRecommendations.map((item:string, i:number)=>(
                      <div key={i} style={{display:'flex',gap:8,marginBottom:8,
                        alignItems:'flex-start'}}>
                        <span style={{color:'#38bdf8',flexShrink:0,marginTop:2}}>→</span>
                        <div style={{fontSize:13,color:'#475569',lineHeight:1.5}}>{item}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* DOCTORS + EMERGENCY */}
              <div className="grid-2">
                {ai?.doctorSpecialists?.length > 0 && (
                  <div style={card}>
                    <div style={{fontSize:13,fontWeight:700,color:'#1e293b',marginBottom:12}}>
                      👨‍⚕️ Recommended Specialists
                    </div>
                    {ai.doctorSpecialists.map((doc:string, i:number)=>(
                      <div key={i} style={{display:'flex',gap:8,marginBottom:8,
                        alignItems:'center',padding:'8px 10px',background:'#f0fdf4',
                        borderRadius:8}}>
                        <span>🏥</span>
                        <div style={{fontSize:13,color:'#065f46',fontWeight:500}}>{doc}</div>
                      </div>
                    ))}
                  </div>
                )}
                {ai?.emergencyWarnings?.length > 0 && (
                  <div style={{...card,background:'#fff7ed',border:'1px solid #fed7aa'}}>
                    <div style={{fontSize:13,fontWeight:700,color:'#c2410c',marginBottom:12}}>
                      🚨 Emergency Warning Signs
                    </div>
                    <div style={{fontSize:12,color:'#7c3aed',marginBottom:10,fontWeight:500}}>
                      Seek immediate medical help if you experience:
                    </div>
                    {ai.emergencyWarnings.map((warn:string, i:number)=>(
                      <div key={i} style={{display:'flex',gap:8,marginBottom:8,
                        alignItems:'flex-start'}}>
                        <span style={{color:'#ef4444',flexShrink:0}}>⚠️</span>
                        <div style={{fontSize:12,color:'#7c2d12',lineHeight:1.5}}>{warn}</div>
                      </div>
                    ))}
                    <div style={{marginTop:12,padding:'10px',background:'#fee2e2',
                      borderRadius:8,textAlign:'center'}}>
                      <div style={{fontSize:13,fontWeight:700,color:'#991b1b'}}>
                        🇮🇳 India Emergency: <a href="tel:108" style={{color:'#ef4444'}}>108</a>
                        {' '}| Ambulance: <a href="tel:102" style={{color:'#ef4444'}}>102</a>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* POSITIVE POINTS */}
              {ai?.positivePoints?.length > 0 && (
                <div style={{...card,background:'#f0fdf4',border:'1px solid #bbf7d0'}}>
                  <div style={{fontSize:13,fontWeight:700,color:'#065f46',marginBottom:12}}>
                    ✅ What You Are Doing Well
                  </div>
                  {ai.positivePoints.map((point:string, i:number)=>(
                    <div key={i} style={{display:'flex',gap:8,marginBottom:8}}>
                      <span style={{color:'#10b981'}}>⭐</span>
                      <div style={{fontSize:13,color:'#065f46',lineHeight:1.5}}>{point}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* NEXT ASSESSMENT */}
              {ai?.nextAssessmentIn && (
                <div style={{...card,textAlign:'center',background:'#eff6ff',
                  border:'1px solid #bfdbfe'}}>
                  <div style={{fontSize:13,color:'#1e40af',marginBottom:4}}>
                    📅 Next Recommended Assessment
                  </div>
                  <div style={{fontSize:20,fontWeight:700,color:'#1d4ed8'}}>
                    In {ai.nextAssessmentIn} days
                  </div>
                  <button onClick={()=>router.push('/assessment')}
                    style={{marginTop:12,background:'#0f172a',color:'#fff',border:'none',
                      padding:'8px 20px',borderRadius:8,fontSize:13,fontWeight:600,
                      cursor:'pointer',fontFamily:'inherit'}}>
                    Update Assessment Now
                  </button>
                </div>
              )}

              {/* FALLBACK — ML insights if no AI analysis */}
              {!ai && preds?.aiInsights?.length > 0 && (
                <div style={card}>
                  <div style={{fontSize:13,fontWeight:700,color:'#1e293b',marginBottom:12}}>
                    💡 ML Insights
                  </div>
                  {preds.aiInsights.map((ins:string, i:number)=>(
                    <div key={i} style={{display:'flex',gap:10,padding:'10px 0',
                      borderBottom:i<preds.aiInsights.length-1?'1px solid #f8fafc':'none'}}>
                      <div style={{width:28,height:28,borderRadius:8,background:'#fef3c7',
                        display:'flex',alignItems:'center',justifyContent:'center',
                        fontSize:14,flexShrink:0}}>💡</div>
                      <div style={{fontSize:13,color:'#475569',lineHeight:1.6,paddingTop:3}}>
                        {ins}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}