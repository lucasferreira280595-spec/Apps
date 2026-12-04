import {useState,useEffect} from 'react';
import {Droplets,Plus,Minus,Pencil,ChevronLeft,ChevronRight,Dumbbell,Scale,Footprints,Moon,HeartPulse,Activity,Package,Pill,Gem,Syringe,PillBottle,ListChecks,Boxes,Wallet,Watch,ArrowUp,ArrowDown,ChefHat,UsersRound} from 'lucide-react';
import {Card,Progress,Ring} from './ui';
import type {Profile} from '../config/profile';
import './dashboard.css';

const options=[
 ['treino','Treino de hoje',Dumbbell,'#/treinos',false],
 ['passos','Passos',Footprints,'#/dispositivos',true],
 ['sono','Sono',Moon,'#/dispositivos',true],
 ['coracao','Frequência cardíaca',HeartPulse,'#/dispositivos',true],
 ['corpo','Composição corporal',Activity,'#/evolucao/2',false],
 ['suplementos','Suplementos',Package,'#/saude/0',false],
 ['vitaminas','Vitaminas',Pill,'#/saude/1',false],
 ['minerais','Minerais',Gem,'#/saude/2',false],
 ['hormonios','Hormônios',Syringe,'#/saude/3',false],
 ['medicamentos','Medicamentos',PillBottle,'#/saude/4',false],
 ['habitos','Hábitos',ListChecks,'#/evolucao/5',false],
 ['estoque','Estoque',Boxes,'#/estoque',false],
 ['financas','Finanças',Wallet,'#/financas',false],
 ['receitas','Receitas',ChefHat,'#/receitas',false],
 ['comunidade','Comunidade',UsersRound,'#/comunidade',false]
] as const;
const increments=[25,50,100,250,500];
type Daily={water:number;weight?:number;nutrition?:{kcal:number;protein:number;carbs:number;fat:number}};
type Data={amount:number;cards:string[];days:Record<string,Daily>};
const blank:Data={amount:250,cards:[],days:{}};
export function dashboardKey(profile:Profile|null){return 'lc-dashboard-v1:'+ (profile?profile.email.trim().toLowerCase():'guest')}
function read(key:string):Data{try{const d=JSON.parse(localStorage.getItem(key)||'null');if(!d)return blank;return {amount:increments.includes(d.amount)?d.amount:250,cards:Array.isArray(d.cards)?[...new Set<string>(d.cards.filter((id:unknown)=>options.some(o=>o[0]===id)))]:[],days:d.days&&typeof d.days==='object'?d.days:{}}}catch{return blank}}
function dateKey(d:Date){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function shift(d:Date,n:number){const x=new Date(d);x.setDate(x.getDate()+n);return x}
const fmt=(v:number)=>v.toLocaleString('pt-BR',{maximumFractionDigits:1});
export function Dashboard({profile}:{profile:Profile|null}){return <DashboardBody key={dashboardKey(profile)} profile={profile}/>}
function DashboardBody({profile}:{profile:Profile|null}){
 const key=dashboardKey(profile);
 const [data,setData]=useState(()=>read(key));
 const [selected,setSelected]=useState(()=>new Date());
 const [open,setOpen]=useState(false);
 const [edit,setEdit]=useState(false);
 const [error,setError]=useState(false);
 const [weightRange,setWeightRange]=useState<30|90|0>(30);
 const [focusedWeight,setFocusedWeight]=useState<string|null>(null);
 const today=dateKey(new Date()),day=dateKey(selected),future=day>today;
 const monday=shift(selected,-(selected.getDay()+6)%7);
 const daily=data.days[day]||{water:0};
 const water=Number.isFinite(daily.water)?Math.max(0,daily.water):0;
 const goal=profile?.water||0,energy=profile?.energy||0,nutrition=daily.nutrition;
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(data));setError(false)}catch{setError(true)}},[data,key]);
 function updateDay(fn:(d:Daily)=>Daily){if(future)return;setData(old=>({...old,days:{...old.days,[day]:fn(old.days[day]||{water:0})}}))}
 function toggle(id:string){setData(old=>({...old,cards:old.cards.includes(id)?old.cards.filter(x=>x!==id):[...old.cards,id]}))}
 function move(id:string,delta:number){setData(old=>{const cards=[...old.cards],i=cards.indexOf(id),j=i+delta;if(i<0||j<0||j>=cards.length)return old;[cards[i],cards[j]]=[cards[j],cards[i]];return {...old,cards}})}
 // Native Health Connect is not available yet. Never display fabricated device metrics.
 const visible=data.cards.filter(id=>options.some(o=>o[0]===id&&!o[4]));
 const history=new Map<string,number>();
 const initialDate=profile&&Number.isFinite(Date.parse(profile.acceptedAt))?dateKey(new Date(profile.acceptedAt)):null;
 if(profile&&initialDate&&initialDate<=day)history.set(initialDate,profile.weight);
 for(const [k,v] of Object.entries(data.days)){if(k<=day&&typeof v.weight==='number'&&Number.isFinite(v.weight)&&v.weight>=25&&v.weight<=400)history.set(k,v.weight)}
 const weights=[...history.entries()].sort(([a],[b])=>a.localeCompare(b));
 const currentWeight=weights.length?weights[weights.length-1][1]:undefined;
 const target=profile?.target;
 const chartWeights=weights.filter(([k])=>weightRange===0||k>=dateKey(shift(selected,1-weightRange)));
 const values=[...chartWeights.map(([,v])=>v),...(target?[target]:[])];
 const min=values.length?Math.min(...values):0,max=values.length?Math.max(...values):1;
 const padding=Math.max(0.5,(max-min)*0.12);
 const lo=min-padding,hi=max+padding;
 const y=(v:number)=>16+(hi-v)/(hi-lo)*122;
 const x=(k:string)=>{const first=Date.parse(chartWeights[0][0]),last=Date.parse(chartWeights[chartWeights.length-1][0]);return first===last?176:42+(Date.parse(k)-first)/(last-first)*266};
 const points=chartWeights.map(([k,v])=>x(k)+','+y(v)).join(' ');
 const picked=chartWeights.find(([k])=>k===focusedWeight)||chartWeights[chartWeights.length-1];
 const macros=([{n:'Proteínas',v:nutrition?.protein,m:energy?Math.round(energy*.30/4):0,t:'accent'},{n:'Carboidratos',v:nutrition?.carbs,m:energy?Math.round(energy*.40/4):0,t:'energy'},{n:'Gorduras',v:nutrition?.fat,m:energy?Math.round(energy*.30/9):0,t:'health'}] as const);
 return <div className="dash">
 <a href="#/cadastro">{profile?'Olá, '+profile.name+' · editar perfil':'Configure sua rotina ›'}</a>
 <h1>Vamos evoluir! ⚡</h1><p>Sua saúde. Sua evolução. Sua conquista.</p>
 <div className="dash-calendar"><button aria-label="Semana anterior" onClick={()=>setSelected(d=>shift(d,-7))}><ChevronLeft size={18}/></button><strong>{selected.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</strong><button onClick={()=>setSelected(new Date())}>Hoje</button><button aria-label="Próxima semana" onClick={()=>setSelected(d=>shift(d,7))}><ChevronRight size={18}/></button></div>
 <div className="dash-week">{['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map((label,i)=>{const d=shift(monday,i),k=dateKey(d);return <button key={k} aria-pressed={day===k} aria-label={d.toLocaleDateString('pt-BR')} onClick={()=>setSelected(d)}><small>{label}</small><strong>{d.getDate()}</strong>{k===today&&<span className="dash-today"/>}</button>})}</div>
 {future&&<p>Data futura: registros indisponíveis.</p>}
 <Card hero><div className="energy"><div><small>Calorias restantes</small><h1>{energy?fmt(Math.max(0,energy-(nutrition?.kcal||0)))+' kcal':'—'}</h1><small>{energy?fmt(nutrition?.kcal||0)+' de '+fmt(energy)+' kcal':nutrition?fmt(nutrition.kcal)+' kcal consumidas':'Configure sua meta'}</small>{energy&&nutrition&&nutrition.kcal>energy?<p>Acima da meta: {fmt(nutrition.kcal-energy)} kcal</p>:null}</div><Ring value={nutrition?.kcal||0} max={energy}><strong>{energy?Math.round((nutrition?.kcal||0)/energy*100)+'%':'—'}</strong><small>Consumido</small></Ring></div>
 <div className="metrics">{macros.map(m=><div key={m.n}><small>{m.n}</small><b>{m.v===undefined?(energy?'0':'—'):fmt(m.v)}{m.m?'/'+fmt(m.m):''} g</b><Progress value={m.v||0} max={m.m} label={m.n} tone={m.t}/></div>)}</div>
 <div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'center',marginTop:8,fontSize:12}}><a href="#/alimentos/0" style={{color:'var(--accent-text)'}}>+ Alimentos</a>{!profile?<a href="#/cadastro">Configurar metas ›</a>:<small>Macros estimados · 30/40/30</small>}</div>
 <details key={day}><summary>Resumo nutricional manual</summary><p>Temporário até a integração com o diário alimentar.</p><form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);const values=['kcal','protein','carbs','fat'].map(k=>Number(f.get(k)));if(values.some(v=>!Number.isFinite(v)||v<0))return;const [kcal,protein,carbs,fat]=values;updateDay(d=>({...d,nutrition:{kcal,protein,carbs,fat}}))}}>{([['kcal','Calorias (kcal)'],['protein','Proteínas (g)'],['carbs','Carboidratos (g)'],['fat','Gorduras (g)']] as const).map(([k,n])=><label className="on-field" key={k}>{n}<input name={k} type="number" min="0" step="any" required defaultValue={nutrition?.[k]??''} disabled={future}/></label>)}<button className="action" disabled={future}>Salvar resumo</button></form></details>
 </Card>
 <Card><div style={{display:'flex',alignItems:'center',gap:8}}><Scale size={21} color="var(--accent-text)"/><strong>Evolução corporal</strong><a style={{marginLeft:'auto',fontSize:12,color:'var(--accent-text)'}} href="#/evolucao">Ver evolução ›</a></div>
 <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:8,margin:'14px 0'}}>{([{label:'Peso inicial',value:profile?.weight},{label:'Peso atual',value:currentWeight},{label:'Meta',value:target}]).map(m=><div key={m.label}><small>{m.label}</small><strong style={{display:'block',fontSize:'clamp(17px,4vw,24px)',color:m.label==='Meta'?'var(--accent-text)':undefined}}>{m.value===undefined?'—':fmt(m.value)+' kg'}</strong></div>)}</div>
 {currentWeight!==undefined&&target!==undefined&&<small>{Math.abs(currentWeight-target)<0.05?'Meta atingida':fmt(Math.abs(currentWeight-target))+' kg de diferença até a meta'}</small>}
 <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:12,gap:8}}><small>Histórico de peso</small><div style={{display:'flex',gap:4}}>{([30,90,0] as const).map(n=><button key={n} aria-pressed={weightRange===n} style={{fontSize:11,background:weightRange===n?'var(--accent)':undefined,color:weightRange===n?'#142009':undefined}} onClick={()=>{setWeightRange(n);setFocusedWeight(null)}}>{n?n+'d':'Tudo'}</button>)}</div></div>
 {chartWeights.length>0?<><svg viewBox="0 0 320 164" width="100%" role="img" aria-label="Histórico de peso com linha de meta" style={{display:'block',marginTop:8,maxHeight:245}}>
 <defs><linearGradient id="dash-weight-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--accent)" stopOpacity=".24"/><stop offset="100%" stopColor="var(--accent)" stopOpacity=".02"/></linearGradient></defs>
 {[0,1,2,3].map(i=>{const v=hi-(hi-lo)*i/3;return <g key={i}><line x1="42" x2="308" y1={y(v)} y2={y(v)} stroke="var(--line)" strokeDasharray="3 4"/><text x="35" y={y(v)+3} textAnchor="end" fill="var(--muted)" fontSize="9">{fmt(v)}</text></g>})}
 {chartWeights.length>1&&<><polygon points={x(chartWeights[0][0])+',138 '+points+' '+x(chartWeights[chartWeights.length-1][0])+',138'} fill="url(#dash-weight-fill)"/><polyline points={points} fill="none" stroke="var(--accent)" strokeWidth="2.7" strokeLinejoin="round" strokeLinecap="round"/></>}
 {target!==undefined&&<><line x1="42" x2="308" y1={y(target)} y2={y(target)} stroke="var(--muted)" strokeDasharray="5 4"/><text x="308" y={Math.max(10,y(target)-5)} fontSize="9" textAnchor="end" fill="var(--muted)">Meta {fmt(target)} kg</text></>}
 {chartWeights.map(([k,v])=><g key={k} onClick={()=>setFocusedWeight(k)} role="button" tabIndex={0} aria-label={k+': '+fmt(v)+' kg'} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setFocusedWeight(k)}}}><circle cx={x(k)} cy={y(v)} r="9" fill="transparent"/><circle cx={x(k)} cy={y(v)} r={picked?.[0]===k?4.5:2.5} stroke="var(--surface)" strokeWidth="1.5" fill="var(--accent)"><title>{k}: {fmt(v)} kg</title></circle></g>)}
 <text x={chartWeights.length===1?176:42} y="156" textAnchor={chartWeights.length===1?'middle':'start'} fill="var(--muted)" fontSize="10">{chartWeights[0][0].slice(8,10)}/{chartWeights[0][0].slice(5,7)}</text>{chartWeights.length>1&&<text x="308" y="156" fill="var(--muted)" fontSize="10" textAnchor="end">{chartWeights[chartWeights.length-1][0].slice(8,10)}/{chartWeights[chartWeights.length-1][0].slice(5,7)}</text>}
 </svg>{picked&&<div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><small>{picked[0].split('-').reverse().join('/')}</small><strong>{fmt(picked[1])} kg</strong></div>}</>:<div style={{position:'relative',marginTop:8}}><svg viewBox="0 0 320 164" width="100%" role="img" aria-label="Gráfico de peso sem medições no período" style={{display:'block',maxHeight:245}}>
 {[0,1,2,3].map(i=><g key={i}><line x1="42" x2="308" y1={16+i*40} y2={16+i*40} stroke="var(--line)" strokeDasharray="3 4"/><text x="35" y={19+i*40} textAnchor="end" fill="var(--muted)" fontSize="10">—</text></g>)}
 <path d="M42 16 V138 H308" fill="none" stroke="var(--line)"/>
 <rect x="62" y="49" width="226" height="53" rx="9" fill="var(--surface)" stroke="var(--line)"/>
 <text x="175" y="70" textAnchor="middle" fill="var(--text)" fontSize="11" fontWeight="600">{weights.length?'Sem medições neste período':'Nenhum peso registrado'}</text>
 <text x="175" y="87" textAnchor="middle" fill="var(--muted)" fontSize="9">{weights.length?'Selecione outro período ou registre o peso.':'Registre seu peso para iniciar o gráfico.'}</text>
 <text x="42" y="156" fill="var(--muted)" fontSize="10">{weightRange?shift(selected,1-weightRange).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}):'Início'}</text><text x="308" y="156" textAnchor="end" fill="var(--muted)" fontSize="10">{selected.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}</text>
 </svg></div>}
 {chartWeights.length===1&&<small>Registre novas medições para acompanhar a evolução.</small>}
 <details key={'weight-'+day}><summary>{daily.weight!==undefined?'Editar peso deste dia':'+ Registrar peso'}</summary><form onSubmit={e=>{e.preventDefault();const v=Number(new FormData(e.currentTarget).get('weight'));if(Number.isFinite(v)&&v>=25&&v<=400)updateDay(d=>({...d,weight:v}))}}><label className="on-field">Peso (kg)<input name="weight" type="number" min="25" max="400" step="0.1" required defaultValue={daily.weight??currentWeight??''} disabled={future}/></label><button className="action" disabled={future}>Salvar peso</button></form></details>
 {!profile&&<p><a href="#/cadastro">Configure seu peso inicial e sua meta ›</a></p>}
 </Card>
 <div className="dash-heading"><h2>Meu acompanhamento</h2><button aria-pressed={edit} onClick={()=>setEdit(v=>!v)}><Pencil size={16}/>{edit?'Concluir':'Editar'}</button><button className="dash-add" aria-label="Adicionar indicadores" aria-expanded={open} onClick={()=>setOpen(v=>!v)}><Plus size={20}/></button></div>
 {open&&<Card><h2>Adicionar indicadores</h2><div className="dash-options">{options.map(([id,name,Icon,href,device])=><label key={id}><Icon size={20}/><span>{name}{device&&<small>Disponível após integração com dispositivo compatível. <a href={href}>Ver dispositivos ›</a></small>}</span><input type="checkbox" checked={data.cards.includes(id)} onChange={()=>toggle(id)}/></label>)}</div><button className="action" onClick={()=>setOpen(false)}>Concluir</button></Card>}
 <div className="dash-grid">
 <Card><div className="dash-water-title"><Droplets size={20} color="var(--water)"/><strong>Hidratação</strong></div><strong className="dash-water-value">{fmt(water)} ml</strong><small>{goal?'Meta: '+fmt(goal)+' ml':'Defina sua meta no perfil'}</small><Progress value={water} max={goal} label="Hidratação" tone="water"/><div className="dash-water-controls"><button aria-label="Diminuir água" disabled={future||water===0} onClick={()=>updateDay(d=>({...d,water:Math.max(0,water-data.amount)}))}><Minus size={17}/></button><select aria-label="Quantidade por toque" value={data.amount} onChange={e=>setData(d=>({...d,amount:Number(e.target.value)}))}>{increments.map(v=><option key={v} value={v}>{v} ml</option>)}</select><button className="dash-water-plus" aria-label="Adicionar água" disabled={future} onClick={()=>updateDay(d=>({...d,water:water+data.amount}))}><Plus size={17}/></button></div></Card>
 {visible.map(id=>{const o=options.find(x=>x[0]===id)!;const [,name,Icon,href]=o;const i=data.cards.indexOf(id);return <Card key={id}><Icon size={24} color="var(--accent-text)"/><strong>{name}</strong><small>{id==='peso'&&profile?'Peso inicial do cadastro: '+fmt(profile.weight)+' kg':'Sem registros integrados'}</small><a href={href}>Acessar ›</a>{edit&&<div className="dash-edit"><button aria-label={'Mover '+name+' para cima'} disabled={i===0} onClick={()=>move(id,-1)}><ArrowUp size={16}/></button><button aria-label={'Mover '+name+' para baixo'} disabled={i===data.cards.length-1} onClick={()=>move(id,1)}><ArrowDown size={16}/></button><button aria-label={'Remover '+name} onClick={()=>toggle(id)}><Minus size={16}/></button></div>}</Card>})}
 <button className="dash-add-card" onClick={()=>setOpen(v=>!v)}><Plus size={28}/><strong>Adicionar cartão</strong></button>
 </div>
 {error&&<p role="alert">Não foi possível salvar neste navegador. Os dados podem ser perdidos ao sair.</p>}
 </div>
}
