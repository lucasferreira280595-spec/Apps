export const PROFILE_KEY='lc-fitness-demo-profile-v1';
export const NOTICE_VERSION='demo-2026-12-03';
export const goals=['Emagrecer','Ganhar massa muscular','Manter o peso'] as const;
export const activities=['Sedentário','Leve','Moderado','Intenso'] as const;
export const diets=['Sem preferência','Equilibrada','Menos carboidratos','Vegetariana','Vegana'] as const;
export const places=['Casa','Academia','Ambos'] as const;
export type Draft={fullName:string;birth:string;email:string;phone:string;gender:string;state:string;city:string;mailOffer:boolean;whatsOffer:boolean;pushOffer:boolean;name:string;age:number;height:number;weight:number;goal:typeof goals[number];target:number;activity:typeof activities[number];diet:typeof diets[number];place:typeof places[number];restriction:string;water:number;energy:number};
export type Profile=Draft & {noticeVersion:string;acceptedAt:string;marketingUpdatedAt?:string};
export const initialDraft:Draft={fullName:"",birth:"",email:"",phone:"",gender:"",state:"",city:"",mailOffer:false,whatsOffer:false,pushOffer:false,name:'',age:30,height:175,weight:80,goal:'Emagrecer',target:75,activity:'Leve',diet:'Sem preferência',place:'Academia',restriction:'',water:2000,energy:2200};
export function validGoal(d:Draft){return d.goal==='Emagrecer'?d.target<d.weight:d.goal==='Ganhar massa muscular'?d.target>d.weight:true}
export function ageFromDate(v:string,now=new Date()){const d=new Date(v+"T12:00:00");return now.getFullYear()-d.getFullYear()-((now.getMonth()<d.getMonth()||(now.getMonth()===d.getMonth()&&now.getDate()<d.getDate()))?1:0)}
export function validAccount(d:Draft){const age=ageFromDate(d.birth);return d.fullName.trim().split(/\s+/).length>=2&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)&&age>=18&&age<=120&&(!d.whatsOffer||!!d.phone.trim())}
export function validDraft(d:Draft){return validAccount(d)&& d.name.trim().length>0&&d.name.length<=40&&Number.isInteger(d.age)&&d.age>=18&&d.age<=120&&d.height>=100&&d.height<=250&&d.weight>=25&&d.weight<=400&&d.target>=25&&d.target<=400&&d.water>=250&&d.water<=6000&&d.energy>=1000&&d.energy<=6000&&goals.includes(d.goal)&&activities.includes(d.activity)&&diets.includes(d.diet)&&places.includes(d.place)&&validGoal(d)}
export function createProfile(d:Draft,accepted:boolean,ack:boolean,now=new Date()):Profile{if(!accepted||!ack||!validDraft(d))throw new Error('Confira os dados e as confirmações.');return {...d,age:ageFromDate(d.birth,now),name:d.name.trim(),noticeVersion:NOTICE_VERSION,acceptedAt:now.toISOString(),marketingUpdatedAt:now.toISOString()}}
export function readProfile():Profile|null{try{const p=JSON.parse(localStorage.getItem(PROFILE_KEY)||'null');return p&&validDraft({...initialDraft,...p})&&typeof p.acceptedAt==='string'?{...initialDraft,...p}:null}catch{return null}}
