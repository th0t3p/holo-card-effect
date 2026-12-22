import {attachHoloCard} from './core.410e6d711d.js';
const cards=[...document.querySelectorAll('.collectible')];
const controls=Object.fromEntries(['finish','frame','tilt','gloss','pop'].map(id=>[id,document.getElementById(id)]));
let mounts=cards.map(card=>attachHoloCard(card,{finish:card.dataset.finish,frame:card.dataset.finish==='gold-foil'?'gold-trimmed':'classic-bevel',maxTilt:22,gloss:.8,popDepth:card.dataset.cat==='milk'?36:32}));
const milk=document.querySelector('.hero-milk .collectible');
function code(){return `import { attachHoloCard } from 'holo-card-effect';\nimport 'holo-card-effect/style.css';\nconst card = attachHoloCard(element, { finish: '${controls.finish.value}',\n  frame: '${controls.frame.value}', maxTilt: ${controls.tilt.value}, gloss: ${(controls.gloss.value/100).toFixed(2)}, popOut: ${controls.pop.checked}, popDepth: 36 });\n// Inside element: <img data-holo-pop src="cat.webp" alt="Cat" />\n// On unmount: card.destroy();`;}
function render(){document.getElementById('code').textContent=code();document.getElementById('tilt-value').textContent=`${controls.tilt.value}°`;document.getElementById('gloss-value').textContent=`${controls.gloss.value}%`;}
Object.values(controls).forEach(control=>control.addEventListener('input',()=>{const i=cards.indexOf(milk);mounts[i].destroy();mounts[i]=attachHoloCard(milk,{finish:controls.finish.value,frame:controls.frame.value,maxTilt:Number(controls.tilt.value),gloss:controls.gloss.value/100,popOut:controls.pop.checked,popDepth:36});render();}));
document.getElementById('copy').addEventListener('click',async()=>{const status=document.getElementById('copy-status');try{await navigator.clipboard.writeText(code());status.textContent='Copied';}catch{status.textContent='Select the snippet to copy manually';}});
window.addEventListener('pagehide',e=>{if(!e.persisted)mounts.forEach(m=>m.destroy());});render();
