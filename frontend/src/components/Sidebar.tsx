'use client';
import { useRouter, usePathname } from 'next/navigation';
import { useState } from 'react';

export default function Sidebar() {
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);

const navItems = [
  { icon:'📊', label:'Dashboard',  path:'/dashboard' },
  { icon:'🩺', label:'Assessment', path:'/assessment' },
  { icon:'🧠', label:'AI Insights',path:'/insights' },
  { icon:'🎯', label:'Goals',      path:'/goals' },
  { icon:'🎤', label:'Voice AI',   path:'/voice' },
  { icon:'📈', label:'Analytics',  path:'/analytics' },
  { icon:'🏥', label:'Doctors',    path:'/doctors' },
  { icon:'📄', label:'Reports',    path:'/reports' },
  { icon:'⚙️', label:'Settings',  path:'/settings' },
  { icon:'🥗', label:'Food AI', path:'/food' },
];

  const logout = () => { localStorage.clear(); router.push('/login'); };

  const navigate = (p: string) => { router.push(p); setOpen(false); };

  return (
    <>
      {/* MOBILE TOPBAR */}
      <div style={{display:'none',position:'fixed',top:0,left:0,right:0,zIndex:100,
        background:'#0f172a',padding:'12px 16px',alignItems:'center',
        justifyContent:'space-between',borderBottom:'1px solid rgba(255,255,255,0.1)'}}
        className="mobile-topbar">
        <div style={{fontWeight:700,fontSize:15,color:'#38bdf8'}}>
          AIHP <span style={{color:'#fff'}}>Health</span>
        </div>
        <button onClick={()=>setOpen(!open)}
          style={{background:'rgba(255,255,255,0.1)',border:'none',color:'#fff',
            width:36,height:36,borderRadius:8,cursor:'pointer',fontSize:18}}>
          {open ? '✕' : '☰'}
        </button>
      </div>

      {/* MOBILE OVERLAY */}
      {open && (
        <div onClick={()=>setOpen(false)}
          style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',zIndex:149,display:'none'}}
          className="mobile-overlay"/>
      )}

      {/* SIDEBAR */}
      <div className="sidebar" style={{width:220,background:'#0f172a',display:'flex',
        flexDirection:'column',flexShrink:0,minHeight:'100vh'}}>
        <div style={{padding:'22px 20px 28px',fontWeight:700,fontSize:16,color:'#38bdf8',
          borderBottom:'1px solid rgba(255,255,255,0.05)',cursor:'pointer'}}
          onClick={()=>navigate('/dashboard')}>
          AIHP <span style={{color:'#fff'}}>Health</span>
        </div>
        <div style={{flex:1,paddingTop:8}}>
          {navItems.map(n=>(
            <div key={n.label} onClick={()=>navigate(n.path)}
              style={{display:'flex',alignItems:'center',gap:12,padding:'11px 20px',
                color:path===n.path?'#fff':'#64748b',fontSize:13,cursor:'pointer',
                background:path===n.path?'rgba(56,189,248,0.12)':'transparent',
                borderLeft:path===n.path?'3px solid #38bdf8':'3px solid transparent',
                transition:'all 0.15s'}}>
              <span style={{fontSize:15}}>{n.icon}</span>
              <span style={{fontWeight:path===n.path?600:400}}>{n.label}</span>
            </div>
          ))}
        </div>
        <div onClick={logout}
          style={{display:'flex',alignItems:'center',gap:12,padding:'14px 20px',
            color:'#ef4444',fontSize:13,cursor:'pointer',
            borderTop:'1px solid rgba(255,255,255,0.05)'}}>
          <span>🚪</span><span>Logout</span>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .mobile-topbar { display: flex !important; }
          .mobile-overlay { display: block !important; }
          .sidebar {
            position: fixed !important;
            top: 0; left: 0; bottom: 0;
            z-index: 150;
            transform: ${open ? 'translateX(0)' : 'translateX(-100%)'};
            transition: transform 0.25s ease;
          }
        }
      `}</style>
    </>
  );
}