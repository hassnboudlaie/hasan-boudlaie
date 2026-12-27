/* Canonical HB Hub regression. The former products directory is now a redirect.
 * Explicit inventory: 36 launcher entries, 32 distinct destinations; four client context links
 * intentionally repeat destinations with ?from=hb-clients. Historical applications are not relaunched.
 * All checks read public source only; no application state or accounts.
 */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const inventory={
  "clients": [
    "../ihio-naming-lab/",
    "https://hassnboudlaie.github.io/behparvar-leadership-lab/?from=hb-clients",
    "https://hassnboudlaie.github.io/naavsanat-culture-app/?from=hb-clients",
    "../nekoufekr-hr/?from=hb-clients",
    "../sustainability-system/?from=hb-clients"
  ],
  "learning": [
    "https://hb-learning-operations.hasanboudlaie.chatgpt.site/",
    "../ammico-ai/",
    "../ob-mba-classroom/",
    "../ob-mba-club/",
    "../ut-kish-research-methods/",
    "https://hassnboudlaie.github.io/behparvar-leadership-lab/",
    "../oman-mr-team-development/"
  ],
  "strategy": [
    "../growth-compass/",
    "../sustainability-system/",
    "../sustainability-intake/",
    "../okr-system/",
    "../okr-service/index.html",
    "../strategy-review/",
    "../strategic-management/"
  ],
  "people": [
    "../organizational-behavior/",
    "../ceo-office-interview/",
    "../nekoufekr-hr/",
    "../trm-workspace/",
    "https://hassnboudlaie.github.io/naavsanat-culture-app/"
  ],
  "business": [
    "../product-lab/",
    "../business-model-canvas/studio.html",
    "../small-business/index.html",
    "../clinic-customer-app/",
    "../rf-holding/",
    "https://hassnboudlaie.github.io/afra-tejarat-mad/"
  ],
  "personal": [
    "../resume-studio/",
    "../career-compass/",
    "../my-phd-kish/",
    "../life-organization/",
    "../ba-parastoo/",
    "../my-finance/"
  ]
};
const expected=Object.values(inventory).flat();
const products=read('products.html'),hub=read('hub/index.html');
const attr=(tag,name)=>tag.match(new RegExp('(?:^|\\s)'+name+'="([^"]*)"'))?.[1];
const items=[...hub.matchAll(/<a class="super-app-link"([^>]+)>([\s\S]*?)<\/a>/g)].map(m=>({href:attr(m[1],'href'),kind:attr(m[1],'data-kind'),body:m[2]}));
assert.equal(items.length,expected.length);
assert.equal(new Set(items.map(x=>x.href)).size,expected.length,'Exact duplicate launcher URL');
for(const [group,urls] of Object.entries(inventory)){
 const section=[...hub.matchAll(/<section([^>]*class="super-group"[^>]*)>([\s\S]*?)<\/section>/g)].find(m=>attr(m[1],'data-group')===group);
 assert.ok(section,'Missing group '+group);
 assert.deepEqual([...section[2].matchAll(/<a class="super-app-link"([^>]+)>/g)].map(m=>attr(m[1],'href')).sort(),[...urls].sort(),'Group destination regression: '+group);
 assert.deepEqual(items.filter(x=>x.kind===group).map(x=>x.href).sort(),[...urls].sort(),'Category metadata mismatch');
 assert.ok(section[2].includes('class="group-count">'+urls.length+'</span>'),'Static group count mismatch');
}
assert.equal([...hub.matchAll(/<section[^>]*class="super-group"/g)].length,Object.keys(inventory).length);
const select=hub.match(/<select[^>]*id="hubCategory"[^>]*>([\s\S]*?)<\/select>/);
assert.ok(select,'Category selector missing');
assert.ok(select[1].includes('All ('+expected.length+')'),'Static catalog count should match actual entries');
assert.deepEqual(new Set([...select[1].matchAll(/<option value="([^"]+)"/g)].map(m=>m[1])),new Set(['all','pinned',...Object.keys(inventory)]));
for (const x of items){
 const small=x.body.match(/<small([^>]+)>/);
 assert.ok(small&&attr(small[1],'data-en')&&attr(small[1],'data-fa'),'Missing bilingual action description: '+x.href);
 assert.notEqual(attr(small[1],'data-en'),'Open independent app','Generic description');
 const [dest,query]=x.href.split('?');
 if(query)assert.equal(query,'from=hb-clients','Unexpected data in launcher URL');
 if(dest.startsWith('../')){
  const rel=dest.slice(3);assert.ok(fs.existsSync(path.join(root,rel.endsWith('/')?rel+'index.html':rel)),'Missing local app '+x.href);
 }else assert.ok(dest.startsWith('https://'),'Unexpected destination '+x.href);
}
assert.equal(new Set(items.map(x=>x.href.split('?')[0])).size,32,'Distinct application inventory changed');
assert.equal(items.filter(x=>x.href.startsWith('../')).length,30);
assert.equal(items.filter(x=>x.href.startsWith('https://')).length,6);
assert.ok(products.includes('href="hub/#applications"'),'No-script directory fallback missing');
assert.ok(products.includes('href="management-tools/#search"'),'No-script management tools fallback missing');
assert.match(products,/<link rel="canonical" href="https:\/\/hassnboudlaie\.github\.io\/hasan-boudlaie\/hub\/"/);
const redirect=products.match(/<script>([\s\S]*?)<\/script>/)[1];
for(const [hash,target] of Object.entries({'':'hub/#applications','#work':'hub/#applications','#questionnaires':'hub/#people','#business-consulting':'hub/#business','#management-toolkit':'management-tools/#search','#unknown':'hub/#applications'})){
 let actual;vm.runInNewContext(redirect,{location:{hash,replace:value=>actual=value}});assert.equal(actual,target,'Broken legacy entry '+hash);
}
assert.ok(read('index.html').includes('href="advisory.html"'),'Home must lead to advisory services');
assert.ok(read('advisory.html').includes('id="interactive-learning"'),'Interactive training section missing');
assert.ok(read('index.html').includes('href="hub/"'),'Home must lead to Hub');
const historical=read('cases.html').match(/<article[^>]*id="alborz"[^>]*>[\s\S]*?<\/article>/)?.[0]||'';
assert.ok(historical.includes('Past project · app retired')&&!historical.includes('<a '),'Retired Alborz case must remain historical, not an active app');
for(const route of ['sabanaft/app/index.html','alborz-training-system-discovery/index.html','alborz-communication-skills/index.html','alborz-performance/my-branch/index.html','alborz-performance/index.html']){
 assert.ok(fs.existsSync(path.join(root,route)),'Historical route file must be preserved '+route);
 assert.ok(!items.some(x=>x.href.startsWith('../'+route.replace(/index\.html$/,''))),'Retired route promoted: '+route);
}
assert.ok(hub.includes('superDirectory'),'Hub must group independent applications');
const catalog=hub.match(/<script[^>]*src="(\.\/catalog\.js\?v=\d+)"/)?.[1];
assert.ok(catalog&&read('hub/sw.js').includes("'"+catalog+"'"),'Hub must cache exact linked catalog script');
assert.ok(read('okr-consulting.html').includes('href="okr-service/index.html"'),'Strategic service landing must open functional OKR');
assert.ok(read('strategic-management/index.html').includes('../okr-service/index.html'),'Strategic Management section must expose OKR product');
assert.ok(read('downloads/install.html').includes('نصب اپ OKR'),'Install directory must present actual OKR app, not service guide');
assert.ok(read('okr-service/index.html').includes('./model.js?v=2'),'Independent OKR model is linked');
assert.ok(read('okr-service/sw.js').includes('hb-public-okr-service-'),'Independent OKR app cache namespace is unique');
assert.ok(read('hub/manifest.webmanifest').includes('Super App'),'Hub identity clarifies the super app role');
assert.equal(items.filter(x=>x.href==='../okr-system/').length,1,'Kish destination remains unique');
assert.ok(read('ob-mba-classroom/app.js').includes('Array.from({length:16}'),'OB classroom must start with 16 unpopulated sessions');
assert.ok(read('ob-mba-classroom/index.html').includes('dir="rtl"'),'OB classroom must be RTL');
for(const stale of ['sabanaft/leadership-studio.html','hassnboudlaie.github.io/reflective-leader/']){
 for(const [label,source] of [['Hub',hub],['catalog',products],['source data',read('content.json')]])assert.ok(!source.includes(stale),'Retired duplicate present in '+label+': '+stale);
}
console.log('PASS: '+items.length+' launcher entries, 32 destinations, legacy routing and historical route preservation.');
module.exports={inventory,expected};
