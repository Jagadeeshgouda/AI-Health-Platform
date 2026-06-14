'use client';
import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Sidebar from '@/components/Sidebar';

// ── AI Emergency Treatment Component ───────────────────────────
function EmergencyTreatment({ preds }: { preds: any }) {
  const [treatment, setTreatment] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState<string|null>(null);

  useEffect(()=>{
    if (preds) fetchAITreatment();
  },[preds]);

  const fetchAITreatment = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        'http://localhost:5000/api/health/emergency-treatment',
        { predictions: preds },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTreatment(res.data.treatment);
    } catch(e) { console.log('AI treatment fetch failed'); }
    setLoading(false);
  };

  if (loading) return (
    <div style={{background:'#f8fafc',borderRadius:14,padding:'24px',
      border:'1px solid #e2e8f0',marginBottom:16,textAlign:'center'}}>
      <div style={{fontSize:28,marginBottom:8}}>🤖</div>
      <div style={{fontSize:13,color:'#64748b',marginBottom:4}}>
        AI is analyzing your health risks...
      </div>
      <div style={{fontSize:11,color:'#94a3b8'}}>
        Generating personalized emergency guide with Ollama
      </div>
    </div>
  );

  if (!treatment) return null;

  return (
    <div style={{marginBottom:16}}>
      {/* AI Summary Header */}
      <div style={{background:'linear-gradient(135deg,#7f1d1d,#991b1b)',
        borderRadius:14,padding:'18px 20px',marginBottom:12}}>
        <div style={{fontSize:10,color:'#fca5a5',fontWeight:600,
          textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:6}}>
          🤖 AI Emergency Health Guide — Personalized for Your Risks
        </div>
        <div style={{fontSize:14,color:'#fff',lineHeight:1.6}}>
          {treatment.summary}
        </div>
      </div>

      {/* Emergency Symptoms — expandable */}
      {treatment.emergencies?.map((em:any, i:number)=>(
        <div key={i} style={{background:'#fff',borderRadius:14,
          border:'1px solid #fecaca',marginBottom:10,overflow:'hidden'}}>
          <div onClick={()=>setExpanded(expanded===`em${i}`?null:`em${i}`)}
            style={{display:'flex',alignItems:'center',justifyContent:'space-between',
              padding:'14px 18px',cursor:'pointer',
              background:expanded===`em${i}`?'#fee2e2':'#fff',
              transition:'background 0.15s'}}>
            <div style={{display:'flex',alignItems:'center',gap:10}}>
              <span style={{fontSize:20}}>🚨</span>
              <div>
                <div style={{fontSize:13,fontWeight:600,color:'#991b1b'}}>
                  {em.symptom}
                </div>
                <div style={{fontSize:11,color:'#94a3b8'}}>
                  Tap to see emergency steps
                </div>
              </div>
            </div>
            <span style={{fontSize:14,color:'#94a3b8',transition:'transform 0.2s',
              transform:expanded===`em${i}`?'rotate(180deg)':'rotate(0deg)'}}>
              ▼
            </span>
          </div>
          {expanded===`em${i}` && (
            <div style={{padding:'0 18px 16px'}}>
              <div style={{fontSize:11,fontWeight:600,color:'#64748b',
                textTransform:'uppercase',marginBottom:8,marginTop:12}}>
                Immediate Steps:
              </div>
              {em.steps?.map((step:string, j:number)=>(
                <div key={j} style={{display:'flex',gap:10,marginBottom:8,
                  alignItems:'flex-start'}}>
                  <div style={{width:22,height:22,borderRadius:'50%',
                    background:'#fee2e2',color:'#ef4444',display:'flex',
                    alignItems:'center',justifyContent:'center',
                    fontSize:11,fontWeight:700,flexShrink:0,marginTop:1}}>
                    {j+1}
                  </div>
                  <div style={{fontSize:13,color:'#475569',lineHeight:1.5,
                    paddingTop:2}}>{step}</div>
                </div>
              ))}
              {em.medicine && (
                <div style={{background:'#fef3c7',borderRadius:8,
                  padding:'10px 14px',marginTop:10}}>
                  <div style={{fontSize:11,fontWeight:600,color:'#92400e',
                    marginBottom:4}}>💊 Medicine:</div>
                  <div style={{fontSize:13,color:'#78350f'}}>{em.medicine}</div>
                </div>
              )}
              {em.warning && (
                <div style={{background:'#fee2e2',borderRadius:8,
                  padding:'8px 14px',marginTop:8}}>
                  <div style={{fontSize:12,color:'#991b1b',fontWeight:500}}>
                    ⚠️ {em.warning}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ))}

      {/* Home Remedies */}
      {treatment.homeRemedies?.length > 0 && (
        <div style={{background:'#fff',borderRadius:14,padding:'16px 20px',
          border:'1px solid #bbf7d0',marginBottom:10}}>
          <div style={{fontSize:13,fontWeight:600,color:'#065f46',marginBottom:12}}>
            🌿 AI-Generated Home Remedies
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
            {treatment.homeRemedies.map((tip:string, i:number)=>(
              <div key={i} style={{display:'flex',gap:8,alignItems:'flex-start',
                background:'#f0fdf4',borderRadius:8,padding:'8px 10px'}}>
                <span style={{color:'#10b981',flexShrink:0}}>✓</span>
                <div style={{fontSize:12,color:'#065f46',lineHeight:1.5}}>{tip}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* OTC Medicines */}
      {treatment.otcMedicines?.length > 0 && (
        <div style={{background:'#fff',borderRadius:14,padding:'16px 20px',
          border:'1px solid #e2e8f0',marginBottom:10}}>
          <div style={{fontSize:13,fontWeight:600,color:'#1e293b',marginBottom:2}}>
            💊 Safe Over-The-Counter Medicines
          </div>
          <div style={{fontSize:11,color:'#94a3b8',marginBottom:12}}>
            Available without prescription in Indian pharmacies
          </div>
          <div style={{display:'flex',flexDirection:'column',gap:8}}>
            {treatment.otcMedicines.map((med:any, i:number)=>(
              <div key={i} style={{display:'flex',gap:12,padding:'10px 12px',
                background:'#f8fafc',borderRadius:8,alignItems:'flex-start',
                border:'1px solid #e2e8f0'}}>
                <div style={{width:32,height:32,borderRadius:8,background:'#eff6ff',
                  display:'flex',alignItems:'center',justifyContent:'center',
                  fontSize:16,flexShrink:0}}>💊</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:13,fontWeight:600,color:'#1e293b',
                    marginBottom:2}}>{med.name}</div>
                  <div style={{fontSize:12,color:'#64748b',marginBottom:4}}>
                    {med.use}
                  </div>
                  <span style={{background:'#d1fae5',color:'#065f46',
                    fontSize:10,padding:'2px 8px',borderRadius:10,fontWeight:500}}>
                    {med.caution}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Foods to Avoid */}
      {treatment.foodsToAvoid?.length > 0 && (
        <div style={{background:'#fff7ed',borderRadius:14,padding:'16px 20px',
          border:'1px solid #fed7aa',marginBottom:10}}>
          <div style={{fontSize:13,fontWeight:600,color:'#c2410c',marginBottom:10}}>
            🚫 Foods to Avoid
          </div>
          <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
            {treatment.foodsToAvoid.map((food:string, i:number)=>(
              <span key={i} style={{background:'#fee2e2',color:'#991b1b',
                fontSize:12,padding:'4px 12px',borderRadius:20,fontWeight:500}}>
                ✗ {food}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Go to Hospital If */}
      {treatment.goToHospitalIf?.length > 0 && (
        <div style={{background:'#fee2e2',borderRadius:14,padding:'16px 20px',
          border:'1px solid #fecaca',marginBottom:10}}>
          <div style={{fontSize:13,fontWeight:700,color:'#991b1b',marginBottom:10}}>
            🏥 Go to Hospital Immediately If:
          </div>
          {treatment.goToHospitalIf.map((cond:string, i:number)=>(
            <div key={i} style={{display:'flex',gap:8,marginBottom:6}}>
              <span style={{color:'#ef4444',flexShrink:0}}>🔴</span>
              <div style={{fontSize:13,color:'#991b1b',lineHeight:1.5}}>{cond}</div>
            </div>
          ))}
          <div style={{display:'flex',gap:8,marginTop:12}}>
            <a href="tel:108" style={{flex:1,background:'#ef4444',color:'#fff',
              padding:'10px',borderRadius:8,textAlign:'center',textDecoration:'none',
              fontWeight:700,fontSize:14}}>
              🚑 108 Ambulance
            </a>
            <a href="tel:112" style={{flex:1,background:'#dc2626',color:'#fff',
              padding:'10px',borderRadius:8,textAlign:'center',textDecoration:'none',
              fontWeight:700,fontSize:14}}>
              🆘 112 Emergency
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main Doctors Page ───────────────────────────────────────────
export default function Doctors() {
  const router = useRouter();
  const [location, setLocation] = useState<any>(null);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [speciality, setSpeciality] = useState('doctor');
  const [preds, setPreds] = useState<any>(null);
  const [searched, setSearched] = useState(false);
  const [sortBy, setSortBy] = useState('distance');
  const [sortDir, setSortDir] = useState<'asc'|'desc'>('asc');
  const [showEmergency, setShowEmergency] = useState(false);

  useEffect(()=>{
    const token = localStorage.getItem('token');
    if(!token){ router.push('/login'); return; }
    axios.get('http://localhost:5000/api/health/dashboard',{
      headers:{Authorization:`Bearer ${token}`}
    }).then(r=>setPreds(r.data.latestPredictions)).catch(console.log);
  },[]);

  const specialities = [
    { label:'General Physician', key:'doctor',        icon:'👨‍⚕️' },
    { label:'Cardiologist',      key:'cardiologist',  icon:'❤️' },
    { label:'Diabetologist',     key:'diabetologist', icon:'🩸' },
    { label:'Nutritionist',      key:'nutritionist',  icon:'🥗' },
    { label:'Psychiatrist',      key:'psychiatrist',  icon:'🧠' },
    { label:'Hospital',          key:'hospital',      icon:'🏥' },
    { label:'Pharmacy',          key:'pharmacy',      icon:'💊' },
    { label:'Clinic',            key:'clinic',        icon:'🏨' },
  ];

  const suggestedSpec = preds ? (
    preds.heartRisk==='High'    ? 'cardiologist' :
    preds.diabetesRisk==='High' ? 'diabetologist' :
    preds.stressRisk==='High'   ? 'psychiatrist' :
    preds.sleepRisk==='High'    ? 'doctor' :
    'doctor'
  ) : 'doctor';

  const getDistance = (lat1:number, lng1:number, lat2:number, lng2:number) => {
    const R = 6371;
    const dLat = (lat2-lat1)*Math.PI/180;
    const dLng = (lng2-lng1)*Math.PI/180;
    const a = Math.sin(dLat/2)**2 +
      Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
    return parseFloat((R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a))).toFixed(2));
  };

  const searchDoctors = async () => {
    setLoading(true); setError(''); setDoctors([]); setSearched(false);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setLocation({ lat, lng });
        try {
          const query = `
            [out:json][timeout:25];
            (
              node["amenity"="${speciality}"](around:5000,${lat},${lng});
              way["amenity"="${speciality}"](around:5000,${lat},${lng});
              node["healthcare"="${speciality}"](around:5000,${lat},${lng});
              node["amenity"="hospital"](around:5000,${lat},${lng});
              node["amenity"="clinic"](around:5000,${lat},${lng});
              node["amenity"="pharmacy"](around:5000,${lat},${lng});
            );
            out body; >; out skel qt;
          `;
          const res = await axios.post(
            'https://overpass-api.de/api/interpreter', query,
            { headers: { 'Content-Type': 'text/plain' } }
          );
          const elements = res.data.elements || [];
          const places = elements
            .filter((e:any) => e.tags?.name)
            .map((e:any) => {
              const dlat = e.lat || e.center?.lat;
              const dlng = e.lon || e.center?.lon;
              return {
                name:       e.tags.name,
                address:    [e.tags['addr:street'], e.tags['addr:city']]
                              .filter(Boolean).join(', ') || 'Address not listed',
                phone:      e.tags.phone || e.tags['contact:phone'] || null,
                website:    e.tags.website || null,
                opening:    e.tags.opening_hours || null,
                type:       e.tags.amenity || e.tags.healthcare || speciality,
                lat:        dlat,
                lng:        dlng,
                distance:   dlat && dlng ? getDistance(lat, lng, dlat, dlng) : 999,
                popularity: Object.keys(e.tags).length,
              };
            })
            .filter((p:any) => p.lat && p.lng)
            .slice(0, 20);
          setDoctors(places);
          setSearched(true);
          if (places.length===0) setError('No results found. Try Hospital or Clinic.');
        } catch(e) { setError('Search failed. Please try again.'); }
        setLoading(false);
      },
      () => { setError('Location access denied.'); setLoading(false); }
    );
  };

  const sortedDoctors = useMemo(()=>{
    return [...doctors].sort((a,b)=>{
      let val = 0;
      if (sortBy==='distance')   val = a.distance - b.distance;
      if (sortBy==='name')       val = a.name.localeCompare(b.name);
      if (sortBy==='popularity') val = b.popularity - a.popularity;
      return sortDir==='asc' ? val : -val;
    });
  }, [doctors, sortBy, sortDir]);

  const card = {background:'#fff',borderRadius:14,padding:'18px 20px',border:'1px solid #e2e8f0'};
  const sortOptions = [
    { key:'distance',   label:'Distance', icon:'📍' },
    { key:'name',       label:'Name',     icon:'🔤' },
    { key:'popularity', label:'Popular',  icon:'⭐' },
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
              🏥 Nearby Doctors & Emergency Guide
            </div>
            <div style={{fontSize:12,color:'#94a3b8'}}>
              AI emergency treatment + OpenStreetMap doctor search
            </div>
          </div>
          {doctors.length > 0 && (
            <div style={{fontSize:12,color:'#10b981',fontWeight:600}}>
              ✅ {doctors.length} places found
            </div>
          )}
        </div>

        <div className="page-content">

          {/* AI SUGGESTION */}
          {preds && (
            <div style={{background:'linear-gradient(135deg,#0f172a,#1e3a5f)',
              borderRadius:14,padding:'16px 20px',marginBottom:16}}>
              <div style={{fontSize:10,color:'#38bdf8',fontWeight:600,
                textTransform:'uppercase',marginBottom:6}}>
                🤖 AI Recommendation Based on Your Risks
              </div>
              <div style={{fontSize:14,color:'#e2e8f0',marginBottom:12}}>
                Your highest risk suggests visiting a{' '}
                <strong style={{color:'#38bdf8'}}>
                  {specialities.find(s=>s.key===suggestedSpec)?.label}
                </strong>
              </div>
              <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                <button onClick={()=>setSpeciality(suggestedSpec)}
                  style={{background:'rgba(56,189,248,0.15)',border:'1px solid #38bdf8',
                    color:'#38bdf8',padding:'7px 14px',borderRadius:8,fontSize:12,
                    cursor:'pointer',fontFamily:'inherit',fontWeight:500}}>
                  Use Suggested Speciality
                </button>
                <button onClick={()=>setShowEmergency(!showEmergency)}
                  style={{background:showEmergency?'#ef4444':'rgba(239,68,68,0.15)',
                    border:'1px solid #ef4444',
                    color:showEmergency?'#fff':'#ef4444',
                    padding:'7px 14px',borderRadius:8,fontSize:12,
                    cursor:'pointer',fontFamily:'inherit',fontWeight:500}}>
                  {showEmergency ? '✕ Hide' : '🚨 Show'} AI Emergency Guide
                </button>
              </div>
            </div>
          )}

          {/* AI EMERGENCY TREATMENT — toggleable */}
          {showEmergency && preds && (
            <EmergencyTreatment preds={preds} />
          )}

          {/* SEARCH PANEL */}
          <div style={{...card,marginBottom:16}}>
            <div style={{fontSize:13,fontWeight:600,color:'#1e293b',marginBottom:12}}>
              Find Nearby Doctors
            </div>
            <div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:16}}>
              {specialities.map(s=>(
                <button key={s.key} onClick={()=>setSpeciality(s.key)}
                  style={{padding:'8px 14px',borderRadius:8,fontSize:12,cursor:'pointer',
                    fontFamily:'inherit',fontWeight:500,display:'flex',alignItems:'center',gap:6,
                    background:speciality===s.key?'#0f172a':'#f1f5f9',
                    color:speciality===s.key?'#fff':'#475569',
                    border:speciality===s.key?'none':'1px solid #e2e8f0',
                    transition:'all 0.15s'}}>
                  {s.icon} {s.label}
                </button>
              ))}
            </div>
            <button onClick={searchDoctors} disabled={loading}
              style={{background:'#10b981',color:'#fff',border:'none',
                padding:'11px 24px',borderRadius:8,fontSize:13,fontWeight:600,
                cursor:'pointer',fontFamily:'inherit'}}>
              {loading ? '⏳ Searching...' :
                `📍 Find Nearby ${specialities.find(s=>s.key===speciality)?.label}`}
            </button>
            {error && (
              <div style={{marginTop:10,background:'#fee2e2',color:'#991b1b',
                padding:'10px 14px',borderRadius:8,fontSize:13}}>⚠️ {error}</div>
            )}
          </div>

          {/* SORT BAR */}
          {doctors.length > 0 && (
            <div style={{...card,marginBottom:16,padding:'14px 20px'}}>
              <div style={{display:'flex',alignItems:'center',gap:10,flexWrap:'wrap'}}>
                <div style={{fontSize:12,fontWeight:600,color:'#64748b'}}>Sort by:</div>
                <div style={{display:'flex',gap:6}}>
                  {sortOptions.map(s=>(
                    <button key={s.key} onClick={()=>setSortBy(s.key)}
                      style={{padding:'6px 12px',borderRadius:8,fontSize:12,cursor:'pointer',
                        fontFamily:'inherit',fontWeight:500,
                        background:sortBy===s.key?'#0f172a':'#f1f5f9',
                        color:sortBy===s.key?'#fff':'#475569',
                        border:sortBy===s.key?'none':'1px solid #e2e8f0'}}>
                      {s.icon} {s.label}
                    </button>
                  ))}
                </div>
                <div style={{display:'flex',gap:6,marginLeft:'auto'}}>
                  {(['asc','desc'] as const).map(d=>(
                    <button key={d} onClick={()=>setSortDir(d)}
                      style={{padding:'6px 12px',borderRadius:8,fontSize:12,cursor:'pointer',
                        fontFamily:'inherit',fontWeight:500,
                        background:sortDir===d?'#38bdf8':'#f1f5f9',
                        color:sortDir===d?'#fff':'#475569',
                        border:sortDir===d?'none':'1px solid #e2e8f0'}}>
                      {d==='asc'?'↑ Asc':'↓ Desc'}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{marginTop:8,fontSize:11,color:'#94a3b8'}}>
                {sortedDoctors.length} results — sorted by{' '}
                <strong style={{color:'#1e293b'}}>
                  {sortOptions.find(s=>s.key===sortBy)?.label}
                </strong>{' '}
                ({sortDir==='asc'?'lowest':'highest'} first)
                {sortBy==='distance' && sortedDoctors[0] &&
                  ` • nearest ${sortedDoctors[0].distance}km`}
              </div>
            </div>
          )}

          {/* RESULTS */}
          {sortedDoctors.length > 0 && (
            <div style={{display:'flex',flexDirection:'column',gap:10,marginBottom:20}}>
              {sortedDoctors.map((doc:any,i:number)=>(
                <div key={i} style={{...card,display:'flex',
                  alignItems:'flex-start',gap:14,position:'relative' as const}}>
                  <div style={{position:'absolute' as const,top:12,right:12,
                    background:'#f1f5f9',borderRadius:6,padding:'2px 8px',
                    fontSize:10,color:'#64748b',fontWeight:600}}>#{i+1}</div>
                  <div style={{width:46,height:46,borderRadius:10,flexShrink:0,
                    background:'#eff6ff',display:'flex',alignItems:'center',
                    justifyContent:'center',fontSize:22}}>
                    {specialities.find(s=>s.key===doc.type)?.icon ||
                     specialities.find(s=>s.key===speciality)?.icon || '👨‍⚕️'}
                  </div>
                  <div style={{flex:1,minWidth:0,paddingRight:40}}>
                    <div style={{fontSize:14,fontWeight:600,color:'#1e293b',marginBottom:3}}>
                      {doc.name}
                    </div>
                    <div style={{fontSize:12,color:'#64748b',marginBottom:6}}>
                      📍 {doc.address}
                    </div>
                    <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                      <span style={{background:doc.distance<=1?'#d1fae5':
                        doc.distance<=3?'#fef3c7':'#f1f5f9',
                        color:doc.distance<=1?'#065f46':
                        doc.distance<=3?'#92400e':'#475569',
                        fontSize:11,padding:'2px 8px',borderRadius:6,fontWeight:600}}>
                        🚗 {doc.distance} km
                      </span>
                      <span style={{background:'#eff6ff',color:'#1e40af',
                        fontSize:11,padding:'2px 8px',borderRadius:6,fontWeight:500}}>
                        ⭐ {doc.popularity}
                      </span>
                      {doc.phone && (
                        <a href={`tel:${doc.phone}`}
                          style={{background:'#f0fdf4',color:'#10b981',
                            fontSize:11,padding:'2px 8px',borderRadius:6,
                            fontWeight:500,textDecoration:'none'}}>
                          📞 {doc.phone}
                        </a>
                      )}
                      {doc.opening && (
                        <span style={{fontSize:11,color:'#94a3b8'}}>
                          🕐 {doc.opening}
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{display:'flex',flexDirection:'column',gap:6,flexShrink:0}}>
                    <a href={`https://www.openstreetmap.org/?mlat=${doc.lat}&mlon=${doc.lng}&zoom=17`}
                      target="_blank" rel="noreferrer"
                      style={{background:'#0f172a',color:'#fff',padding:'7px 12px',
                        borderRadius:8,fontSize:11,fontWeight:600,
                        textDecoration:'none',textAlign:'center',whiteSpace:'nowrap'}}>
                      🗺 Map
                    </a>
                    <a href={`https://www.google.com/maps/dir/?api=1&destination=${doc.lat},${doc.lng}`}
                      target="_blank" rel="noreferrer"
                      style={{background:'#eff6ff',color:'#1e40af',padding:'7px 12px',
                        borderRadius:8,fontSize:11,fontWeight:600,
                        textDecoration:'none',textAlign:'center',whiteSpace:'nowrap'}}>
                      🧭 Route
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* NO RESULTS */}
          {searched && doctors.length===0 && !loading && !error && (
            <div style={{...card,textAlign:'center',padding:'3rem',marginBottom:20}}>
              <div style={{fontSize:40,marginBottom:12}}>🔍</div>
              <div style={{fontSize:15,fontWeight:600,color:'#1e293b',marginBottom:8}}>
                No results found nearby
              </div>
              <div style={{fontSize:13,color:'#94a3b8'}}>
                Try Hospital or Clinic for broader results
              </div>
            </div>
          )}

          {/* EMERGENCY NUMBERS */}
          <div style={{background:'#fee2e2',border:'1px solid #fecaca',
            borderRadius:14,padding:'20px'}}>
            <div style={{fontSize:13,fontWeight:700,color:'#991b1b',marginBottom:14}}>
              🚨 Emergency Numbers — India
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10,
              marginBottom:12}}>
              {[
                {label:'Ambulance',       num:'108', icon:'🚑', color:'#ef4444'},
                {label:'Emergency',       num:'112', icon:'🆘', color:'#dc2626'},
                {label:'Health Helpline', num:'104', icon:'📞', color:'#f97316'},
              ].map(e=>(
                <a key={e.num} href={`tel:${e.num}`}
                  style={{background:'#fff',borderRadius:10,padding:'14px',
                    textAlign:'center',textDecoration:'none',
                    border:'1px solid #fecaca',display:'block'}}>
                  <div style={{fontSize:28,marginBottom:6}}>{e.icon}</div>
                  <div style={{fontSize:22,fontWeight:700,color:e.color}}>{e.num}</div>
                  <div style={{fontSize:11,color:'#991b1b',marginTop:2}}>{e.label}</div>
                </a>
              ))}
            </div>
            <div style={{padding:'10px',background:'#fff',borderRadius:8,
              fontSize:12,color:'#991b1b',textAlign:'center',fontWeight:500}}>
              ⚠️ Chest pain, breathing difficulty or severe symptoms — call 108 immediately
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}