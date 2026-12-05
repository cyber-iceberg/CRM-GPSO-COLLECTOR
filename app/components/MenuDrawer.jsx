'use client';

// =====================================================================
//  GPSO COLLECTOR · Menú hamburguesa (drawer)  ·  app/components/MenuDrawer.jsx
//  Botón que abre un panel lateral con la navegación de la plataforma.
//  Reutilizable en cualquier página (Home, Central, VIP...).
//  · "Cambiar contraseña" → /auth/nueva-contrasena
//  · El panel se pinta directamente en <body> (portal), por encima de TODO,
//    incluida la barra inferior del móvil, y deja hueco abajo para que
//    "Cerrar sesión" se vea entero. Mientras está abierto, la página no hace scroll.
// =====================================================================

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { createClient } from '../../lib/supabase/client';
import { Menu, X, Home, Target, Gem, UploadCloud, User, KeyRound, ShieldCheck, LogOut, Moon, Sun } from 'lucide-react';

// URL de la app de Albert (subir unidades). Cambiar aquí cuando esté lista.
const URL_STOCK = 'https://gpsocollector.com/acceso';

export default function MenuDrawer({ perfil, email }) {
  const router = useRouter();
  const supabase = createClient();
  const [open, setOpen] = useState(false);
  const [tema, setTema] = useState('dark');
  const [montado, setMontado] = useState(false);

  useEffect(() => {
    setMontado(true);
    const actual = document.documentElement.getAttribute('data-theme') || 'dark';
    setTema(actual);
  }, []);

  // con el menú abierto: la página de detrás no se mueve
  useEffect(() => {
    if (!open) return;
    const antes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('menu-abierto');
    return () => { document.body.style.overflow = antes; document.body.classList.remove('menu-abierto'); };
  }, [open]);

  function cambiarTema() {
    const nuevo = tema === 'dark' ? 'light' : 'dark';
    setTema(nuevo);
    document.documentElement.setAttribute('data-theme', nuevo);
    try { localStorage.setItem('gpso-theme', nuevo); } catch (e) {}
  }

  const esAdmin = perfil && perfil.rol === 'admin';
  const esVip = perfil && perfil.vip;

  async function salir() {
    await supabase.auth.signOut();
    router.push('/login'); router.refresh();
  }
  function ir(ruta) { setOpen(false); router.push(ruta); }
  function irStock() { setOpen(false); window.open(URL_STOCK, '_blank', 'noopener,noreferrer'); }

  const panel = (
    <>
      <div className={`scrim ${open ? 'on' : ''}`} onClick={() => setOpen(false)} />
      <div className={`drawer ${open ? 'on' : ''}`}>
        <div className="dhead">
          <div className="who">Sesión iniciada<b>{perfil?.nombre || email}</b></div>
          <button className="dclose" onClick={() => setOpen(false)} aria-label="Cerrar menú"><X size={22} /></button>
        </div>

        <a className="mitem" onClick={() => ir('/')}><span className="ico"><Home size={18} /></span><div>Inicio<small>Tu panel</small></div></a>
        <a className="mitem" onClick={() => ir('/central')}><span className="ico"><Target size={18} /></span><div>Central de Leads<small>Reserva y gestiona clientes</small></div></a>
        {(esVip || esAdmin) && (
          <a className="mitem vip" onClick={() => ir('/vip')}><span className="ico"><Gem size={18} /></span><div>Inversión VIP<small>Coinversión alta gama</small></div></a>
        )}
        <a className="mitem" onClick={irStock}><span className="ico"><UploadCloud size={18} /></span><div>Subir unidades<small>Cede tu coche para venta ↗</small></div></a>

        <div className="dsep" />
        <a className="mitem" onClick={() => ir('/cuenta')}><span className="ico"><User size={18} /></span><div>Mi cuenta<small>Perfil y ajustes</small></div></a>
        <a className="mitem" onClick={() => ir('/auth/nueva-contrasena')}><span className="ico"><KeyRound size={18} /></span><div>Cambiar contraseña<small>Pon una nueva</small></div></a>
        {esAdmin && (
          <a className="mitem" onClick={() => ir('/admin')}><span className="ico"><ShieldCheck size={18} /></span><div>Administración<small>Gestión de la plataforma</small></div></a>
        )}

        <div className="mspacer" />
        <div className="dsep" />
        <a className="mitem" onClick={cambiarTema}>
          <span className="ico">{tema === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</span>
          <div>{tema === 'dark' ? 'Tema claro' : 'Tema oscuro'}<small>Cambiar apariencia</small></div>
        </a>
        <a className="mitem salir" onClick={salir}><span className="ico"><LogOut size={18} /></span><div>Cerrar sesión</div></a>
      </div>
    </>
  );

  return (
    <>
      <button className="icobtn burger" onClick={() => setOpen(true)} title="Menú" aria-label="Abrir menú">
        <Menu size={20} />
      </button>

      {/* el panel cuelga de <body>: así ninguna barra ni contenedor de la página puede taparlo */}
      {montado && createPortal(panel, document.body)}

      <style jsx global>{`
        .scrim{z-index:2147483000 !important}
        .drawer{z-index:2147483001 !important;top:0 !important;bottom:auto !important;
          height:100vh !important;height:100dvh !important;max-height:100dvh !important;
          overflow-y:auto !important;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
        .drawer .mspacer{min-height:12px}
        /* hueco final: lo que mide la barra inferior del móvil + la zona del gesto de iPhone */
        .drawer::after{content:'';display:block;flex:none;min-height:calc(96px + env(safe-area-inset-bottom))}
        @media (min-width:900px){ .drawer::after{min-height:calc(24px + env(safe-area-inset-bottom))} }
      `}</style>
    </>
  );
}
