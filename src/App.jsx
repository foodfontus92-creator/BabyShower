import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles, Calendar, MapPin, Clock, Gift, Shirt, CheckCircle2,
  Send, Users, Plus, Trash2, Copy, Check, Download, Volume2, VolumeX,
  QrCode, Navigation, ExternalLink, Baby, ShieldCheck, Share2
} from 'lucide-react';

// --- AUDIO SINTETIZADO (WEB AUDIO API) ---
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.ctx = new AudioContext();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.init();
      this.playChime(523.25, 0.15);
    }
    return this.enabled;
  }

  playChime(freq = 659.25, duration = 0.25) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.25, this.ctx.currentTime + duration);

    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playUnlock() {
    if (!this.enabled) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.playChime(f, 0.35), i * 85);
    });
  }
}

const sound = new SoundEngine();

// --- FOCO DE LUZ GLOBAL DEL PUNTERO (ALTA INTENSIDAD) ---
function GlobalCursorSpotlight() {
  const [pos, setPos] = useState({ x: -1000, y: -1000 });

  useEffect(() => {
    const updatePos = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      setPos({ x: clientX, y: clientY });
    };
    window.addEventListener('pointermove', updatePos, { passive: true });
    window.addEventListener('touchmove', updatePos, { passive: true });
    return () => {
      window.removeEventListener('pointermove', updatePos);
      window.removeEventListener('touchmove', updatePos);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-30 transition-opacity duration-200"
      style={{
        background: `radial-gradient(650px circle at ${pos.x}px ${pos.y}px, rgba(56, 189, 248, 0.38), rgba(37, 99, 235, 0.20) 42%, transparent 78%)`,
        mixBlendMode: 'screen'
      }}
    />
  );
}

// --- FONDO GENERATIVO CONSTELACIÓN & ORBITAL (CANVAS 60FPS) ---
function GenerativeNightCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = { x: width / 2, y: height / 2, active: false };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handlePointerMove = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      mouse.x = clientX;
      mouse.y = clientY;
      mouse.active = true;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });

    const particleCount = Math.min(75, Math.floor((width * height) / 16000));
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      radius: Math.random() * 2 + 0.8,
      alpha: Math.random() * 0.6 + 0.25
    }));

    let tick = 0;

    const render = () => {
      tick += 0.01;
      ctx.clearRect(0, 0, width, height);

      // Halo azul intenso siguiendo el puntero en el canvas
      const cursorGrad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 420);
      cursorGrad.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
      cursorGrad.addColorStop(0.45, 'rgba(37, 99, 235, 0.16)');
      cursorGrad.addColorStop(1, 'rgba(5, 9, 20, 0)');
      ctx.fillStyle = cursorGrad;
      ctx.fillRect(0, 0, width, height);

      // Anillos orbitales sutiles
      ctx.save();
      ctx.translate(width * 0.5, height * 0.35);
      ctx.rotate(tick * 0.15);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.min(width * 0.42, 460), Math.min(height * 0.22, 220), 0.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Partículas y conexiones
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        const dxMouse = mouse.x - p.x;
        const dyMouse = mouse.y - p.y;
        const distMouse = Math.hypot(dxMouse, dyMouse);

        if (distMouse < 220) {
          p.x -= (dxMouse / distMouse) * 0.35;
          p.y -= (dyMouse / distMouse) * 0.35;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(125, 211, 252, ${p.alpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dist / 135) * 0.22})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}

// --- TARJETA BENTO CON BORDE SPOTLIGHT ---
function SpotlightCard({ children, className = '' }) {
  const cardRef = useRef(null);
  const [mouse, setMouse] = useState({ x: -300, y: -300 });

  const handleMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setMouse({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={() => setMouse({ x: -300, y: -300 })}
      className={`group relative overflow-hidden rounded-3xl border border-sky-500/20 bg-[#0B1224]/80 p-6 backdrop-blur-xl transition-all duration-300 hover:border-sky-400/50 ${className}`}
    >
      <div
        className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(450px circle at ${mouse.x}px ${mouse.y}px, rgba(56, 189, 248, 0.35), rgba(37, 99, 235, 0.14) 45%, transparent 80%)`
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

// --- GENERADOR DE IMAGEN PNG HD (1080x1920) ---
function downloadVipPassPNG(guestName, eventData) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');

  // Fondo azul noche profundo
  const bg = ctx.createLinearGradient(0, 0, 1080, 1920);
  bg.addColorStop(0, '#040814');
  bg.addColorStop(0.5, '#0A1633');
  bg.addColorStop(1, '#030712');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // Resplandores cian
  const glow1 = ctx.createRadialGradient(540, 420, 50, 540, 420, 620);
  glow1.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
  glow1.addColorStop(1, 'rgba(5, 9, 20, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, 1080, 1920);

  // Marco principal
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(70, 90, 940, 1740);

  // Encabezado técnico
  ctx.fillStyle = '#38BDF8';
  ctx.font = 'bold 30px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('EDITION // 01.2027 · VIP BOARDING PASS', 540, 200);

  // Título principal
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 92px sans-serif';
  ctx.fillText('BABY SHOWER', 540, 340);

  ctx.fillStyle = '#60A5FA';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText(`BIENVENIDO ${eventData.babyName.toUpperCase()}`, 540, 430);

  // Línea divisoria
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(150, 520);
  ctx.lineTo(930, 520);
  ctx.stroke();

  // Nombre del invitado
  ctx.fillStyle = '#94A3B8';
  ctx.font = '28px monospace';
  ctx.fillText('PASE EXCLUSIVO PARA:', 540, 630);

  ctx.fillStyle = '#38BDF8';
  ctx.font = 'bold 68px sans-serif';
  ctx.fillText(guestName.toUpperCase(), 540, 730);

  // Detalles del evento
  ctx.fillStyle = '#E2E8F0';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(`FECHA: ${eventData.dateText}`, 540, 940);
  ctx.fillText(`HORA: ${eventData.timeText}`, 540, 1020);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '34px sans-serif';
  ctx.fillText(eventData.venueName, 540, 1130);
  ctx.fillText(eventData.address, 540, 1190);

  // Código serial inferior
  ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.fillRect(180, 1460, 720, 180);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
  ctx.strokeRect(180, 1460, 720, 180);

  ctx.fillStyle = '#7DD3FC';
  ctx.font = 'bold 30px monospace';
  ctx.fillText(`SERIAL #BS2027-${Math.abs(guestName.length * 731)}`, 540, 1540);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '26px sans-serif';
  ctx.fillText('PRESENTA ESTE PASE AL INGRESAR', 540, 1595);

  const link = document.createElement('a');
  link.download = `Pase_VIP_${guestName.replace(/\s+/g, '_')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export default function App() {
  const isAdmin = new URLSearchParams(window.location.search).get('admin') === '2027';
  const [activeTab, setActiveTab] = useState('guest');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  // Leer nombre desde URL (?invitado=Nombre)
  const [guestName, setGuestName] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('invitado') || 'Invitado Especial';
    }
    return 'Invitado Especial';
  });

  // Datos del evento editables
  const [eventData, setEventData] = useState(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('bs_2027_event') : null;
    return saved
      ? JSON.parse(saved)
      : {
          babyName: 'ISAAC',
          parents: 'Cecilia & Fontus',
          dateISO: '2027-01-29T16:30:00',
dateText: 'Viernes 29 de Enero, 2027',
          timeText: '16:30 hrs',
          venueName: 'Sede Poblacion San Enrique',
          address: 'San Enrique ',
          mapsUrl: 'https://maps.google.com',
          hostWhatsapp: '56934522635',
          dressCode: 'Smart Casual · Tonos Azul / Blanco',
          giftNote: 'Tu presencia es nuestro mejor regalo. Si deseas traer un detalle, tendremos lluvia de sobres y lista de pañales.'
        };
  });

  // Lista de invitados en panel anfitrión
  const [guests, setGuests] = useState(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('bs_2027_guests') : null;
    return saved
      ? JSON.parse(saved)
      : [
          { id: 1, name: 'Tía Carolina y Familia', phone: '56987654321', status: 'Pendiente' },
          { id: 2, name: 'Sebastián Gómez', phone: '56911223344', status: 'Confirmado' }
        ];
  });

  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestPhone, setNewGuestPhone] = useState('');

  // Estado RSVP del invitado
  const [rsvpCount, setRsvpCount] = useState('1');
  const [rsvpMessage, setRsvpMessage] = useState('');

  // Inclinación 3D del Pase VIP
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  useEffect(() => {
    localStorage.setItem('bs_2027_event', JSON.stringify(eventData));
  }, [eventData]);

  useEffect(() => {
    localStorage.setItem('bs_2027_guests', JSON.stringify(guests));
  }, [guests]);

  // Cuenta regresiva
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  useEffect(() => {
    const updateTimer = () => {
      const target = new Date(eventData.dateISO).getTime();
      const now = Date.now();
      const diff = Math.max(0, target - now);
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / 1000 / 60) % 60),
        secs: Math.floor((diff / 1000) % 60)
      });
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [eventData.dateISO]);

  const handleCardTilt = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 16,
      ry: (x - 0.5) * 16,
      gx: x * 100,
      gy: y * 100
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleUnlock = () => {
    sound.playUnlock();
    setIsUnlocked(true);
  };

  const buildGuestLink = (name) => {
    const baseUrl = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : 'https://babyshower.app';
    return `${baseUrl}?invitado=${encodeURIComponent(name)}`;
  };

  const handleAddGuest = (e) => {
    e.preventDefault();
    if (!newGuestName.trim()) return;
    const item = {
      id: Date.now(),
      name: newGuestName.trim(),
      phone: newGuestPhone.replace(/\D/g, ''),
      status: 'Pendiente'
    };
    setGuests([item, ...guests]);
    setNewGuestName('');
    setNewGuestPhone('');
    sound.playChime(784, 0.2);
  };

  const sendWhatsAppInvite = (guest) => {
    const link = buildGuestLink(guest.name);
    const text = `¡Hola *${guest.name}*! 👶💙\n\nTienes un pase VIP exclusivo para celebrar la llegada de nuestro primer hijo *${eventData.babyName}* en *Enero 2027*.\n\nAbre tu invitación personalizada aquí:\n${link}`;
    const phoneParam = guest.phone ? guest.phone : '';
    window.open(`https://wa.me/${phoneParam}?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleConfirmRSVP = () => {
    sound.playUnlock();
    const msg = `¡Hola! Soy *${guestName}* 👋\nConfirmo mi asistencia al Baby Shower de *${eventData.babyName}* (${eventData.dateText}).\n\n• Asistentes: *${rsvpCount}*\n${rsvpMessage ? `• Mensaje: _${rsvpMessage}_` : ''}`;
    const cleanHost = eventData.hostWhatsapp.replace(/\D/g, '');
    window.open(`https://wa.me/${cleanHost}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const downloadICS = () => {
    const start = eventData.dateISO.replace(/[-:]/g, '').slice(0, 15);
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `SUMMARY:Baby Shower de ${eventData.babyName}`,
      `DTSTART:${start}`,
      `LOCATION:${eventData.venueName} - ${eventData.address}`,
      `DESCRIPTION:Invitación VIP para ${guestName}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BabyShower_${eventData.babyName}_2027.ics`;
    a.click();
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#050914] text-slate-100 selection:bg-sky-500 selection:text-white">
      <GenerativeNightCanvas />
      <GlobalCursorSpotlight />

      {/* BARRA SUPERIOR FLOTANTE */}
      <header className="sticky top-0 z-40 border-b border-sky-500/15 bg-[#050914]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-slate-950 shadow-lg shadow-sky-500/25">
              <Baby className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold tracking-widest text-sky-400 uppercase">
                BABY {eventData.babyName.toUpperCase()} · 2027
              </p>
              <p className="text-[10px] font-mono text-slate-400">NIGHT EDITION // VIP PASS</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
<div className="flex rounded-xl border border-sky-500/20 bg-slate-900/80 p-1">
              <button
                onClick={() => setActiveTab('guest')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'guest'
                    ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/30'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Vista Invitado
              </button>
              <button
                onClick={() => setActiveTab('host')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'host'
                    ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/30'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Panel Anfitrión
              </button>
            </div>
)}

            <button
              onClick={() => setSoundOn(sound.toggle())}
              title={soundOn ? 'Silenciar audio' : 'Activar audio ambiental'}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                soundOn
                  ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                  : 'border-slate-700/80 bg-slate-900/70 text-slate-400 hover:text-white'
              }`}
            >
              {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="relative z-20 mx-auto max-w-5xl px-4 py-8 md:py-12">
        {activeTab === 'guest' ? (
          <div className="space-y-10">
            {isAdmin && (
{/* SIMULADOR RÁPIDO EN CABECERA PARA PROBAR NOMBRES */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-500/20 bg-slate-900/60 px-4 py-2.5 text-xs backdrop-blur-md">
              <span className="text-slate-400">
                Simulando pase para: <strong className="text-sky-300">{guestName}</strong>
              </span>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Escribe un nombre para probar..."
                className="rounded-lg border border-sky-500/30 bg-slate-950/80 px-3 py-1 text-xs text-white focus:border-sky-400 focus:outline-none"
              />
            </div>
)}

            {/* PASE VIP DIGITAL 3D */}
            <section className="flex flex-col items-center">
              <div
                onMouseMove={handleCardTilt}
                onMouseLeave={resetTilt}
                style={{
                  transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transition: 'transform 140ms ease-out'
                }}
                className="relative w-full max-w-2xl overflow-hidden rounded-[2rem] border border-sky-400/40 bg-gradient-to-br from-[#0D1936] via-[#091126] to-[#050A18] p-7 shadow-[0_25px_80px_-15px_rgba(14,165,233,0.35)] md:p-10"
              >
                {/* Brillo holográfico dinámico */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-200"
                  style={{
                    background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(56, 189, 248, 0.32), transparent 55%)`
                  }}
                />

                <div className="relative z-10 flex flex-col justify-between gap-8">
                  <div className="flex items-start justify-between border-b border-sky-500/20 pb-5">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 font-mono text-[11px] font-semibold tracking-wider text-sky-300">
                        <Sparkles className="h-3.5 w-3.5" /> EDITION // 01.2027
                      </span>
                      <h1 className="mt-3 text-3xl font-black tracking-tight text-white md:text-5xl">
                        BABY SHOWER
                      </h1>
                      <p className="mt-1 text-sm font-medium tracking-widest text-sky-400 uppercase">
                        LLEGADA DE NUESTRO PRIMER HIJO · {eventData.babyName}
                      </p>
                    </div>
                    <div className="flex h-14 w-14 flex-col items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-950/60 text-sky-300">
                      <QrCode className="h-8 w-8" />
                    </div>
                  </div>

                  {/* BLOQUE NOMBRE PERSONALIZADO */}
                  <div className="rounded-2xl border border-sky-400/25 bg-slate-950/60 p-5 backdrop-blur-md">
                    <p className="font-mono text-[11px] tracking-widest text-slate-400 uppercase">
                      INVITACIÓN EXCLUSIVA PARA
                    </p>
                    <h2 className="mt-1 bg-gradient-to-r from-white via-sky-200 to-sky-400 bg-clip-text text-2xl font-extrabold text-transparent md:text-4xl">
                      {guestName}
                    </h2>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3 font-mono text-xs text-slate-400">
                      <span>FECHA: ENERO 2027</span>
                      <span className="text-sky-400">ACCESS: VIP CONFIRMED</span>
                    </div>
                  </div>

                  {/* BOTONES DE ACCIÓN DEL PASE */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {!isUnlocked ? (
                      <button
                        onClick={handleUnlock}
                        className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 to-blue-600 px-6 py-4 text-sm font-extrabold tracking-wide text-slate-950 shadow-lg shadow-sky-500/30 transition hover:scale-[1.02] hover:brightness-110"
                      >
                        <ShieldCheck className="h-5 w-5" />
                        DESBLOQUEAR DETALLES DEL EVENTO
                      </button>
                    ) : (
                      <div className="flex flex-1 items-center gap-2 text-xs font-semibold text-sky-300">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        Pase desbloqueado · Revisa los detalles abajo
                      </div>
                    )}

                    <button
                      onClick={() => downloadVipPassPNG(guestName, eventData)}
                      className="flex items-center gap-2 rounded-2xl border border-sky-400/40 bg-sky-500/10 px-4 py-4 text-xs font-bold text-sky-200 transition hover:bg-sky-500/20"
                    >
                      <Download className="h-4 w-4" />
                      Guardar Pase HD
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* BENTO GRID CON DETALLES DEL EVENTO */}
            {isUnlocked && (
              <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {/* CUENTA REGRESIVA */}
                <SpotlightCard className="md:col-span-3">
                  <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
                    <div>
                      <span className="font-mono text-xs tracking-widest text-sky-400 uppercase">
                        COUNTDOWN // ENERO 2027
                      </span>
                      <h3 className="mt-1 text-xl font-bold text-white">
                        Falta muy poco para conocer a {eventData.babyName}
                      </h3>
                    </div>
                    <div className="grid grid-cols-4 gap-3 text-center">
                      {[
                        { label: 'DÍAS', value: timeLeft.days },
                        { label: 'HRS', value: timeLeft.hours },
                        { label: 'MIN', value: timeLeft.mins },
                        { label: 'SEG', value: timeLeft.secs }
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="min-w-[68px] rounded-2xl border border-sky-500/25 bg-slate-950/80 px-3 py-3"
                        >
                          <div className="font-mono text-2xl font-black text-sky-300">
                            {String(item.value).padStart(2, '0')}
                          </div>
                          <div className="text-[10px] font-bold tracking-wider text-slate-400">
                            {item.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </SpotlightCard>

                {/* FECHA Y HORA */}
                <SpotlightCard>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-400">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <h4 className="mt-4 text-lg font-bold text-white">Fecha & Horario</h4>
                  <p className="mt-1 text-sm text-slate-300">{eventData.dateText}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-sky-400">
                    <Clock className="h-4 w-4" /> {eventData.timeText}
                  </p>
                  <button
                    onClick={downloadICS}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-3.5 py-2 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/20"
                  >
                    <Download className="h-3.5 w-3.5" /> Agendar en Calendario
                  </button>
                </SpotlightCard>

                {/* UBICACIÓN */}
                <SpotlightCard>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-400">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <h4 className="mt-4 text-lg font-bold text-white">{eventData.venueName}</h4>
                  <p className="mt-1 text-sm text-slate-300">{eventData.address}</p>
                  <a
                    href={eventData.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-sky-400"
                  >
                    <Navigation className="h-3.5 w-3.5" /> Abrir en Google Maps
                  </a>
                </SpotlightCard>

                {/* DRESS CODE & REGALO */}
                <SpotlightCard>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-400">
                    <Gift className="h-5 w-5" />
                  </div>
                  <h4 className="mt-4 text-lg font-bold text-white">Dress Code & Detalles</h4>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                    <Shirt className="h-3.5 w-3.5" /> {eventData.dressCode}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {eventData.giftNote}
                  </p>
                </SpotlightCard>

                {/* CONFIRMACIÓN RSVP */}
                <SpotlightCard className="md:col-span-3">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-center">
                    <div>
                      <span className="font-mono text-xs text-sky-400 uppercase">RSVP // CONFIRMACIÓN</span>
                      <h3 className="mt-1 text-2xl font-bold text-white">
                        ¿Nos acompañas, {guestName}?
                      </h3>
                      <p className="mt-2 text-sm text-slate-300">
                        Confirma tu asistencia con un clic para enviarnos tu respuesta directa por WhatsApp.
                      </p>
                    </div>

                    <div className="space-y-3 rounded-2xl border border-sky-500/20 bg-slate-950/70 p-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-400">
                            N° Asistentes
                          </label>
                          <select
                            value={rsvpCount}
                            onChange={(e) => setRsvpCount(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                          >
                            <option value="1">1 persona</option>
                            <option value="2">2 personas</option>
                            <option value="3">3 personas</option>
                            <option value="4">4 personas</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-400">
                            Mensaje para el bebé
                          </label>
                          <input
                            type="text"
                            value={rsvpMessage}
                            onChange={(e) => setRsvpMessage(e.target.value)}
                            placeholder="Opcional..."
                            className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                          />
                        </div>
                      </div>

                      <button
                        onClick={handleConfirmRSVP}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
                      >
                        <Send className="h-4 w-4" />
                        Confirmar Asistencia por WhatsApp
                      </button>
                    </div>
                  </div>
                </SpotlightCard>
              </section>
            )}
          </div>
        ) : (
          /* PANEL DE ANFITRIONES (GESTIÓN Y ENVÍO POR WHATSAPP) */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* CONFIGURACIÓN DEL EVENTO */}
            <SpotlightCard className="lg:col-span-5">
              <h2 className="text-lg font-bold text-white">Configuración del Evento</h2>
              <p className="mt-1 text-xs text-slate-400">
                Personaliza los datos que verán tus invitados en su pase.
              </p>

              <div className="mt-5 space-y-3.5 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">Nombre del Bebé</label>
                  <input
                    type="text"
                    value={eventData.babyName}
                    onChange={(e) => setEventData({ ...eventData, babyName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300">Texto Fecha</label>
                    <input
                      type="text"
                      value={eventData.dateText}
                      onChange={(e) => setEventData({ ...eventData, dateText: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-white focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300">Hora</label>
                    <input
                      type="text"
                      value={eventData.timeText}
                      onChange={(e) => setEventData({ ...eventData, timeText: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-white focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300">Salón / Lugar</label>
                  <input
                    type="text"
                    value={eventData.venueName}
                    onChange={(e) => setEventData({ ...eventData, venueName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300">Dirección</label>
                  <input
                    type="text"
                    value={eventData.address}
                    onChange={(e) => setEventData({ ...eventData, address: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Tu WhatsApp para recibir RSVP (con código país)
                  </label>
                  <input
                    type="text"
                    value={eventData.hostWhatsapp}
                    onChange={(e) => setEventData({ ...eventData, hostWhatsapp: e.target.value })}
                    placeholder="56912345678"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>
              </div>
            </SpotlightCard>

            {/* LISTA DE INVITADOS Y ENVÍO AUTOMÁTICO */}
            <SpotlightCard className="lg:col-span-7">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                    <Users className="h-5 w-5 text-sky-400" /> Lista de Invitados ({guests.length})
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Agrega a cada invitado y envíale su enlace personalizado por WhatsApp.
                  </p>
                </div>
              </div>

              {/* FORMULARIO AGREGAR INVITADO */}
              <form onSubmit={handleAddGuest} className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                <input
                  type="text"
                  required
                  value={newGuestName}
                  onChange={(e) => setNewGuestName(e.target.value)}
                  placeholder="Nombre (Ej: Carlos Muñoz)"
                  className="rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none sm:col-span-6"
                />
                <input
                  type="tel"
                  value={newGuestPhone}
                  onChange={(e) => setNewGuestPhone(e.target.value)}
                  placeholder="WhatsApp (Ej: 56987654321)"
                  className="rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none sm:col-span-4"
                />
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-sky-400 sm:col-span-2"
                >
                  <Plus className="h-4 w-4" /> Crear
                </button>
              </form>

              {/* LISTADO */}
              <div className="mt-6 space-y-3">
                {guests.map((g) => (
                  <div
                    key={g.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-sky-500/20 bg-slate-950/70 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-bold text-white">{g.name}</p>
                      <p className="font-mono text-xs text-slate-400">
                        {g.phone ? `+${g.phone}` : 'Sin teléfono (abre selector WhatsApp)'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => {
                          setGuestName(g.name);
                          setIsUnlocked(false);
                          setActiveTab('guest');
                        }}
                        title="Previsualizar tarjeta"
                        className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-sky-400 hover:text-white"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>

                      <button
                        onClick={() => downloadVipPassPNG(g.name, eventData)}
                        title="Descargar imagen PNG HD"
                        className="rounded-xl border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-500/20"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>

                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(buildGuestLink(g.name));
                          setCopiedId(g.id);
                          setTimeout(() => setCopiedId(null), 1800);
                        }}
                        title="Copiar enlace único"
                        className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white"
                      >
                        {copiedId === g.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <button
                        onClick={() => sendWhatsAppInvite(g)}
                        className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        Enviar WhatsApp
                      </button>

                      <button
                        onClick={() => setGuests(guests.filter((item) => item.id !== g.id))}
                        className="rounded-xl p-2 text-slate-500 hover:bg-red-500/10 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          </div>
        )}
      </main>
    </div>
  );
}


