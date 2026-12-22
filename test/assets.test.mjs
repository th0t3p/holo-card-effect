import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

test('README hero preserves the approved orange tabby GIF bytes and looping format', () => {
  const gif = readFileSync(new URL('../assets/holo-card-demo.gif', import.meta.url));
  assert.equal(gif.length, 3909183);
  assert.equal(createHash('sha256').update(gif).digest('hex'), '34a4359a1b62e6cc375743d714fbe8e05e8a8ea1a15e6ceeb3d308840113abf1');
  assert.equal(gif.subarray(0, 6).toString(), 'GIF89a');
  assert.ok(gif.includes(Buffer.from('NETSCAPE2.0\x03\x01\x00\x00', 'binary')), 'Preview must loop forever');
  assert.equal(gif.at(-1), 0x3b, 'GIF trailer must be intact');
});

for (const filename of ['README.md', 'README.zh-CN.md']) {
  test(`${filename} presents only the approved hero and retains CuteDeck attribution`, () => {
    const readme = readFileSync(new URL(`../${filename}`, import.meta.url), 'utf8');
    assert.ok(readme.startsWith('# HoloCard Effect\n'));
    const hero = readme.split(/^## /m)[0];
    assert.deepEqual([...hero.matchAll(/!\[[^\]]*\]\([^)]+\)/g)].map(match => match[0]), [
      '![HoloCard Effect 3D Pop-Out Demo](assets/holo-card-demo.gif)',
    ]);
    assert.ok(!hero.includes('finishes-preview.png'));
    assert.match(readme, /\[CuteDeck\]\(https:\/\/cutedeck\.app\/\)/);
  });
}
