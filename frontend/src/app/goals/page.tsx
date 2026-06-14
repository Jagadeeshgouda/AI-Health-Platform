'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Sidebar from '@/components/Sidebar';

export default function Goals() {
  const router = useRouter();
  const [goals, setGoals] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [suggesting, setSuggesting] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [dailyAnalysis, setDailyAnalysis] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [form, setForm] = useState({
    title:'', category:'custom', targetValue:'',
    currentValue:'', unit:'', deadline:'30'
  });

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(()=>{
    const t = localStorage.getItem('token');
    if(!t){ router.push('/login'); return; }
    fetchGoals();
    fetchDailyAnalysis();
  },[]);

  const fetchGoals = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/health/goals', { headers });
      setGoals(res.data.goals || []);
    } catch(e){}
    setLoading(false);
  };

  const fetchDailyAnalysis = async () => {
    setAnalyzing(true);
    try {
      const res = await axios.post(
        'http://localhost:5000/api/health/ai-daily-predict', {},
        { headers }
      );
      setDailyAnalysis(res.data);
    } catch(e){ console.log('Daily analysis not available'); }
    setAnalyzing(false);
  };

  const getAISuggestions = async () => {
    setSuggesting(true);
    try {
      const res = await axios.post(
        'http://localhost:5000/api/health/goals/ai-suggest', {},
        { headers }
      );
      setSuggestions(res.data.suggestions || []);
    } catch(e){ alert('Submit an assessment first'); }
    setSuggesting(false);
  };

  const addGoal = async (goalData?: any) => {
    try {
      const data = goalData || {
        ...form,
        targetValue: Number(form.targetValue),
        currentValue: Number(form.currentValue),
        deadline: new Date(Date.now() + Number(form.deadline)*24*60*60*1000),
        aiSuggested: false
      };
      const res = await axios.post(
        'http://localhost:5000/api/health/goals', data, { headers }
      );
      setGoals(g => [res.data.goal, ...g]);
      setShowAdd(false);
      setForm({ title:'', category:'custom', targetValue:'',
        currentValue:'', unit:'', deadline:'30' });
      setSuggestions(s => s.filter(x => x.title !== data.title));
    } catch(e){ alert('Failed to add goal'); }
  };

  const updateProgress = async (id:string, currentValue:number, target:number) => {
    const progress = Math.min(100, Math.round((currentValue/target)*100));
    const status = progress >= 100 ? 'completed' : 'active';
    try {
      const res = await axios.put(
        `http://localhost:5000/api/health/goals/${id}`,
        { currentValue, progress, status },
        { headers }
      );
      setGoals(g => g.map(x => x._id===id ? res.data.goal : x));
    } catch(e){}
  };

  const deleteGoal = async (id:string) => {
    try {
      await axios.delete(`http://localhost:5000/api/health/goals/${id}`, { headers });
      setGoals(g => g.filter(x => x._id !== id));
    } catch(e){}
  };

  const trendColor = (t:string) =>
    t==='improving'?'#10b981':t==='declining'?'#ef4444':'#f59e0b';
  const trendIcon = (t:string) =>
    t==='improving'?'📈':t==='declining'?'📉':'➡️';

  const card = {background:'#fff',borderRadius:14,padding:'20px',border:'1px solid #e2e8f0'};

  const categories = [
    {key:'weight',   label:'Weight',   icon:'⚖️',  unit:'kg'},
    {key:'sleep',    label:'Sleep',    icon:'😴',  unit:'hours'},
    {key:'exercise', label:'Exercise', icon:'🏃',  unit:'days/week'},
    {key:'water',    label:'Water',    icon:'💧',  unit:'glasses'},
    {key:'stress',   label:'Stress',   icon:'🧘',  unit:'score'},
    {key:'glucose',  label:'Glucose',  icon:'🩸',  unit:'mg/dL'},
    {key:'bp',       label:'BP',       icon:'❤️',  unit:'mmHg'},
    {key:'custom',   label:'Custom',   icon:'⭐',  unit:''},
  ];

  return (
    <div className="page-wrapper">
      <Sidebar/>
      <div className="page-main">
        <div style={{background:'#fff',padding:'16px 28px',
          borderBottom:'1px solid #e2e8f0',display:'flex',
          alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:10}}>
          <div>
            <div style={{fontSize:16,fontWeight:700,color:'#1e293b'}}>
              🎯 Health Goals & AI Predictions
            </div>
            <div style={{fontSize:12,color:'#94a3b8'}}>
              AI analyzes your trend daily — no manual entry needed
            </div>
          </div>
          <div style={{display:'flex',gap:8}}>
            <button onClick={getAISuggestions} disabled={suggesting}
              style={{background:'#0f172a',color:'#fff',border:'none',
                padding:'8px 16px',borderRadius:8,fontSize:12,fontWeight:600,
                cursor:'pointer',fontFamily:'inherit'}}>
              {suggesting ? '🤖 Thinking...' : '🤖 AI Suggest Goals'}
            </button>
            <button onClick={()=>setShowAdd(!showAdd)}
              style={{background:'#10b981',color:'#fff',border:'none',
                padding:'8px 16px',borderRadius:8,fontSize:12,fontWeight:600,
                cursor:'pointer',fontFamily:'inherit'}}>
              + Add Goal
            </button>
          </div>
        </div>

        <div className="page-content">

          {/* AI DAILY PREDICTION */}
          {analyzing ? (
            <div style={{...card,marginBottom:16,textAlign:'center',padding:'24px'}}>
              <div style={{fontSize:24,marginBottom:8}}>🤖</div>
              <div style={{fontSize:13,color:'#64748b'}}>
                AI is analyzing your health trend...
              </div>
            </div>
          ) : dailyAnalysis?.analysis && (
            <div style={{marginBottom:16}}>
              {/* Trend Header */}
              <div style={{background:'linear-gradient(135deg,#0f172a,#1e3a5f)',
                borderRadius:14,padding:'18px 20px',marginBottom:12}}>
                <div style={{fontSize:10,color:'#38bdf8',fontWeight:600,
                  textTransform:'uppercase',marginBottom:6}}>
                  🤖 AI Daily Health Trend Analysis
                </div>
                <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:8}}>
                  <span style={{fontSize:28}}>
                    {trendIcon(dailyAnalysis.analysis.trend)}
                  </span>
                  <div>
                    <div style={{fontSize:16,fontWeight:700,
                      color:trendColor(dailyAnalysis.analysis.trend),
                      textTransform:'capitalize'}}>
                      Your health is {dailyAnalysis.analysis.trend}
                    </div>
                    <div style={{fontSize:12,color:'#94a3b8'}}>
                      Based on {dailyAnalysis.recordsAnalyzed} records
                    </div>
                  </div>
                </div>
                <div style={{fontSize:13,color:'#e2e8f0',lineHeight:1.6}}>
                  {dailyAnalysis.analysis.trendSummary}
                </div>
              </div>

              {/* Predictions Grid */}
              <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',
                gap:12,marginBottom:12}}>
                <div style={{...card,textAlign:'center'}}>
                  <div style={{fontSize:11,color:'#94a3b8',marginBottom:4}}>
                    Predicted Score (7 days)
                  </div>
                  <div style={{fontSize:26,fontWeight:700,
                    color:dailyAnalysis.analysis.predictedScoreNextWeek>=70?
                      '#10b981':'#ef4444'}}>
                    {dailyAnalysis.analysis.predictedScoreNextWeek}
                  </div>
                  <div style={{fontSize:10,color:'#94a3b8'}}>out of 100</div>
                </div>
                <div style={{...card,textAlign:'center'}}>
                  <div style={{fontSize:11,color:'#94a3b8',marginBottom:4}}>
                    Predicted Score (30 days)
                  </div>
                  <div style={{fontSize:26,fontWeight:700,
                    color:dailyAnalysis.analysis.predictedScoreNextMonth>=70?
                      '#10b981':'#ef4444'}}>
                    {dailyAnalysis.analysis.predictedScoreNextMonth}
                  </div>
                  <div style={{fontSize:10,color:'#94a3b8'}}>out of 100</div>
                </div>
                <div style={{...card,textAlign:'center'}}>
                  <div style={{fontSize:11,color:'#94a3b8',marginBottom:4}}>
                    Fastest Changing
                  </div>
                  <div style={{fontSize:15,fontWeight:700,color:'#1e293b',marginBottom:2}}>
                    {dailyAnalysis.analysis.fastestChangingMetric}
                  </div>
                  <span style={{background:
                    dailyAnalysis.analysis.fastestChangingDirection==='improving'?
                      '#d1fae5':'#fee2e2',
                    color:dailyAnalysis.analysis.fastestChangingDirection==='improving'?
                      '#065f46':'#991b1b',
                    fontSize:10,padding:'2px 8px',borderRadius:10,fontWeight:600}}>
                    {dailyAnalysis.analysis.fastestChangingDirection}
                  </span>
                </div>
              </div>

              {/* 7 day + 30 day predictions */}
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>
                <div style={{...card,borderLeft:'3px solid #38bdf8'}}>
                  <div style={{fontSize:11,color:'#38bdf8',fontWeight:600,
                    marginBottom:6}}>📅 Next 7 Days</div>
                  <div style={{fontSize:13,color:'#475569',lineHeight:1.6}}>
                    {dailyAnalysis.analysis.prediction7Days}
                  </div>
                </div>
                <div style={{...card,borderLeft:'3px solid #a78bfa'}}>
                  <div style={{fontSize:11,color:'#a78bfa',fontWeight:600,
                    marginBottom:6}}>📅 Next 30 Days</div>
                  <div style={{fontSize:13,color:'#475569',lineHeight:1.6}}>
                    {dailyAnalysis.analysis.prediction30Days}
                  </div>
                </div>
              </div>

              {/* Urgent Action */}
              {dailyAnalysis.analysis.urgentAction && (
                <div style={{background:'#fef3c7',border:'1px solid #fde68a',
                  borderRadius:12,padding:'14px 18px',marginBottom:12}}>
                  <div style={{fontSize:11,fontWeight:600,color:'#92400e',marginBottom:4}}>
                    ⚡ Most Important Action Right Now
                  </div>
                  <div style={{fontSize:13,color:'#78350f',lineHeight:1.5}}>
                    {dailyAnalysis.analysis.urgentAction}
                  </div>
                </div>
              )}

              {/* Positive + Negative Changes */}
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                {dailyAnalysis.analysis.positiveChanges?.length > 0 && (
                  <div style={{...card,background:'#f0fdf4',border:'1px solid #bbf7d0'}}>
                    <div style={{fontSize:12,fontWeight:600,color:'#065f46',marginBottom:8}}>
                      ✅ Improving
                    </div>
                    {dailyAnalysis.analysis.positiveChanges.map((p:string,i:number)=>(
                      <div key={i} style={{fontSize:12,color:'#065f46',
                        marginBottom:4,display:'flex',gap:6}}>
                        <span>↑</span><span>{p}</span>
                      </div>
                    ))}
                  </div>
                )}
                {dailyAnalysis.analysis.negativeChanges?.length > 0 && (
                  <div style={{...card,background:'#fff7ed',border:'1px solid #fed7aa'}}>
                    <div style={{fontSize:12,fontWeight:600,color:'#c2410c',marginBottom:8}}>
                      ⚠️ Needs Attention
                    </div>
                    {dailyAnalysis.analysis.negativeChanges.map((p:string,i:number)=>(
                      <div key={i} style={{fontSize:12,color:'#c2410c',
                        marginBottom:4,display:'flex',gap:6}}>
                        <span>↓</span><span>{p}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* AI SUGGESTIONS */}
          {suggestions.length > 0 && (
            <div style={{...card,marginBottom:16}}>
              <div style={{fontSize:13,fontWeight:600,color:'#1e293b',marginBottom:4}}>
                🤖 AI Suggested Goals for You
              </div>
              <div style={{fontSize:11,color:'#94a3b8',marginBottom:12}}>
                Based on your health data and risk levels
              </div>
              <div style={{display:'flex',flexDirection:'column',gap:8}}>
                {suggestions.map((s:any,i:number)=>(
                  <div key={i} style={{display:'flex',alignItems:'center',
                    gap:12,padding:'12px',background:'#f8fafc',
                    borderRadius:10,border:'1px solid #e2e8f0'}}>
                    <div style={{flex:1}}>
                      <div style={{fontSize:13,fontWeight:600,color:'#1e293b',
                        marginBottom:2}}>{s.title}</div>
                      <div style={{fontSize:11,color:'#64748b',marginBottom:4}}>
                        Target: {s.targetValue} {s.unit} • {s.deadline} days
                      </div>
                      <div style={{fontSize:11,color:'#94a3b8',lineHeight:1.4}}>
                        💡 {s.reason}
                      </div>
                    </div>
                    <button
                      onClick={()=>addGoal({
                        ...s,
                        currentValue: s.currentValue || 0,
                        deadline: new Date(Date.now()+Number(s.deadline)*24*60*60*1000),
                        aiSuggested: true
                      })}
                      style={{background:'#0f172a',color:'#fff',border:'none',
                        padding:'8px 14px',borderRadius:8,fontSize:12,
                        fontWeight:600,cursor:'pointer',fontFamily:'inherit',
                        whiteSpace:'nowrap'}}>
                      + Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ADD GOAL FORM */}
          {showAdd && (
            <div style={{...card,marginBottom:16,border:'2px solid #38bdf8'}}>
              <div style={{fontSize:13,fontWeight:600,color:'#1e293b',marginBottom:16}}>
                Add New Goal
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>
                <div style={{gridColumn:'1/-1'}}>
                  <label style={{display:'block',fontSize:12,color:'#64748b',marginBottom:4}}>
                    Goal Title
                  </label>
                  <input value={form.title}
                    onChange={e=>setForm({...form,title:e.target.value})}
                    placeholder="e.g. Lose 5kg in 60 days"
                    style={{width:'100%',border:'1px solid #e2e8f0',borderRadius:8,
                      padding:'9px 12px',fontSize:13,outline:'none',fontFamily:'inherit'}}/>
                </div>
                <div>
                  <label style={{display:'block',fontSize:12,color:'#64748b',marginBottom:4}}>
                    Category
                  </label>
                  <select value={form.category}
                    onChange={e=>setForm({...form,category:e.target.value})}
                    style={{width:'100%',border:'1px solid #e2e8f0',borderRadius:8,
                      padding:'9px 12px',fontSize:13,outline:'none',fontFamily:'inherit'}}>
                    {categories.map(c=>(
                      <option key={c.key} value={c.key}>{c.icon} {c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{display:'block',fontSize:12,color:'#64748b',marginBottom:4}}>
                    Unit
                  </label>
                  <input value={form.unit}
                    onChange={e=>setForm({...form,unit:e.target.value})}
                    placeholder="kg, hours, days..."
                    style={{width:'100%',border:'1px solid #e2e8f0',borderRadius:8,
                      padding:'9px 12px',fontSize:13,outline:'none',fontFamily:'inherit'}}/>
                </div>
                <div>
                  <label style={{display:'block',fontSize:12,color:'#64748b',marginBottom:4}}>
                    Current Value
                  </label>
                  <input type="number" value={form.currentValue}
                    onChange={e=>setForm({...form,currentValue:e.target.value})}
                    style={{width:'100%',border:'1px solid #e2e8f0',borderRadius:8,
                      padding:'9px 12px',fontSize:13,outline:'none',fontFamily:'inherit'}}/>
                </div>
                <div>
                  <label style={{display:'block',fontSize:12,color:'#64748b',marginBottom:4}}>
                    Target Value
                  </label>
                  <input type="number" value={form.targetValue}
                    onChange={e=>setForm({...form,targetValue:e.target.value})}
                    style={{width:'100%',border:'1px solid #e2e8f0',borderRadius:8,
                      padding:'9px 12px',fontSize:13,outline:'none',fontFamily:'inherit'}}/>
                </div>
                <div>
                  <label style={{display:'block',fontSize:12,color:'#64748b',marginBottom:4}}>
                    Deadline
                  </label>
                  <select value={form.deadline}
                    onChange={e=>setForm({...form,deadline:e.target.value})}
                    style={{width:'100%',border:'1px solid #e2e8f0',borderRadius:8,
                      padding:'9px 12px',fontSize:13,outline:'none',fontFamily:'inherit'}}>
                    <option value="7">7 days</option>
                    <option value="14">14 days</option>
                    <option value="30">30 days</option>
                    <option value="60">60 days</option>
                    <option value="90">90 days</option>
                  </select>
                </div>
              </div>
              <div style={{display:'flex',gap:8}}>
                <button onClick={()=>addGoal()}
                  style={{background:'#10b981',color:'#fff',border:'none',
                    padding:'9px 20px',borderRadius:8,fontSize:13,fontWeight:600,
                    cursor:'pointer',fontFamily:'inherit'}}>
                  Save Goal
                </button>
                <button onClick={()=>setShowAdd(false)}
                  style={{background:'transparent',border:'1px solid #e2e8f0',
                    color:'#64748b',padding:'9px 20px',borderRadius:8,fontSize:13,
                    cursor:'pointer',fontFamily:'inherit'}}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* GOALS LIST */}
          {loading ? (
            <div style={{textAlign:'center',padding:'3rem',color:'#94a3b8'}}>
              Loading goals...
            </div>
          ) : goals.length === 0 ? (
            <div style={{...card,textAlign:'center',padding:'3rem'}}>
              <div style={{fontSize:40,marginBottom:12}}>🎯</div>
              <div style={{fontSize:16,fontWeight:600,color:'#1e293b',marginBottom:8}}>
                No goals yet
              </div>
              <div style={{fontSize:13,color:'#94a3b8',marginBottom:20}}>
                Let AI suggest goals based on your health data
              </div>
              <button onClick={getAISuggestions}
                style={{background:'#0f172a',color:'#fff',border:'none',
                  padding:'10px 24px',borderRadius:8,fontSize:13,fontWeight:600,
                  cursor:'pointer',fontFamily:'inherit'}}>
                🤖 Get AI Suggestions
              </button>
            </div>
          ) : (
            <>
              {/* Stats row */}
              <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',
                gap:12,marginBottom:16}}>
                {[
                  { label:'Active Goals', val:goals.filter(g=>g.status==='active').length, color:'#38bdf8' },
                  { label:'Completed',    val:goals.filter(g=>g.status==='completed').length, color:'#10b981' },
                  { label:'Avg Progress', val:Math.round(goals.reduce((a,g)=>a+g.progress,0)/goals.length)+'%', color:'#a78bfa' },
                ].map(s=>(
                  <div key={s.label} style={{...card,textAlign:'center',padding:14}}>
                    <div style={{fontSize:22,fontWeight:700,color:s.color}}>{s.val}</div>
                    <div style={{fontSize:11,color:'#94a3b8',marginTop:2}}>{s.label}</div>
                  </div>
                ))}
              </div>

              <div style={{display:'flex',flexDirection:'column',gap:10}}>
                {goals.map((goal:any)=>{
                  const cat = categories.find(c=>c.key===goal.category);
                  const daysLeft = goal.deadline ?
                    Math.max(0,Math.ceil((new Date(goal.deadline).getTime()-Date.now())/(1000*60*60*24))) : null;
                  return (
                    <div key={goal._id} style={{...card,
                      opacity:goal.status==='completed'?0.85:1,
                      borderLeft:`3px solid ${goal.status==='completed'?'#10b981':
                        goal.status==='failed'?'#ef4444':'#38bdf8'}`}}>
                      <div style={{display:'flex',alignItems:'flex-start',
                        justifyContent:'space-between',marginBottom:12}}>
                        <div style={{display:'flex',alignItems:'center',gap:10}}>
                          <div style={{width:38,height:38,borderRadius:10,
                            background:'#f1f5f9',display:'flex',alignItems:'center',
                            justifyContent:'center',fontSize:18,flexShrink:0}}>
                            {cat?.icon || '🎯'}
                          </div>
                          <div>
                            <div style={{fontSize:14,fontWeight:600,color:'#1e293b'}}>
                              {goal.title}
                            </div>
                            <div style={{display:'flex',gap:6,marginTop:2,flexWrap:'wrap'}}>
                              {goal.aiSuggested && (
                                <span style={{background:'#eff6ff',color:'#1e40af',
                                  fontSize:9,padding:'1px 6px',borderRadius:6,fontWeight:600}}>
                                  🤖 AI Suggested
                                </span>
                              )}
                              <span style={{background:
                                goal.status==='completed'?'#d1fae5':
                                goal.status==='failed'?'#fee2e2':'#f1f5f9',
                                color:goal.status==='completed'?'#065f46':
                                goal.status==='failed'?'#991b1b':'#475569',
                                fontSize:9,padding:'1px 6px',borderRadius:6,fontWeight:600,
                                textTransform:'uppercase'}}>
                                {goal.status}
                              </span>
                              {daysLeft !== null && goal.status==='active' && (
                                <span style={{background:'#fef3c7',color:'#92400e',
                                  fontSize:9,padding:'1px 6px',borderRadius:6,fontWeight:600}}>
                                  {daysLeft}d left
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <button onClick={()=>deleteGoal(goal._id)}
                          style={{background:'transparent',border:'none',
                            color:'#94a3b8',cursor:'pointer',fontSize:16,padding:4}}>
                          ✕
                        </button>
                      </div>

                      {/* Progress bar */}
                      <div style={{marginBottom:10}}>
                        <div style={{display:'flex',justifyContent:'space-between',
                          fontSize:11,color:'#64748b',marginBottom:4}}>
                          <span>{goal.currentValue} {goal.unit}</span>
                          <span style={{fontWeight:600,color:
                            goal.progress>=100?'#10b981':
                            goal.progress>=50?'#f59e0b':'#64748b'}}>
                            {goal.progress}% → Target: {goal.targetValue} {goal.unit}
                          </span>
                        </div>
                        <div style={{height:8,background:'#f1f5f9',borderRadius:4}}>
                          <div style={{height:8,borderRadius:4,
                            width:`${Math.min(goal.progress,100)}%`,
                            background:goal.progress>=100?'#10b981':
                              goal.progress>=50?'#f59e0b':'#38bdf8',
                            transition:'width 0.5s'}}/>
                        </div>
                      </div>

                      {/* Update progress */}
                      {goal.status==='active' && (
                        <div style={{display:'flex',gap:8,alignItems:'center'}}>
                          <input type="number"
                            placeholder="Update current value"
                            defaultValue={goal.currentValue}
                            id={`progress-${goal._id}`}
                            style={{flex:1,border:'1px solid #e2e8f0',borderRadius:6,
                              padding:'6px 10px',fontSize:12,outline:'none',
                              fontFamily:'inherit'}}/>
                          <button
                            onClick={()=>{
                              const el = document.getElementById(`progress-${goal._id}`) as HTMLInputElement;
                              if(el) updateProgress(goal._id, Number(el.value), goal.targetValue);
                            }}
                            style={{background:'#0f172a',color:'#fff',border:'none',
                              padding:'7px 14px',borderRadius:6,fontSize:12,
                              fontWeight:600,cursor:'pointer',fontFamily:'inherit',
                              whiteSpace:'nowrap'}}>
                            Update
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}