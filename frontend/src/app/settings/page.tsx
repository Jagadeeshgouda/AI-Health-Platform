'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';

export default function Settings() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(()=>{
    const token = localStorage.getItem('token');
    if(!token){ router.push('/login'); return; }
    const u = localStorage.getItem('user');
    if(u) setUser(JSON.parse(u));
  },[]);

  const inputStyle = {
    width:'100%', border:'1px solid #e2e8f0', borderRadius:8,
    padding:'10px 14px', fontSize:13, color:'#1e293b',
    outline:'none', fontFamily:'inherit', background:'#fff'
  };

  return (
    <div style={{display:'flex',minHeight:'100vh',background:'#f1f5f9',fontFamily:'"Plus Jakarta Sans",sans-serif'}}>
      <Sidebar/>
      <div style={{flex:1,display:'flex',flexDirection:'column'}}>
        <div style={{background:'#fff',padding:'16px 28px',borderBottom:'1px solid #e2e8f0'}}>
          <div style={{fontSize:16,fontWeight:700,color:'#1e293b'}}>Settings</div>
          <div style={{fontSize:12,color:'#94a3b8'}}>Manage your account preferences</div>
        </div>
        <div style={{flex:1,padding:'28px',overflowY:'auto'}}>
          <div style={{maxWidth:600,display:'flex',flexDirection:'column',gap:16}}>

            {/* Profile */}
            <div style={{background:'#fff',borderRadius:14,padding:'24px',border:'1px solid #e2e8f0'}}>
              <div style={{fontSize:14,fontWeight:600,color:'#1e293b',marginBottom:20}}>Profile Information</div>
              <div style={{display:'flex',alignItems:'center',gap:16,marginBottom:24}}>
                <div style={{width:60,height:60,borderRadius:'50%',background:'#38bdf8',
                  display:'flex',alignItems:'center',justifyContent:'center',
                  fontSize:22,fontWeight:700,color:'#fff'}}>
                  {user?.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <div style={{fontSize:15,fontWeight:600,color:'#1e293b'}}>{user?.name}</div>
                  <div style={{fontSize:13,color:'#94a3b8'}}>{user?.email}</div>
                </div>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
                {[{label:'Full Name',key:'name'},{label:'Email',key:'email'}].map(f=>(
                  <div key={f.key}>
                    <label style={{display:'block',fontSize:12,fontWeight:500,color:'#475569',marginBottom:6}}>
                      {f.label}
                    </label>
                    <input defaultValue={user?.[f.key]||''} style={inputStyle}/>
                  </div>
                ))}
              </div>
            </div>

            {/* Notifications */}
            <div style={{background:'#fff',borderRadius:14,padding:'24px',border:'1px solid #e2e8f0'}}>
              <div style={{fontSize:14,fontWeight:600,color:'#1e293b',marginBottom:20}}>Notifications</div>
              {['Weekly health report email','Risk alert notifications','Assessment reminders'].map((item,i)=>(
                <div key={i} style={{display:'flex',alignItems:'center',justifyContent:'space-between',
                  padding:'12px 0',borderBottom:i<2?'1px solid #f1f5f9':'none'}}>
                  <div style={{fontSize:13,color:'#475569'}}>{item}</div>
                  <div style={{width:40,height:22,borderRadius:11,background:'#10b981',
                    cursor:'pointer',position:'relative' as const}}>
                    <div style={{width:18,height:18,borderRadius:'50%',background:'#fff',
                      position:'absolute' as const,top:2,right:2}}/>
                  </div>
                </div>
              ))}
            </div>

            <button style={{background:'#0f172a',color:'#fff',border:'none',padding:'12px',
              borderRadius:10,fontSize:14,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}