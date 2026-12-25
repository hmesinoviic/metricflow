import {owner,getAnalytics,fail} from '@/lib/server';
import {allowedDays} from '@/lib/analytics';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){try{return Response.json(await getAnalytics(await owner(req),(await params).id,allowedDays(new URL(req.url).searchParams.get('days'))),{headers:{'Cache-Control':'no-store'}})}catch(e){return fail(e)}}
