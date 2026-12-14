import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('static document restricts execution, connections, and referrers',()=>{
 const html=read('dist/index.html');
 for(const rule of ["connect-src 'none'","script-src 'self'","object-src 'none'","base-uri 'none'","form-action 'none'","worker-src 'none'"]) assert.ok(html.includes(rule));
 assert.ok(html.includes('name="referrer" content="no-referrer"'));
 assert.doesNotMatch(html,/<script[^>]*src="https?:/);
 assert.doesNotMatch(html,/\son\w+\s*=/i);
});
