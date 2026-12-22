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
      `![${filename === 'README.md' ? 'HoloCard Effect 3D Pop-Out Demo' : 'HoloCard Effect 3D 破框演示'}](assets/holo-card-demo.gif)`,
    ]);
    assert.ok(!hero.includes('finishes-preview.png'));
    assert.match(readme, /\[CuteDeck\]\(https:\/\/cutedeck\.app\/\)/);
  });
}

for (const [filename, cta, language, demo] of [
  ['README.md', 'Try CuteDeck', '[简体中文](README.zh-CN.md)', 'Interactive Demo'],
  ['README.zh-CN.md', '体验 CuteDeck', '[English](README.md)', '在线交互 Demo'],
]) {
  test(`${filename} exposes CuteDeck attribution and the first navigation link above the hero`, () => {
    const readme = readFileSync(new URL(`../${filename}`, import.meta.url), 'utf8');
    const blocks = readme.split('\n\n');
    assert.equal(blocks[0], '# HoloCard Effect');
    assert.ok(blocks[1].includes('**[CuteDeck](https://cutedeck.app/)**'));
    assert.ok(!blocks[1].includes('—'));
    assert.deepEqual(blocks[2].split(' · '), [
      `[**${cta}**](https://cutedeck.app/)`,
      `[${demo}](https://th0t3p.github.io/holo-card-effect/)`,
      language,
      '[MIT](LICENSE)',
    ]);
    assert.match(blocks[3], /^!\[.+\]\(assets\/holo-card-demo\.gif\)$/);
  });
}
