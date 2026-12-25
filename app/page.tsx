import Dashboard from '@/components/dashboard';
import {mode} from '@/lib/config';
export const dynamic='force-dynamic';
export default function Page(){return <Dashboard mode={mode()}/>}
