import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { playSound, sounds, stopSound } from './audio';
import type { Sound } from './audio';
import { chooseOffer, fidgets, readCollection, saveCollection } from './trading';
import type { Fidget } from './trading';

type Page = 'home' | 'timer' | 'music' | 'browser' | 'drawing' | 'trading';
type Child = 'emma' | 'sophie' | 'adam';
type Video = { id: string; title: string };
const names: Record<Child, string> = { emma: 'Emma', sophie: 'Sophie', adam: 'Adam' };
const sections: { id: Page; icon: string; title: string; detail: string }[] = [
  { id: 'timer', icon: '⏳', title: 'Calm Timers', detail: 'A little break with peaceful sounds' },
  { id: 'music', icon: '🎶', title: 'Music Corner', detail: 'Listen to sounds and approved videos' },
  { id: 'browser', icon: '🌐', title: 'Safe Browser', detail: 'Only grown-up approved websites' },
  { id: 'drawing', icon: '🎨', title: 'Drawing Pad', detail: 'Make something colorful' },
  { id: 'trading', icon: '🫧', title: 'Fidget Trading', detail: 'Swap pretend fidget treasures' }
];
function initialChild(): Child {
  try {
    const value = localStorage.getItem('kids-play-child');
    if (value === 'emma' || value === 'sophie' || value === 'adam') return value;
  } catch { /* inaccessible storage */ }
  return 'emma';
}
function timeLabel(value: number): string {
  const seconds = Math.max(0, Math.ceil(value));
  return String(Math.floor(seconds / 60)).padStart(2,'0') + ':' + String(seconds % 60).padStart(2,'0');
}

export function App() {
  const [page, setPage] = useState<Page>('home');
  const [child, setChild] = useState<Child>(initialChild);
  const [minutes, setMinutes] = useState(10);
  const [seconds, setSeconds] = useState(600);
  const [running, setRunning] = useState(false);
  const endAt = useRef<number | null>(null);
  const [sound, setSound] = useState<Sound>('rain');
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      if (endAt.current === null) return;
      const left = Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000));
      setSeconds(left);
      if (left === 0) {
        endAt.current = null;
        setRunning(false);
        setPlaying(false);
        stopSound();
      }
    };
    const interval = setInterval(tick, 200);
    tick();
    return () => clearInterval(interval);
  }, [running]);
  useEffect(() => () => stopSound(), []);
  const setProfile = (next: Child) => {
    setChild(next);
    try { localStorage.setItem('kids-play-child', next); } catch { /* okay */ }
  };
  const start = () => {
    endAt.current = Date.now() + seconds * 1000;
    setRunning(true);
    setPlaying(true);
    void playSound(sound);
  };
  const pause = () => {
    endAt.current = null;
    setRunning(false);
    setPlaying(false);
    stopSound();
  };
  const reset = (value = minutes) => {
    pause();
    setMinutes(value);
    setSeconds(value * 60);
  };
  const selectSound = (next: Sound) => {
    setSound(next);
    if (playing) void playSound(next);
  };
  const toggleMusic = () => {
    if (playing) {
      stopSound(); setPlaying(false);
    } else {
      void playSound(sound); setPlaying(true);
    }
  };
  const selectPage = (next: Page) => setPage(next);
  const current = sections.find(x => x.id === page);
  return <div className="app-shell">
    <aside className="sidebar">
      <button className="brand" onClick={() => selectPage('home')}><img src="./appy-place.webp" className="brand-logo" alt=""/> Appy Place</button>
      <p className="sidebar-label">LET'S PLAY</p>
      <nav aria-label="Activities">
        <button className={page === 'home' ? 'nav-item selected' : 'nav-item'} onClick={() => selectPage('home')}><span>🏠</span> My Studio</button>
        {sections.map(s => <button key={s.id} className={page === s.id ? 'nav-item selected' : 'nav-item'} onClick={() => selectPage(s.id)}><span>{s.icon}</span>{s.title}</button>)}
      </nav>
      <div className="sidebar-footer"><span className="status-dot"/> Made for imagination, not shopping</div>
    </aside>
    <main className="main-panel">
      <header className="topbar">
        <button className="back-home" onClick={() => selectPage('home')} aria-label="Go home">✦</button>
        <span className="crumb">APPY PLACE <span className="crumb-separator">/</span> {current?.title || 'My Studio'}</span>
        <div className="topbar-right">
          {running && <button className="tiny-timer" onClick={() => selectPage('timer')}>⏳ {timeLabel(seconds)}</button>}
          <label className="profile-picker"><span>Playing as</span><select value={child} onChange={e => setProfile(e.target.value as Child)} aria-label="Select child">{(Object.keys(names) as Child[]).map(id => <option key={id} value={id}>{names[id]}</option>)}</select></label>
        </div>
      </header>
      {page === 'home' && <div className="home-content">
        <div className="welcome"><div className="eyebrow">YOUR HAPPY LITTLE CORNER</div><h1>Hi, {names[child]}! <span>👋</span></h1><p>What sounds fun today? Pick a cozy activity and make it your own.</p><img className="welcome-logo" src="./appy-place.webp" alt="Appy Place illustrated logo"/></div>
        <div className="section-title"><h2>Choose an activity</h2><span>5 things to explore</span></div>
        <div className="activity-grid">{sections.map(s => <button className={'activity-card card-' + s.id} key={s.id} onClick={() => selectPage(s.id)}><span className="activity-icon">{s.icon}</span><strong>{s.title}</strong><small>{s.detail}</small><span className="activity-go">Let's go →</span></button>)}</div>
      </div>}
      {page === 'timer' && <div className="activity-page timer-page">
        <div className="page-heading"><span className="page-icon">⏳</span><div><div className="eyebrow">TAKE YOUR TIME</div><h1>Calm Timers</h1><p>Set a timer and find your peaceful place.</p></div></div>
        <div className="two-column"><section className="panel timer-panel"><div className="timer-orbit"><span className="timer-clock" role="timer" aria-live="off">{timeLabel(seconds)}</span><span className="timer-caption">{running ? 'Time for a little calm' : 'Your peaceful timer'}</span></div>
          <div className="timer-controls"><button className="primary-btn" onClick={running ? pause : start} disabled={!running && seconds === 0}>{running ? '⏸ Pause' : '▶ Start Timer'}</button><button className="secondary-btn" onClick={() => reset()}>↺ Reset</button></div></section>
        <section className="panel"><h2>How many minutes?</h2><div className="minute-grid">{[1,5,10,15,20,30,45,60].map(m => <button key={m} className={minutes === m ? 'choice selected' : 'choice'} onClick={() => reset(m)}>{m}<small>min</small></button>)}</div><h2 className="subheading">Choose a calming sound</h2><SoundChoices selected={sound} onSelect={selectSound}/></section></div>
      </div>}
      {page === 'music' && <MusicPage sound={sound} selectSound={selectSound} playing={playing} toggleMusic={toggleMusic}/>}
      {page === 'browser' && <BrowserPage/>}
      {page === 'drawing' && <DrawingPage key={child} child={child}/>}
      {page === 'trading' && <TradingPage key={child} child={child}/>}
    </main>
  </div>;
}
function SoundChoices({ selected, onSelect }: { selected: Sound; onSelect: (id: Sound) => void }) {
  return <div className="sound-grid">{sounds.map(x => <button className={selected === x.id ? 'sound-card selected' : 'sound-card'} key={x.id} onClick={() => onSelect(x.id)}><span>{x.icon}</span><strong>{x.name}</strong><small>{x.description}</small></button>)}</div>;
}
function MusicPage({ sound, selectSound, playing, toggleMusic }: { sound: Sound; selectSound: (s: Sound) => void; playing: boolean; toggleMusic: () => void }) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [selected, setSelected] = useState<Video | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    void fetch('./api/music', { signal: controller.signal })
      .then(res => { if (!res.ok) throw new Error('Unavailable'); return res.json(); })
      .then((data: { videos?: Video[] }) => setVideos(Array.isArray(data.videos) ? data.videos : []))
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return <div className="activity-page"><div className="page-heading"><span className="page-icon">🎶</span><div><div className="eyebrow">SOUNDS GOOD</div><h1>Music Corner</h1><p>Pick a peaceful sound or a grown-up-approved music video.</p></div></div>
    <section className="panel"><h2>Calming sounds</h2><p>Original sounds that work without YouTube. Press play to listen.</p><SoundChoices selected={sound} onSelect={selectSound}/><div className="music-actions"><button className="primary-btn" onClick={toggleMusic}>{playing ? '⏹ Stop sound' : '▶ Play ' + sounds.find(s => s.id === sound)?.name}</button></div></section>
    <section className="panel spaced"><h2>Approved YouTube videos</h2><p>Only videos chosen by a parent appear here. The official video player stays visible while playing.</p>
    {videos.length ? <><div className="video-grid">{videos.map(v => <button className={selected?.id === v.id ? 'choice selected' : 'choice'} key={v.id} onClick={() => { setSelected(v); if (playing) toggleMusic(); }}>{v.title}</button>)}</div>
      {selected && <div className="video-frame"><iframe title={selected.title} src={'https://www.youtube-nocookie.com/embed/' + selected.id + '?playsinline=1&rel=0'} allow="encrypted-media; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/></div>}</> :
      <div className="empty-state">🎵 No videos have been added yet. Ask a grown-up to choose some favorites. The calming sounds above are ready now.</div>}</section>
  </div>;
}
function BrowserPage() {
  const native = navigator.userAgent.includes('KidsPlayAndroid/');
  const [attempted, setAttempted] = useState(false);
  return <div className="activity-page"><div className="page-heading"><span className="page-icon">🌐</span><div><div className="eyebrow">YOUR SAFE LITTLE INTERNET</div><h1>Safe Browser</h1><p>Explore only the websites your grown-up approves.</p></div></div><div className="panel browser-panel"><div className="browser-illustration">🌎</div><h2>Ready to explore?</h2><p>On the Android tablet, this opens the browser built into Parental Control. It follows the approved website list and your screen-time rules.</p>
  <button className="primary-btn" onClick={() => { setAttempted(true); if (native) window.location.assign('kidsplay://approved-browser'); }} disabled={!native}>🌐 Open Approved Browser</button>
  {!native && <p className="browser-note">The secure browser is available in the Android app. A regular website cannot enforce the same restrictions.</p>}
  {attempted && native && <p className="browser-note">If it did not open, make sure the updated Parental Control app is installed and the tablet is paired.</p>}
  <small>No unrestricted Chrome or in-page iframe is opened.</small></div></div>;
}
function DrawingPage({ child }: { child: Child }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const previous = useRef<{x:number;y:number} | null>(null);
  const [color, setColor] = useState('#8655df');
  const [width, setWidth] = useState(9);
  const [eraser, setEraser] = useState(false);
  const [message, setMessage] = useState('Your picture saves automatically on this device.');
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,1000,600);
    let saved: string | null = null;
    try { saved = localStorage.getItem('kids-play-drawing-' + child); } catch { /* okay */ }
    if (saved && saved.startsWith('data:image/webp;base64,')) {
      const image = new Image();
      image.onload = () => ctx.drawImage(image, 0, 0, 1000, 600);
      image.src = saved;
    }
  }, [child]);
  const position = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - rect.left) * 1000 / rect.width, y: (e.clientY - rect.top) * 600 / rect.height };
  };
  const persist = () => {
    try { if (canvas.current) localStorage.setItem('kids-play-drawing-' + child, canvas.current.toDataURL('image/webp', .72)); }
    catch { setMessage('Device storage is full. Save a copy of your picture.'); }
  };
  const pointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true; previous.current = position(e);
  };
  const pointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !previous.current) return;
    e.preventDefault();
    const next = position(e), ctx = e.currentTarget.getContext('2d');
    if (ctx) {
      ctx.lineCap = 'round';ctx.lineJoin='round';ctx.lineWidth=width;
      ctx.strokeStyle = eraser ? '#ffffff' : color;
      ctx.beginPath();ctx.moveTo(previous.current.x, previous.current.y);ctx.lineTo(next.x,next.y);ctx.stroke();
    }
    previous.current = next;
  };
  const pointerUp = () => { if (drawing.current) { drawing.current = false; previous.current = null; persist(); } };
  const clear = () => { const ctx=canvas.current?.getContext('2d'); if (ctx) { ctx.fillStyle='#ffffff';ctx.fillRect(0,0,1000,600);persist(); } };
  const save = async () => {
    if (!canvas.current) return;
    const blob = await new Promise<Blob | null>(resolve => canvas.current!.toBlob(resolve, 'image/png'));
    if (!blob) { setMessage('Could not save this picture.'); return; }
    const filename = 'appy-place-' + child + '.png';
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] }) && navigator.share) {
      try { await navigator.share({ files: [file], title: 'My Appy Place picture' }); return; } catch { /* fallback */ }
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href=url;link.download=filename;link.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    setMessage('Picture exported. On Android, sharing may depend on WebView support.');
  };
  return <div className="activity-page"><div className="page-heading"><span className="page-icon">🎨</span><div><div className="eyebrow">IMAGINATION STATION</div><h1>Drawing Pad</h1><p>Draw with your finger, stylus, or mouse.</p></div></div>
    <div className="panel drawing-panel"><div className="drawing-toolbar">
      <div className="paint-colors">{['#8655df','#ec639b','#e84e56','#ffb839','#3cb97c','#39aee1','#192f4b','#ffffff'].map(c => <button key={c} title={'Use '+c} aria-label={'Use color '+c} className={color===c&&!eraser?'paint-color active':'paint-color'} style={{background:c}} onClick={() => {setColor(c);setEraser(false);}}/>)}</div>
      <label className="brush-control">Brush <input type="range" min="3" max="45" step="2" value={width} onChange={e=>setWidth(Number(e.target.value))}/></label>
      <button className={eraser?'small-btn active':'small-btn'} onClick={()=>setEraser(!eraser)}>◻ Eraser</button>
      <button className="small-btn" onClick={clear}>Clear</button>
      <button className="small-btn dark" onClick={()=>void save()}>Save picture</button>
    </div><canvas ref={canvas} width={1000} height={600} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} className="drawing-canvas" aria-label="Drawing canvas"/><p className="drawing-help">{message}</p></div>
  </div>;
}
function FidgetTile({ fidget, active, onClick }: { fidget: Fidget; active?: boolean; onClick?: () => void }) {
  return <button disabled={!onClick} className={active ? 'fidget-tile active' : 'fidget-tile'} onClick={onClick} style={{background:fidget.color}}><span className="fidget-icon">{fidget.icon}</span><strong>{fidget.name}</strong><small>{fidget.rarity === 'ultra' ? '✨ Ultra rare' : fidget.rarity === 'rare' ? '★ Rare' : 'Common'}</small></button>;
}
function TradingPage({ child }: { child: Child }) {
  const [owned, setOwned] = useState<string[]>(() => readCollection(child));
  const [offered, setOffered] = useState<string | null>(null);
  const [received, setReceived] = useState<Fidget | null>(null);
  const [message, setMessage] = useState('Choose one of your fidgets to offer to Sunny the Sloth.');
  const choose = (id: string) => {
    setOffered(id);
    setReceived(chooseOffer(owned,id));
    setMessage('Sunny has a surprise offer! You choose whether to trade.');
  };
  const trade = () => {
    if (!offered || !received) return;
    const next = [...owned.filter(id => id !== offered), received.id];
    setOwned(next);saveCollection(child,next);
    setMessage('Trade complete! ' + received.name + ' is now in your collection.');
    setOffered(null);setReceived(null);
  };
  const gift = () => {
    const f = chooseOffer(owned,'');
    if (!f) {setMessage('Wow! You have every fidget in the collection!'); return;}
    const next=[...owned,f.id];setOwned(next);saveCollection(child,next);
    setMessage('Surprise present! You found ' + f.name + '!');
    setOffered(null);setReceived(null);
  };
  return <div className="activity-page"><div className="page-heading"><span className="page-icon">🫧</span><div><div className="eyebrow">JUST PRETEND — JUST FOR FUN</div><h1>Fidget Trading</h1><p>Collect colorful fidgets and make pretend trades with Sunny the Sloth.</p></div></div>
    <div className="trading-layout"><section className="panel"><div className="collection-title"><h2>My Collection</h2><span>{owned.length} / {fidgets.length} collected</span></div>
      <div className="fidget-grid">{owned.map(id => { const f=fidgets.find(x=>x.id===id)!;return <FidgetTile key={id} fidget={f} active={offered===id} onClick={()=>choose(id)}/>; })}</div>
      <button className="secondary-btn gift-button" onClick={gift}>🎁 Open a surprise fidget</button></section>
    <section className="panel trader-panel"><div className="sloth">🦥</div><h2>Trade with Sunny!</h2><p>{message}</p>
      {offered && received ? <><div className="trade-offer"><div><small>YOU OFFER</small><FidgetTile fidget={fidgets.find(x=>x.id===offered)!}/></div><span className="swap-arrow">⇄</span><div><small>SUNNY OFFERS</small><FidgetTile fidget={received}/></div></div>
      <div className="trade-actions"><button className="primary-btn" onClick={trade}>Trade!</button><button className="secondary-btn" onClick={()=>{setOffered(null);setReceived(null);setMessage('No worries! Choose a different fidget.');}}>No thanks</button></div></> : <div className="empty-state">🫧 Tap a fidget from your collection to start a trade.</div>}
      <div className="fair-play">No money, accounts, chat, or real-world trades. Your collection stays on this device.</div>
    </section></div>
  </div>;
}
