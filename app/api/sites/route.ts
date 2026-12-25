import {owner,listSites,createSite,fail,jsonBody} from '@/lib/server';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function GET(req:Request){try{return Response.json(await listSites(await owner(req)),{headers:{'Cache-Control':'no-store'}})}catch(e){return fail(e)}}
export async function POST(req:Request){try{return Response.json(await createSite(await owner(req),await jsonBody(req)),{status:201})}catch(e){return fail(e)}}
