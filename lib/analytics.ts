export type Site={id:string;name:string;origin:string;key:string;created_at:string};
export type Device='Desktop'|'Mobile'|'Tablet'|'Other';
export type MetricEvent={id:string;site_id:string;path:string;referrer:string;session_id:string;device:Device;created_at:string};
export type Days=7|14|30|90;
export type Ranked={label:string;count:number;share:number};
export type Analytics={views:number;sessions:number;pagesPerSession:number;activeSessions:number;previousViews:number;previousSessions:number;series:{date:string;views:number;sessions:number}[];pages:Ranked[];referrers:Ranked[];devices:Ranked[];recent:MetricEvent[];truncated:boolean};
export const DAY=86400000;
export const dayKey=(t:number)=>new Date(t).toISOString().slice(0,10);
export const startOfDay=(t:number)=>Date.parse(dayKey(t)+'T00:00:00Z');
export const rangeStart=(now:number,days:Days)=>startOfDay(now)-(days-1)*DAY;
export const allowedDays=(x:string|null):Days=>x==='7'?7:x==='14'?14:x==='90'?90:30;
export const countFmt=(n:number)=>n.toLocaleString('en-US',{maximumFractionDigits:0});
export function normalizeOrigin(value:string){try{const u=new URL(value.trim());if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.pathname!=='/'||u.search||u.hash)return null;return u.origin}catch{return null}}
export function validateSite(name:unknown,origin:unknown){if(typeof name!=='string'||name.trim().length<1||name.trim().length>60||typeof origin!=='string'||!normalizeOrigin(origin))throw new Error('Enter a name and valid website origin (e.g. https://example.com).');return{name:name.trim(),origin:normalizeOrigin(origin)!}}
export const isKey=(key:unknown):key is string=>typeof key==='string'&&/^mf_[a-f0-9]{32}$/.test(key);
export const isUUID=(key:unknown):key is string=>typeof key==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(key);
export function sanitizePayload(data:unknown,site:Site,origin:string|null){
 if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('Invalid event.');
 const d=data as Record<string,unknown>;
 if(d.site!==site.key||origin!==site.origin||typeof d.path!=='string'||!d.path.startsWith('/')||d.path.startsWith('//')||d.path.length>512||!isUUID(d.session)||!isUUID(d.id))throw new Error('Invalid event or unregistered origin.');
 const path=d.path.split(/[?#]/)[0];if(/[\x00-\x1f\x7f]/.test(path))throw new Error('Invalid path.');
 let referrer='Direct';if(typeof d.referrer==='string'&&d.referrer.length<254){try{const url=new URL('https://'+d.referrer);if(url.hostname===d.referrer.toLowerCase()&&url.hostname!==new URL(site.origin).hostname)referrer=url.hostname}catch{}}
 const devices:Device[]=['Desktop','Mobile','Tablet','Other'];
 return {id:d.id,site_id:site.id,path,referrer,session_id:d.session,device:devices.includes(d.device as Device)?d.device as Device:'Other' as Device,created_at:new Date().toISOString()};
}
function ranked(events:MetricEvent[],key:'path'|'referrer'|'device',limit=8):Ranked[]{const counts=new Map<string,number>();for(const e of events)counts.set(e[key],(counts.get(e[key])??0)+1);return Array.from(counts,([label,count])=>({label,count,share:events.length?count/events.length*100:0})).sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label)).slice(0,limit)}
export function summarize(events:MetricEvent[],days:Days,now=Date.now(),truncated=false):Analytics{
 const start=rangeStart(now,days),previousStart=start-days*DAY;
 const current=events.filter(e=>{let t=Date.parse(e.created_at);return t>=start&&t<=now});
 const previous=events.filter(e=>{let t=Date.parse(e.created_at);return t>=previousStart&&t<start});
 const sessions=new Set(current.map(e=>e.session_id)).size, previousSessions=new Set(previous.map(e=>e.session_id)).size;
 const dayViews=new Map<string,MetricEvent[]>();for(const e of current){const k=e.created_at.slice(0,10);const list=dayViews.get(k)??[];list.push(e);dayViews.set(k,list)}
 return {views:current.length,sessions,pagesPerSession:sessions?current.length/sessions:0,activeSessions:new Set(current.filter(e=>Date.parse(e.created_at)>=now-300000).map(e=>e.session_id)).size,previousViews:previous.length,previousSessions,series:Array.from({length:days},(_,i)=>{const date=dayKey(start+i*DAY),items=dayViews.get(date)??[];return{date,views:items.length,sessions:new Set(items.map(e=>e.session_id)).size}}),pages:ranked(current,'path'),referrers:ranked(current,'referrer'),devices:ranked(current,'device',4),recent:current.slice().sort((a,b)=>b.created_at.localeCompare(a.created_at)).slice(0,10),truncated};
}
export const changePct=(current:number,previous:number)=>previous?((current-previous)/previous)*100:null;
