import {draw} from './forms.js';
const projects = [
  [
    "Checkout Replay",
    "checkout-replay",
    "Incident replay",
    "Two faults return the same HTTP 504. Replay a proposed repair and see whether checkout recovers within its latency budget.",
    "#ff9154"
  ],
  [
    "Ladder",
    "ladder",
    "Language-model evaluation",
    "One hundred people label the same sentence pair. Compare the vote split with predictions from a model’s answer, confidence scores, and hidden states.",
    "#b7a8ff"
  ],
  [
    "Source Margin",
    "source-margin",
    "Document verification",
    "Select a claim and read the PDF passage behind the verdict. Look up holdout claim C046 to see a correct percentage assigned to the wrong group.",
    "#7adeef"
  ],
  [
    "CoreLab",
    "corelab",
    "Research operations",
    "Book an instrument, refund its charge, and follow the money back to the research grant. The sandbox exposes the balances and requests for each step.",
    "#c7e880"
  ],
  [
    "BioSentinel",
    "biosentinel-exist-2026",
    "Published NLP research",
    "Six readers interpret the intent of a meme. Compare divided and unanimous panels in the companion to our bilingual EXIST 2026 study.",
    "#ffa3cd"
  ],
  [
    "Verdict",
    "verdict-rag",
    "Retrieval and verification",
    "Ask about an incident in a fictional company archive. Change a number in the answer and watch a rule checker and an inference model test the evidence.",
    "#ffdc7d"
  ]
];
const node = id => document.getElementById(id);
const model=node('model'), motion=node('motion'), nav=node('projects');
const preference=matchMedia('(prefers-reduced-motion: reduce)');
let selected=0, angle=0, tilt=0, moving=!preference.matches, dragging=false, frame=0, last=0;
function paint(){draw(model,selected,angle,tilt)}
function tick(now){
  frame=0;
  if(!moving || dragging || document.hidden)return;
  if(last)angle+=Math.min(now-last,80)*.00024;
  last=now;paint();frame=requestAnimationFrame(tick);
}
function sync(){
  cancelAnimationFrame(frame);last=0;
  motion.textContent=moving?'Pause rotation':'Play rotation';
  if(moving && !dragging && !document.hidden)frame=requestAnimationFrame(tick);
}
function select(id){
  selected=id;angle=0;tilt=0;
  const [title,slug,field,description,color]=projects[id];
  node('title').textContent=title;node('field').textContent=field.toUpperCase();node('description').textContent=description;
  node('source').href='https://github.com/chandrumunisamy/'+slug;node('demo').href='https://chandrumunisamy.github.io/'+slug+'/';
  document.documentElement.style.setProperty('--accent',color);
  for(const [i,button] of [...nav.children].entries())button.setAttribute('aria-pressed',String(i===id));
  paint();
}
projects.forEach(([title,slug],i)=>{
  const button=document.createElement('button'),canvas=document.createElement('canvas');
  button.type='button';button.className='tile';canvas.width=220;canvas.height=144;canvas.setAttribute('aria-hidden','true');
  draw(canvas,i,.1);button.append(canvas,document.createTextNode(title));button.onclick=()=>{history.replaceState(null,'','#'+slug);select(i)};
  nav.append(button);
});
let prevX=0,prevY=0;
model.onpointerdown=e=>{model.setPointerCapture(e.pointerId);dragging=true;prevX=e.clientX;prevY=e.clientY;sync()};
model.onpointermove=e=>{if(!dragging)return;angle+=(e.clientX-prevX)*.014;tilt=Math.max(-1.2,Math.min(1.2,tilt+(e.clientY-prevY)*.009));prevX=e.clientX;prevY=e.clientY;paint()};
model.onlostpointercapture=()=>{dragging=false;sync()};
model.onkeydown=e=>{if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();angle+=(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)*.14;tilt=Math.max(-1.2,Math.min(1.2,tilt+(e.key==='ArrowUp'?-.14:e.key==='ArrowDown'?.14:0)));paint()};
motion.onclick=()=>{moving=!moving;sync()};
preference.addEventListener('change',()=>{moving=!preference.matches;sync()});
document.addEventListener('visibilitychange',sync);
function fromHash(){select(Math.max(0,projects.findIndex(p=>p[1]===location.hash.slice(1))))}
window.addEventListener('hashchange',fromHash);fromHash();sync();
