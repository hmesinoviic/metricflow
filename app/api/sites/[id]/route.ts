import {owner,deleteSite,fail} from '@/lib/server';
export const runtime='nodejs';
export async function DELETE(req:Request,{params}:{params:Promise<{id:string}>}){try{await deleteSite(await owner(req),(await params).id);return new Response(null,{status:204})}catch(e){return fail(e)}}
