'use client';
import { useEffect, useState } from 'react';

export default function DarkModeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(()=>{
    const saved = localStorage.getItem('darkMode') === 'true';
    setDark(saved);
    if (saved) document.documentElement.classList.add('dark-mode');
  },[]);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    localStorage.setItem('darkMode', String(next));
    if (next) {
      document.documentElement.classList.add('dark-mode');
    } else {
      document.documentElement.classList.remove('dark-mode');
    }
  };

  return (
    <button onClick={toggle}
      title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      style={{
        position:'fixed', bottom:20, right:20, zIndex:999,
        width:48, height:48, borderRadius:'50%',
        background:dark?'#f1f5f9':'#0f172a',
        color:dark?'#0f172a':'#f1f5f9',
        border:'none', cursor:'pointer', fontSize:22,
        display:'flex', alignItems:'center', justifyContent:'center',
        boxShadow:'0 4px 12px rgba(0,0,0,0.3)',
        transition:'all 0.2s'
      }}>
      {dark ? '☀️' : '🌙'}
    </button>
  );
}