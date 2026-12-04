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
 const values=[...weights.map(([,v])=>v),...(target?[target]:[])];
 const lo=values.length?Math.min(...values)-1:0,hi=values.length?Math.max(...values)+1:1;
 const y=(v:number)=>12+(hi-v)/(hi-lo)*82;
 const x=(k:string)=>{const first=Date.parse(weights[0][0]),last=Date.parse(weights[weights.length-1][0]);return first===last?160:12+(Date.parse(k)-first)/(last-first)*296};
 const points=weights.map(([k,v])=>x(k)+','+y(v)).join(' ');
 return <div className="dash">
 <a href="#/cadastro">{profile?'Olá, '+profile.name+' · editar perfil':'Configure sua rotina ›'}</a>
 <h1>Vamos evoluir! ⚡</h1><p>Sua saúde. Sua evolução. Sua conquista.</p>
 <div className="dash-calendar"><button aria-label="Semana anterior" onClick={()=>setSelected(d=>shift(d,-7))}><ChevronLeft size={18}/></button><strong>{selected.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</strong><button onClick={()=>setSelected(new Date())}>Hoje</button><button aria-label="Próxima semana" onClick={()=>setSelected(d=>shift(d,7))}><ChevronRight size={18}/></button></div>
 <div className="dash-week">{['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map((label,i)=>{const d=shift(monday,i),k=dateKey(d);return <button key={k} aria-pressed={day===k} aria-label={d.toLocaleDateString('pt-BR')} onClick={()=>setSelected(d)}><small>{label}</small><strong>{d.getDate()}</strong>{k===today&&<span className="dash-today"/>}</button>})}</div>
 {future&&<p>Data futura: registros indisponíveis.</p>}
 <Card hero><div className="energy"><div><small>Calorias restantes</small><h1>{energy&&nutrition?fmt(Math.max(0,energy-nutrition.kcal))+' kcal':'—'}</h1><small>{nutrition?fmt(nutrition.kcal)+' kcal consumidas':'Sem refeições registradas'}{energy?' · Meta '+fmt(energy)+' kcal':''}</small>{energy&&nutrition&&nutrition.kcal>energy?<p>Acima da meta: {fmt(nutrition.kcal-energy)} kcal</p>:null}<p><a className="action" href="#/alimentos/0">+ Alimentos</a></p></div><Ring value={nutrition?.kcal||0} max={energy}><strong>{energy&&nutrition?Math.round(nutrition.kcal/energy*100)+'%':'—'}</strong><small>da meta</small></Ring></div>
 <div className="metrics">{([{n:'Proteínas',v:nutrition?.protein},{n:'Carboidratos',v:nutrition?.carbs},{n:'Gorduras',v:nutrition?.fat}]).map(x=><div key={x.n}><small>{x.n}</small><b>{x.v===undefined?'—':fmt(x.v)+' g'}</b></div>)}</div>
 {!profile&&<p><a href="#/cadastro">Configure suas metas nutricionais ›</a></p>}
 <details key={day}><summary>Resumo nutricional manual</summary><p>Temporário até a integração com o diário alimentar.</p><form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);const values=['kcal','protein','carbs','fat'].map(k=>Number(f.get(k)));if(values.some(v=>!Number.isFinite(v)||v<0))return;const [kcal,protein,carbs,fat]=values;updateDay(d=>({...d,nutrition:{kcal,protein,carbs,fat}}))}}>{([['kcal','Calorias (kcal)'],['protein','Proteínas (g)'],['carbs','Carboidratos (g)'],['fat','Gorduras (g)']] as const).map(([k,n])=><label className="on-field" key={k}>{n}<input name={k} type="number" min="0" step="any" required defaultValue={nutrition?.[k]??''} disabled={future}/></label>)}<button className="action" disabled={future}>Salvar resumo</button></form></details>
 </Card>
 <Card><div style={{display:'flex',alignItems:'center',gap:8}}><Scale size={21} color="var(--accent-text)"/><strong>Evolução corporal</strong><a style={{marginLeft:'auto',fontSize:12,color:'var(--accent-text)'}} href="#/evolucao">Ver evolução ›</a></div>
 <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:8,margin:'14px 0'}}>{([{label:'Peso inicial',value:profile?.weight},{label:'Peso atual',value:currentWeight},{label:'Meta',value:target}]).map(m=><div key={m.label}><small>{m.label}</small><strong style={{display:'block',fontSize:'clamp(17px,4vw,24px)',color:m.label==='Meta'?'var(--accent-text)':undefined}}>{m.value===undefined?'—':fmt(m.value)+' kg'}</strong></div>)}</div>
 {currentWeight!==undefined&&target!==undefined&&<small>{Math.abs(currentWeight-target)<0.05?'Meta atingida':fmt(Math.abs(currentWeight-target))+' kg de diferença até a meta'}</small>}
 {weights.length>0?<svg viewBox="0 0 320 120" width="100%" role="img" aria-label="Gráfico de registros de peso até a data selecionada" style={{display:'block',marginTop:10}}>
 {target!==undefined&&<><line x1="12" x2="308" y1={y(target)} y2={y(target)} stroke="var(--muted)" strokeDasharray="5 4"/><text x="308" y={Math.max(9,y(target)-5)} fontSize="9" textAnchor="end" fill="var(--muted)">Meta</text></>}
 {weights.length>1&&<polyline points={points} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round"/>}
 {weights.map(([k,v])=><circle key={k} cx={x(k)} cy={y(v)} r="3.5" fill="var(--accent)"><title>{k}: {fmt(v)} kg</title></circle>)}
 <text x="12" y="116" fill="var(--muted)" fontSize="10">{weights[0][0].slice(8,10)}/{weights[0][0].slice(5,7)}</text><text x="308" y="116" fill="var(--muted)" fontSize="10" textAnchor="end">{weights[weights.length-1][0].slice(8,10)}/{weights[weights.length-1][0].slice(5,7)}</text>
 </svg>:<p>Seu gráfico aparecerá após registrar o peso.</p>}
 {weights.length===1&&<small>Registre novas medições para acompanhar a evolução.</small>}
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
