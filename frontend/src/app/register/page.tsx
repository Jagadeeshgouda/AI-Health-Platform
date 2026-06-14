'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function Register() {
  const router = useRouter();
  const [form, setForm] = useState({ name:'', email:'', password:'', age:'', gender:'male' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true); setError('');
    try {
      const res = await axios.post('http://localhost:5000/api/auth/register', form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    }
    setLoading(false);
  };

  return (
    <div style={{minHeight:'100vh',background:'linear-gradient(135deg,#0f172a 0%,#1e3a5f 100%)',display:'flex',flexDirection:'column'}}>
      <nav style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'1.2rem 2rem'}}>
        <div style={{fontWeight:700,fontSize:'1.1rem',color:'#38bdf8'}}>AIHP <span style={{color:'#fff'}}>Platform</span></div>
        <button onClick={()=>router.push('/')} style={{background:'transparent',border:'1px solid rgba(255,255,255,0.2)',color:'#fff',padding:'7px 18px',borderRadius:8,cursor:'pointer',fontSize:13}}>← Back</button>
      </nav>
      <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',padding:'2rem'}}>
        <div style={{background:'#fff',borderRadius:16,padding:'2rem',width:'100%',maxWidth:380,boxShadow:'0 25px 50px rgba(0,0,0,0.3)'}}>
          <div style={{fontWeight:700,fontSize:'1.4rem',color:'#0f172a',marginBottom:4}}>Create account</div>
          <div style={{fontSize:13,color:'#94a3b8',marginBottom:'1.5rem'}}>Start monitoring your health with AI</div>
          {error && <div style={{background:'#fee2e2',color:'#991b1b',padding:'10px 14px',borderRadius:8,fontSize:13,marginBottom:'1rem'}}>{error}</div>}
          {[
            {label:'Full name',key:'name',type:'text',ph:'Jagadeesh'},
            {label:'Email address',key:'email',type:'email',ph:'you@example.com'},
            {label:'Password',key:'password',type:'password',ph:'Min. 6 characters'},
            {label:'Age',key:'age',type:'number',ph:'25'},
          ].map(f=>(
            <div key={f.key} style={{marginBottom:'1rem'}}>
              <label style={{display:'block',fontSize:12,fontWeight:500,color:'#475569',marginBottom:5}}>{f.label}</label>
              <input type={f.type} placeholder={f.ph} value={(form as any)[f.key]}
                onChange={e=>setForm({...form,[f.key]:e.target.value})}
                style={{width:'100%',border:'1px solid #e2e8f0',borderRadius:8,padding:'9px 12px',fontSize:13,color:'#1e293b',outline:'none',fontFamily:'inherit'}}/>
            </div>
          ))}
          <button onClick={handleSubmit} disabled={loading}
            style={{width:'100%',background:'#0f172a',color:'#fff',border:'none',padding:11,borderRadius:8,fontSize:14,fontWeight:600,cursor:'pointer',marginTop:4,fontFamily:'inherit'}}>
            {loading ? 'Creating account...' : 'Create Account →'}
          </button>
          <div style={{textAlign:'center',fontSize:12,color:'#94a3b8',marginTop:'1rem'}}>
            Already have an account?{' '}<span onClick={()=>router.push('/login')} style={{color:'#38bdf8',cursor:'pointer'}}>Login here</span>
          </div>
        </div>
      </div>
    </div>
  );
}