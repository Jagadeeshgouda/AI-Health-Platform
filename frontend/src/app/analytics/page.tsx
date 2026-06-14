'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Sidebar from '@/components/Sidebar';
import { Line, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

export default function Analytics() {
  const router = useRouter();
  const [history, setHistory] = useState<any[]>([]);

  useEffect(()=>{
    const token = localStorage.getItem('token');
    if(!token){ router.push('/login'); return; }
    axios.get('http://localhost:5000/api/health/dashboard',{
      headers:{Authorization:`Bearer ${token}`}
    }).then(r=>setHistory(r.data.metricsHistory||[])).catch(console.log);
  },[]);

  const labels = history.slice().reverse().map((_:any,i:number)=>`W${i+1}`);
  const opts: any = {
    responsive:true, maintainAspectRatio:false,
    plugins:{legend:{display:false}},
    scales:{
      x:{grid:{display:false},ticks:{font:{size:10},color:'#94a3b8'}},
      y:{grid:{color:'#f1f5f9'},ticks:{font:{size:10},color:'#94a3b8'}}
    }
  };

  const makeLine = (key:string, color:string) => ({
    labels,
    datasets:[{
      data: history.slice().reverse().map((m:any)=>m[key]||0),
      borderColor: color,
      backgroundColor: color+'15',
      borderWidth:2, fill:true, tension:0.4,
      pointBackgroundColor:color, pointRadius:3,
    }]
  });

  const charts = [
    {title:'Blood Pressure',   sub:'mmHg over time',   key:'bloodPressure', color:'#ef4444'},
    {title:'Glucose Level',    sub:'mg/dL over time',  key:'glucose',       color:'#f59e0b'},
    {title:'BMI Trend',        sub:'BMI over time',    key:'bmi',           color:'#8b5cf6'},
    {title:'Sleep Hours',      sub:'hours per night',  key:'sleepHours',    color:'#06b6d4'},
    {title:'Heart Rate',       sub:'bpm over time',    key:'heartRate',     color:'#ec4899'},
    {title:'Stress Level',     sub:'1-10 scale',       key:'stressLevel',   color:'#f97316'},
  ];

  return (
    <div style={{display:'flex',minHeight:'100vh',background:'#f1f5f9',fontFamily:'"Plus Jakarta Sans",sans-serif'}}>
      <Sidebar/>
      <div style={{flex:1,display:'flex',flexDirection:'column'}}>
        <div style={{background:'#fff',padding:'16px 28px',borderBottom:'1px solid #e2e8f0'}}>
          <div style={{fontSize:16,fontWeight:700,color:'#1e293b'}}>Analytics</div>
          <div style={{fontSize:12,color:'#94a3b8'}}>Your health metrics over time</div>
        </div>
        <div style={{flex:1,padding:'28px',overflowY:'auto'}}>
          {history.length < 2 ? (
            <div style={{textAlign:'center',padding:'4rem',color:'#94a3b8'}}>
              <div style={{fontSize:40,marginBottom:12}}>📈</div>
              <div style={{fontSize:16,fontWeight:600,color:'#1e293b',marginBottom:8}}>Not enough data yet</div>
              <div style={{fontSize:13}}>Submit at least 2 assessments to see trend charts</div>
              <button onClick={()=>router.push('/assessment')}
                style={{background:'#0f172a',color:'#fff',border:'none',padding:'10px 24px',
                  borderRadius:8,cursor:'pointer',fontSize:13,fontWeight:600,marginTop:20,fontFamily:'inherit'}}>
                + New Assessment
              </button>
            </div>
          ) : (
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
              {charts.map(c=>(
                <div key={c.title} style={{background:'#fff',borderRadius:14,padding:'18px 20px',border:'1px solid #e2e8f0'}}>
                  <div style={{fontSize:13,fontWeight:600,color:'#1e293b',marginBottom:2}}>{c.title}</div>
                  <div style={{fontSize:11,color:'#94a3b8',marginBottom:14}}>{c.sub}</div>
                  <div style={{height:150}}>
                    <Line data={makeLine(c.key,c.color)} options={opts}/>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}