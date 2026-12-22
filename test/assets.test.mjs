import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('README hero GIF stays within the 2.5MB looping-preview budget',()=>{const gif=readFileSync(new URL('../assets/holo-card-demo.gif',import.meta.url));assert.ok(gif.length<=2_500_000,`Hero GIF is ${gif.length} bytes; maximum is 2,500,000`);assert.equal(gif.subarray(0,6).toString(),'GIF89a');assert.ok(gif.includes(Buffer.from('NETSCAPE2.0\x03\x01\x00\x00','binary')),'Preview must loop forever');assert.equal(gif.at(-1),0x3b,'GIF trailer must be intact');});
