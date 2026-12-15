// Boot, keyboard input, sound, and deterministic screenshot staging (?shot=1..4).
import {Game} from './game.js';
import {draw} from './render.js';
const params=new URLSearchParams(location.search);
const seed=params.get('seed')||'MOUNTAIN';
let game=new Game(seed);
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
let audio=null;
function blip(freq,dur=.07,type='square',vol=.05){
  try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();
    const o=audio.createOscillator(),gn=audio.createGain();
    o.type=type;o.frequency.value=freq;gn.gain.value=vol;
    gn.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+dur);
    o.connect(gn).connect(audio.destination);o.start();o.stop(audio.currentTime+dur);}catch(e){}
}
function stageShot(n){
  game.start();
  if(n===1){game.state='title';return}
  game.gear=new Set(['rope','lantern','bell','ember']);game.potions=2;game.bombs=1;
  if(n===2){ // ordinary encounter: telegraphs + a real choice
    game.region=2;game.px=20;game.py=12;game.hp=16;game.turn=84;game.score=210;game.kills=3;
    const f=game.reg.foes;
    if(f[0]){f[0].x=24;f[0].y=12;f[0].telegraph=[{x:20,y:12},{x:19,y:12}]}
    if(f[1]){f[1].x=20;f[1].y=7;f[1].telegraph=[8,9,10,11,12].map(y=>({x:20,y}))}
    game.say('⚠ Wolf crouches to lunge AND the cultist charges a bolt down your column.');
    game.say('Choice: step diagonal off both marks, bell [3] the wolf, or bomb [2] the pair?');
  }else if(n===3){ // the changed return
    game.objectiveDone=true;game.beginReturn();
    game.region=5;game.px=26;game.py=12;game.hp=11;game.turn=212;game.score=640;game.kills=7;
    game.gear.add('shield');
    game.say('❄ THE PASS HAS CHANGED: storm snow, fallen pines, mist wraiths on the road home.');
    game.say('Quest done. Return WEST through all nine regions to Pine Gate.');
  }else if(n===4){ // run outcome
    game.objectiveDone=true;game.region=0;game.px=2;game.py=12;
    game.turn=268;game.kills=9;game.score=1180;game.gear.add('shield');
    game.finish(true,'You came down from the pass alive. Quest complete: '+game.quest.title+'.');
  }
}
const shot=parseInt(params.get('shot')||'0',10);
if(shot>=1&&shot<=4)stageShot(shot);
window.__game=game; // for automated tests
const DIRS={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],
  KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0],
  KeyK:[0,-1],KeyJ:[0,1],KeyH:[-1,0],KeyL:[1,0],
  KeyY:[-1,-1],KeyU:[1,-1],KeyB:[-1,1],KeyN:[1,1],
  Numpad8:[0,-1],Numpad2:[0,1],Numpad4:[-1,0],Numpad6:[1,0],
  Numpad7:[-1,-1],Numpad9:[1,-1],Numpad1:[-1,1],Numpad3:[1,1]};
addEventListener('keydown',e=>{
  if(DIRS[e.code]||['Space','Period','Enter'].includes(e.code))e.preventDefault();
  if(e.code==='KeyR'){game=new Game(seed);window.__game=game;blip(330);return}
  if(game.state==='title'){game.start();blip(523,.1,'triangle',.07);return}
  const before=game.hp;
  if(DIRS[e.code]){game.move(...DIRS[e.code]);blip(196,.04,'square',.025)}
  else if(e.code==='Digit1'){game.useItem(1);blip(660,.12,'sine',.06)}
  else if(e.code==='Digit2'){game.useItem(2);blip(90,.25,'sawtooth',.09)}
  else if(e.code==='Digit3'){game.useItem(3);blip(880,.3,'sine',.07)}
  else if(e.code==='Period'||e.code==='Space')game.wait();
  if(game.hp<before)blip(140,.15,'sawtooth',.07);
});
canvas.focus();
(function loop(t){draw(ctx,game,t||0);requestAnimationFrame(loop)})(0);
