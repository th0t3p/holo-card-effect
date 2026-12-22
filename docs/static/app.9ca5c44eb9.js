import {attachHoloCard} from './core.76ed60e2d3.js';
const cards=[...document.querySelectorAll('.collectible')];
const controls=Object.fromEntries(['finish','frame','tilt','gloss'].map(id=>[id,document.getElementById(id)]));
let mounts=cards.map((card,i)=>attachHoloCard(card,{finish:card.dataset.finish,frame:i===1?'gold-trimmed':'classic-bevel'}));
function code(){return `import { attachHoloCard } from 'holo-card-effect';\nimport 'holo-card-effect/style.css';\nconst card = attachHoloCard(element, { finish: '${controls.finish.value}',\n  frame: '${controls.frame.value}', maxTilt: ${controls.tilt.value}, gloss: ${(controls.gloss.value/100).toFixed(2)} });\n// On unmount: card.destroy();`;}
function render(){document.getElementById('code').textContent=code();document.getElementById('tilt-value').textContent=`${controls.tilt.value}°`;document.getElementById('gloss-value').textContent=`${controls.gloss.value}%`;}
Object.values(controls).forEach(control=>control.addEventListener('input',()=>{mounts[0].destroy();mounts[0]=attachHoloCard(cards[0],{finish:controls.finish.value,frame:controls.frame.value,maxTilt:Number(controls.tilt.value),gloss:controls.gloss.value/100});render();}));
document.getElementById('copy').addEventListener('click',async()=>{const status=document.getElementById('copy-status');try{await navigator.clipboard.writeText(code());status.textContent='Copied';}catch{status.textContent='Select the snippet to copy manually';}});
window.addEventListener('pagehide',()=>mounts.forEach(m=>m.destroy()));render();
