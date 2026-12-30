const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=fs.existsSync(path.join(__dirname,'dist','studio.js'))?path.join(__dirname,'dist'):__dirname;
const S=require(path.join(root,'studio.js'));
assert.equal(S.families.length,3);assert.equal(S.themes.length,17);assert.equal(new Set(S.themes.map(t=>t.id)).size,17);
assert.deepEqual(S.families.map(f=>S.themes.filter(t=>t.family===f.id).length),[5,5,7]);
assert.equal(S.docks.length,7);assert.equal(S.motions.length,4);assert.equal(S.roles.length,3);
for(const t of S.themes){
 const pref=S.preset(t.id);assert(S.validateBundle(S.bundle(t.id,t.button,pref)));
 assert.equal(S.rolePages(pref.role).length,4);assert.equal(new Set(S.rolePages(pref.role)).size,4);
 assert.deepEqual(S.normalize(pref,t.id),pref);
 assert.equal(t.colors.length,3);
 assert(t.colors.every(x=>/^#[\da-f]{6}$/.test(x)));
}
assert.equal(S.normalize({motion:'malicious',eco:'true'},'glass').motion,'spring');
assert.equal(S.normalize({eco:'true'},'glass').eco,false);
assert(!S.validateBundle({appId:'banagar',kind:'appearance',schema:1}));
assert(!S.validateBundle({...S.bundle('aurora','glow',S.preset('aurora')),theme:'<script>'}));
assert(!S.validateBundle({...S.bundle('aurora','glow',S.preset('aurora')),settings:{...S.preset('aurora'),dock:'javascript:alert(1)'}}));
const app=fs.readFileSync(path.join(root,'app.js'),'utf8'),css=fs.readFileSync(path.join(root,'studio.css'),'utf8')+fs.readFileSync(path.join(root,'hub.css'),'utf8'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
for(const t of S.themes.filter(t=>!['daylight','ink','light','dark','soft','glass'].includes(t.id)))assert(css.includes('data-theme='+t.id),t.id);
for(const d of S.docks)assert(css.includes('data-dock='+d.id)||d.id==='pill',d.id);
assert(css.includes('prefers-reduced-motion'));assert(css.includes('data-eco=true'));
assert(app.includes('kasbi-ai.studio.v1'));assert(app.includes('kasbi-ai.workspace-registry.v2'));assert(app.includes('function studioImport()'));assert(app.includes('S.validateBundle(v)'));assert(app.includes('S.rolePages(studioPrefs.role)'));assert(app.includes('data-studio-preview'));
assert(html.includes('./studio.css')&&html.includes('./studio.js'));assert(sw.includes("'./studio.css'")&&sw.includes("'./studio.js'"));
console.log('Kasbi Studio: 17 packs, 3 families, 7 dock styles, 4 motion modes, 3 roles, safe JSON, PWA assets: PASS');
