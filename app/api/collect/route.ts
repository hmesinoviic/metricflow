import {getSiteByKey,insertEvent,jsonBody,fail,HttpError} from '@/lib/server';
import {isKey,sanitizePayload} from '@/lib/analytics';
export const runtime='nodejs';
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'3600','Cache-Control':'no-store'};
export function OPTIONS(){return new Response(null,{status:204,headers:cors})}
export async function POST(req:Request){try{const data=await jsonBody(req,2048);if(!isKey(data?.site))throw new HttpError(400,'Invalid event.');const site=await getSiteByKey(data.site);if(!site)throw new HttpError(404,'Unknown website.');let event;try{event=sanitizePayload(data,site,req.headers.get('origin'))}catch(e){throw new HttpError(403,(e as Error).message)}await insertEvent(event);return new Response(null,{status:204,headers:cors})}catch(e){const res=fail(e);Object.entries(cors).forEach(([k,v])=>res.headers.set(k,v));return res}}
