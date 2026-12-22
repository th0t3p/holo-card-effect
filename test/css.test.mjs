import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
test('3D root remains ungrouped to preserve child Z depth',()=>{const css=readFileSync(new URL('../src/style.css',import.meta.url),'utf8');const dom=new JSDOM(`<style>${css}</style><div class="holo-card"></div>`);const root=dom.window.getComputedStyle(dom.window.document.querySelector('div'));assert.equal(root.transformStyle,'preserve-3d');assert.equal(root.overflow,'visible');assert.notEqual(root.isolation,'isolate');assert.ok(!root.filter || root.filter==='none');dom.window.close();});
