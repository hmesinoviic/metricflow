import {defineConfig,devices} from '@playwright/test';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const dataDir=mkdtempSync(join(tmpdir(),'metricflow-test-'));
export default defineConfig({testDir:'./e2e',workers:1,fullyParallel:false,use:{...devices['Desktop Chrome'],baseURL:'http://127.0.0.1:3100',launchOptions:process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{},trace:'retain-on-failure'},webServer:[{command:'npx next start --hostname 127.0.0.1 --port 3100',url:'http://127.0.0.1:3100',env:{METRICFLOW_DATA_DIR:dataDir,NEXT_PUBLIC_SUPABASE_URL:'',NEXT_PUBLIC_SUPABASE_ANON_KEY:'',SUPABASE_SERVICE_ROLE_KEY:'',VERCEL:''},reuseExistingServer:false,timeout:120000},{command:'node e2e/test-site.mjs',url:'http://127.0.0.1:3101',reuseExistingServer:false}]});
