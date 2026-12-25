import {type Site,type MetricEvent,type Device,type Days,summarize,rangeStart,DAY} from './analytics';
export const sampleSite:Site={id:'sample',name:'Studio North',origin:'https://example.com',key:'',created_at:'2026-01-01T00:00:00Z'};
export function sampleAnalytics(days:Days,now=Date.now()){
 const events:MetricEvent[]=[];const start=rangeStart(now,days),pages=['/','/','/','/work','/work','/about','/contact','/blog','/blog/design-systems'],refs=['Direct','Direct','google.com','google.com','github.com','linkedin.com','vercel.com'],devices:Device[]=['Desktop','Desktop','Desktop','Mobile','Mobile','Tablet'];
 let seed=442;const random=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
 for(let d=-days;d<days;d++){const base=Math.round((65+Math.sin(d*.78)*18+Math.cos(d*.31)*13+random()*24)*(d<0?.78:1));for(let s=0;s<base;s++){const n=1+Math.floor(random()*3);const session='sample-'+d+'-'+s;const ref=refs[Math.floor(random()*refs.length)],device=devices[Math.floor(random()*devices.length)];for(let p=0;p<n;p++){const time=start+d*DAY+Math.floor(random()*DAY);if(time>now)continue;events.push({id:session+'-'+p,site_id:'sample',session_id:session,path:pages[Math.floor(random()*pages.length)],referrer:ref,device,created_at:new Date(time).toISOString()})}}}
 return summarize(events,days,now);
}
