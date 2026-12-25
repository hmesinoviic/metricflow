export type Mode='local'|'cloud'|'setup';
export function mode():Mode{const vars=[process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,process.env.SUPABASE_SERVICE_ROLE_KEY];if(vars.every(Boolean))return'cloud';if(process.env.VERCEL||vars.some(Boolean))return'setup';return'local'}
