import React, {useMemo, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Plane, CalendarDays, LayoutDashboard, ArrowLeft, ArrowRight, Search, ChevronDown, Clock3, MapPin, Activity, Filter, Download, X, Menu} from 'lucide-react';
import hiskyFlights from './data/flights.json';
import flyoneFlights from './data/flyone-flights.json';
import './style.css';

const MONTHS=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const DAYS=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
const fmtDate=(s,opts={day:'numeric',month:'long',year:'numeric'})=>new Intl.DateTimeFormat('tr-TR',opts).format(new Date(s+'T12:00:00'));
const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const routeKey=f=>`${f.dep} → ${f.arr}`;
const unique=a=>[...new Set(a)].sort();
function App(){
 const [airline,setAirline]=useState('HISKY');
 const flights=airline==='HISKY'?hiskyFlights:flyoneFlights;
 const [route,setRoute]=useState('ALL'),[departure,setDeparture]=useState('ALL'),[arrival,setArrival]=useState('ALL'),[month,setMonth]=useState(new Date(2026,11,1)),[selected,setSelected]=useState('2026-12-30'),[search,setSearch]=useState(''),[carrier,setCarrier]=useState('ALL'),[mobileMenu,setMobileMenu]=useState(false);
 const routes=useMemo(()=>unique(flights.map(routeKey)),[flights]);
 const airports=useMemo(()=>unique(flights.flatMap(f=>[f.dep,f.arr]).filter(Boolean)),[flights]);
 const filtered=useMemo(()=>flights.filter(f=>(route==='ALL'||routeKey(f)===route)&&(departure==='ALL'||f.dep===departure)&&(arrival==='ALL'||f.arr===arrival)&&(carrier==='ALL'||f.carrier===carrier)&&(!search||[f.flight,f.dep,f.arr,f.registration,f.aircraft].join(' ').toLowerCase().includes(search.toLowerCase()))),[flights,route,departure,arrival,carrier,search]);
 const byDay=useMemo(()=>{const m={};filtered.forEach(f=>(m[f.date]??=[]).push(f));Object.values(m).forEach(a=>a.sort((x,y)=>x.std.localeCompare(y.std)));return m;},[filtered]);
 const selectedFlights=byDay[selected]||[];
 const monthStart=new Date(month.getFullYear(),month.getMonth(),1);
 const offset=(monthStart.getDay()+6)%7;
 const daysInMonth=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
 const cells=Array.from({length:Math.ceil((offset+daysInMonth)/7)*7},(_,i)=>{const n=i-offset+1;return n<1||n>daysInMonth?null:new Date(month.getFullYear(),month.getMonth(),n)});
 const daily=Object.entries(byDay).filter(([d])=>d.startsWith(`${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,'0')}`));
 const maxDaily=Math.max(1,...daily.map(([,a])=>a.length));
 const total=filtered.length, dayCount=Object.keys(byDay).length, airportCount=unique(filtered.flatMap(f=>[f.dep,f.arr])).length;
 const busy=daily.reduce((best,item)=>!best||item[1].length>best[1].length?item:best,null);
 function switchAirline(next){setAirline(next);setRoute('ALL');setDeparture('ALL');setArrival('ALL');setCarrier('ALL');setSearch('');const first=next==='HISKY'?'2026-12-30':'2027-03-28';setSelected(first);const d=new Date(first+'T12:00:00');setMonth(new Date(d.getFullYear(),d.getMonth(),1));}
 function changeMonth(n){setMonth(new Date(month.getFullYear(),month.getMonth()+n,1));}
 function exportCsv(){const timeLabel=airline==='HISKY'?'UTC':'Local';const rows=[['Date','Carrier','Flight','Registration','Aircraft','Departure','Arrival',`STD (${timeLabel})`,`STA (${timeLabel})`,'Arrival day offset'],...filtered.map(f=>[f.date,f.carrier,f.flight,f.registration,f.aircraft,f.dep,f.arr,f.std,f.sta,f.arrivalDayOffset||0])];const csv='\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=(airline.toLowerCase()+'-flights-filtered.csv');a.click();URL.revokeObjectURL(a.href);}
 return <div className="app">
  <aside className={`sidebar ${mobileMenu?'open':''}`}><div className="brand"><div className="brand-icon"><Plane size={22}/></div><div><b>{airline==='HISKY'?'HiSky':'Flyone'}</b><span>FLIGHT OPERATIONS</span></div></div>
   <div className="nav-label">ÇALIŞMA ALANI</div><div className="nav-item active"><LayoutDashboard size={17}/> Uçuş dashboard'u</div><div className="nav-item"><CalendarDays size={17}/> Uçuş takvimi</div>
   <div className="side-note"><div className="live-dot"></div><div><b>Program yüklendi</b><span>{airline==='HISKY'?'30 Ara 2026 – 27 Mar 2027':'28 Mar 2027 – 30 Eki 2027'}</span></div></div>
   <div className="sidebar-bottom"><span>VERİ KAYNAĞI</span><b>{airline==='HISKY'?'ORAR.xls':'Flyone e-posta programı'}</b><small>{flights.length.toLocaleString('tr-TR')} uçuş kaydı · {airline==='HISKY'?'UTC':'Yerel saat'}</small></div>
  </aside>
  <main className="main">
   <header className="topbar"><button className="icon-btn mobile-toggle" onClick={()=>setMobileMenu(!mobileMenu)}><Menu size={20}/></button><div><div className="eyebrow">OPERASYON MERKEZİ / UÇUŞ PROGRAMI</div><h1>{airline==='HISKY'?'HiSky':'Flyone'} uçuş dashboard'u</h1></div><div className="top-right"><span className="status"><i/> VERİ HAZIR</span><button className="export" onClick={exportCsv}><Download size={16}/> CSV dışa aktar</button></div></header>
   <section className="intro"><div><h2>{airline==='HISKY'?'HiSky':'Flyone'} uçuş programına genel bakış</h2><p>Havayolunu seçin; takvim, uçuşlar ve filtreler seçilen havayoluna göre görüntülenir.</p><div style={{display:'flex',gap:8,marginTop:14}}><button className={airline==='HISKY'?'export':'clear'} onClick={()=>switchAirline('HISKY')}>HiSky · 2.085 kayıt</button><button className={airline==='FLYONE'?'export':'clear'} onClick={()=>switchAirline('FLYONE')}>Flyone · {flyoneFlights.length.toLocaleString('tr-TR')} kayıt</button></div></div><div className="utc"><Clock3 size={15}/> {airline==='HISKY'?'Saatler UTC':'Saatler yerel'}</div></section>
   <section className="kpis">
    <div className="kpi"><div className="kpi-head">TOPLAM UÇUŞ <Plane size={17}/></div><strong>{total.toLocaleString('tr-TR')}</strong><small>Seçili filtrelere göre</small></div>
    <div className="kpi"><div className="kpi-head">AKTİF UÇUŞ GÜNÜ <CalendarDays size={17}/></div><strong>{dayCount}</strong><small>Uçuş bulunan takvim günü</small></div>
    <div className="kpi"><div className="kpi-head">HAVALİMANI <MapPin size={17}/></div><strong>{airportCount}</strong><small>Farklı kalkış / varış noktası</small></div>
    <div className="kpi"><div className="kpi-head">EN YOĞUN GÜN <Activity size={17}/></div><strong>{busy?busy[1].length:0}</strong><small>{busy?fmtDate(busy[0],{day:'numeric',month:'short'}):'Veri yok'}</small></div>
   </section>
   <section className="filters"><div className="filter-title"><Filter size={16}/> FİLTRELER</div><label className="select-wrap"><span>UÇUŞ ROTASI</span><select value={route} onChange={e=>setRoute(e.target.value)}><option value="ALL">Tüm rotalar</option>{routes.map(r=><option key={r}>{r}</option>)}</select><ChevronDown size={15}/></label><label className="select-wrap"><span>KALKIŞ HAVALİMANI</span><select value={departure} onChange={e=>setDeparture(e.target.value)}><option value="ALL">Tüm kalkış noktaları</option>{airports.map(a=><option key={a}>{a}</option>)}</select><ChevronDown size={15}/></label><label className="select-wrap"><span>VARIŞ HAVALİMANI</span><select value={arrival} onChange={e=>setArrival(e.target.value)}><option value="ALL">Tüm varış noktaları</option>{airports.map(a=><option key={a}>{a}</option>)}</select><ChevronDown size={15}/></label><label className="select-wrap carrier"><span>TAŞIYICI</span><select value={carrier} onChange={e=>setCarrier(e.target.value)}><option value="ALL">Tüm taşıyıcılar</option>{unique(flights.map(f=>f.carrier)).map(c=><option key={c}>{c}</option>)}</select><ChevronDown size={15}/></label><label className="search-wrap"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Uçuş no, havalimanı veya tescil ara..."/>{search&&<button onClick={()=>setSearch('')}><X size={14}/></button>}</label><button className="clear" onClick={()=>{setRoute('ALL');setDeparture('ALL');setArrival('ALL');setCarrier('ALL');setSearch('');}}>Temizle</button></section>
   <section className="content-grid">
    <div className="panel calendar-panel"><div className="panel-head"><div><h3><CalendarDays size={18}/> Uçuş takvimi</h3><p>Gün seçerek uçuşları görüntüleyin</p></div><div className="month-control"><button onClick={()=>changeMonth(-1)}><ArrowLeft size={16}/></button><b>{MONTHS[month.getMonth()]} {month.getFullYear()}</b><button onClick={()=>changeMonth(1)}><ArrowRight size={16}/></button></div></div>
     <div className="calendar"><div className="weekdays">{DAYS.map(d=><div key={d}>{d}</div>)}</div><div className="calendar-grid">{cells.map((d,i)=>{if(!d)return <div className="day empty" key={'e'+i}/>;const key=dateKey(d),arr=byDay[key]||[],active=selected===key;return <button key={key} className={`day ${arr.length?'has-flights':''} ${active?'selected':''}`} onClick={()=>setSelected(key)}><span className="day-num">{d.getDate()}</span>{arr.length>0&&<><span className="flight-count">{arr.length} uçuş</span><div className="dots"><i/><i/><i/></div></>}</button>})}</div></div>
     <div className="calendar-legend"><span><i className="legend-dot"/> Uçuş bulunan gün</span><span><i className="legend-selected"/> Seçili gün</span><span className="legend-note">Takvim filtrelerle güncellenir</span></div>
    </div>
    <div className="panel detail-panel"><div className="panel-head"><div><h3><Plane size={18}/> Günlük uçuşlar</h3><p>{fmtDate(selected)} · {selectedFlights.length} uçuş</p></div><span className="date-pill">{selectedFlights.length} KAYIT</span></div>
     {selectedFlights.length?<div className="flight-list">{selectedFlights.map((f,i)=><div className="flight" key={`${f.date}-${f.flight}-${i}`}><div className="flight-time"><b>{f.std}</b><span>{airline==='HISKY'?'UTC':'LOCAL'}</span></div><div className="flight-route"><div><b>{f.dep}</b><span className="route-line"></span><b>{f.arr}</b></div><small>{f.carrier} {f.flight} · {f.aircraft}</small></div><div className="flight-meta"><b>{f.sta}{f.arrivalDayOffset?` +${f.arrivalDayOffset}`:''}</b><span>{f.registration||'—'}</span></div></div>)}</div>:<div className="empty-state"><CalendarDays size={28}/><b>Bu tarihte uçuş bulunamadı</b><span>Başka bir gün seçin veya filtreleri temizleyin.</span></div>}
    </div>
   </section>
   <section className="panel activity-panel"><div className="panel-head"><div><h3><Activity size={18}/> Aylık uçuş yoğunluğu</h3><p>{MONTHS[month.getMonth()]} ayı · günlük uçuş adedi</p></div><span className="subtle-tag">GÜNLÜK DAĞILIM</span></div><div className="bars">{Array.from({length:daysInMonth},(_,i)=>{const d=new Date(month.getFullYear(),month.getMonth(),i+1),n=(byDay[dateKey(d)]||[]).length;return <div className="bar-col" key={i} title={`${i+1} ${MONTHS[month.getMonth()]}: ${n} uçuş`}><div className="bar-track"><div className="bar" style={{height:`${n?Math.max(4,n/maxDaily*100):0}%`}}/></div><span>{i+1}</span></div>})}</div></section>
   <footer>{airline==='HISKY'?'HiSky':'Flyone'} Flight Operations Dashboard <span>{airline==='HISKY'?'Veri aralığı: 30.12.2026 – 27.03.2027 · Kaynak: ORAR.xls · Saat dilimi: UTC':'Veri aralığı: 28.03.2027 – 30.10.2027 · Kaynak: Flyone e-posta programı · Saat dilimi: Yerel'}</span></footer>
  </main>
 </div>
}
createRoot(document.getElementById('root')).render(<App/>);
