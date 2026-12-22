import {test} from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToString} from 'react-dom/server';
import {HoloCard} from '../dist/react.js';
test('React adapter is SSR safe and preserves DOM props',()=>{const html=renderToString(React.createElement(HoloCard,{finish:'gold-foil',maxTilt:9,popOut:false,popDepth:36,className:'custom','aria-label':'Card'},'Hello'));assert.match(html,/class="custom"/);assert.match(html,/aria-label="Card"/);assert.match(html,/Hello/);assert.doesNotMatch(html,/maxTilt|finish=|popOut|popDepth/);});
