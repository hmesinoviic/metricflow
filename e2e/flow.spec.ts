import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
test('register a real site, track cross-origin visits and SPA navigation, validate isolation and deduplication',async({page,request,context})=>{
 await page.goto('/');await expect(page.getByText('Exploring sample analytics')).toBeVisible();
 await page.getByRole('button',{name:'Add website',exact:true}).last().click();
 await page.getByLabel('Website name').fill('Hasan test portfolio');await page.getByLabel('Website origin').fill('http://127.0.0.1:3101');
 await page.getByRole('button',{name:'Create website'}).click();await expect(page.getByRole('heading',{name:'Install tracking'})).toBeVisible();
 const sites=await (await request.get('/api/sites')).json();const site=sites.find((s:{name:string})=>s.name==='Hasan test portfolio');expect(site.key).toMatch(/^mf_/);
 await page.getByRole('button',{name:'Done'}).click();
 const external=await context.newPage();const collected=external.waitForResponse(r=>r.url().includes('/api/collect')&&r.request().method()==='POST');await external.goto('http://127.0.0.1:3101/?site='+site.key+'&private=removed');expect((await collected).status()).toBe(204);
 const second=external.waitForResponse(r=>r.url().includes('/api/collect')&&r.request().method()==='POST');await external.getByRole('button',{name:'SPA navigation'}).click();expect((await second).status()).toBe(204);
 let analytics=await (await request.get('/api/sites/'+site.id+'/analytics?days=7')).json();expect(analytics.views).toBe(2);expect(analytics.sessions).toBe(1);expect(analytics.pages.map((p:{label:string})=>p.label)).toEqual(['/', '/projects']);
 await page.getByRole('button',{name:'Refresh analytics'}).click();await expect(page.getByText('/projects',{exact:true}).first()).toBeVisible();
 const payload={site:site.key,id:randomUUID(),session:randomUUID(),path:'/extra',referrer:'google.com',device:'Mobile'};
 expect((await request.post('/api/collect',{headers:{Origin:'https://evil.example'},data:payload})).status()).toBe(403);
 for(let i=0;i<2;i++)expect((await request.post('/api/collect',{headers:{Origin:site.origin},data:payload})).status()).toBe(204);
 analytics=await (await request.get('/api/sites/'+site.id+'/analytics')).json();expect(analytics.views).toBe(3);
 await page.reload();await expect(page.getByLabel('Select website')).toHaveValue(site.id);await expect(page.getByText('/extra',{exact:true}).first()).toBeVisible();
 await page.getByRole('button',{name:'Delete website',exact:true}).click();await page.getByRole('button',{name:'Delete website',exact:true}).last().click();await expect(page.getByText('Exploring sample analytics')).toBeVisible();expect((await request.get('/api/sites/'+site.id+'/analytics')).status()).toBe(404);
});
test('responsive dashboard and theme',async({page})=>{await page.setViewportSize({width:390,height:844});await page.goto('/');await expect(page.getByRole('heading',{name:'Overview.'})).toBeVisible();await page.getByRole('button',{name:'Open navigation'}).click();await page.getByRole('button',{name:'Light mode'}).click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');await page.getByRole('button',{name:'Close navigation'}).click();await page.getByLabel('Date range').selectOption('7');expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)});
test('built-in tracking page records real same-origin traffic',async({page,request})=>{
 await page.goto('/');await page.getByRole('button',{name:'Add website',exact:true}).last().click();await page.getByRole('button',{name:"Use this app's origin for a local test"}).click();await page.getByRole('button',{name:'Create website'}).click();await expect(page.getByRole('heading',{name:'Install tracking'})).toBeVisible();const site=(await(await request.get('/api/sites')).json()).find((s:{name:string})=>s.name==='Local test website');
 const newPage=await page.context().newPage();const seen=newPage.waitForResponse(r=>r.url().endsWith('/api/collect')&&r.request().method()==='POST');await newPage.goto('http://127.0.0.1:3100/test-drive?site='+site.key);expect((await seen).status()).toBe(204);
 expect((await(await request.get('/api/sites/'+site.id+'/analytics')).json()).views).toBe(1);
 const again=newPage.waitForResponse(r=>r.url().endsWith('/api/collect')&&r.request().method()==='POST');await newPage.reload();expect((await again).status()).toBe(204);
 const report=await(await request.get('/api/sites/'+site.id+'/analytics')).json();expect(report.views).toBe(2);expect(report.sessions).toBe(1);expect(report.pages[0].label).toBe('/test-drive');
});
