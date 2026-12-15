// Rendering: coloured ASCII map, quest/gear panel, log, title & outcome screens.
import {W,H,GEAR} from './world.js';
const TILE={
 '#':['#8fa3bf','#16202f'],'T':['#3fae6a','#0a1a12'],'.':['#5b6b7f','#0b1119'],
 ',':['#7fae5a','#0d170e'],'~':['#4db8e8','#0a2030'],'*':['#cfeaff','#122636'],
 ':':['#0a0a12','#050508'],'=':['#d8a860','#241a0c'],'%':['#b08968','#1d140c'],
 '+':['#ffd75e','#2a2108'],'<':['#7dff8a','#0c2412'],'^':['#e8f4ff','#1a2a3d'],
};
const FOE_COL={wolf:'#ffb35c',cultist:'#c792ff',golem:'#d8dee9',wraith:'#8ef2ff',beast:'#ff5252'};
export function draw(ctx,g,time){
  ctx.save();ctx.fillStyle='#070b12';ctx.fillRect(0,0,1280,900);
  if(g.shake>0){ctx.translate((Math.random()-.5)*g.shake*14,(Math.random()-.5)*g.shake*14);g.shake*=.82;if(g.shake<.02)g.shake=0}
  // header
  ctx.fillStyle='#ffd75e';ctx.font='bold 30px ui-monospace,monospace';
  ctx.fillText('⛰ WHEN THE MOUNTAIN CALLS',24,42);
  ctx.fillStyle='#9fb4cc';ctx.font='16px ui-monospace,monospace';
  ctx.fillText('an ASCII roguelike · seed "'+g.seed+'" · ?seed=YOURS for a new pass',24,66);
  drawMap(ctx,g,time);drawPanel(ctx,g);drawLog(ctx,g);
  if(g.state==='title')drawTitle(ctx,g);
  if(g.state==='over')drawOutcome(ctx,g);
  ctx.restore();
}
function drawMap(ctx,g,time){
  const ox=24,oy=84,cw=18.6,ch=22;
  ctx.fillStyle='#0b1119';ctx.fillRect(ox-6,oy-6,W*cw+12,H*ch+12);
  ctx.strokeStyle='#2b3c55';ctx.strokeRect(ox-6,oy-6,W*cw+12,H*ch+12);
  const tele=new Set();
  for(const f of g.reg.foes)if(f.telegraph)for(const t of f.telegraph)tele.add(t.x+','+t.y);
  ctx.font='bold 19px ui-monospace,monospace';ctx.textAlign='center';
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const vis=g.visible(x,y),key=x+','+y;
    if(vis)g.reg.explored.add(key);
    const t=g.reg.grid[y][x],[fg,bg]=TILE[t]||TILE['.'];
    const px=ox+x*cw,py=oy+y*ch;
    ctx.fillStyle=tele.has(key)?'rgba(255,60,60,.45)':bg;
    ctx.fillRect(px,py,cw,ch);
    ctx.globalAlpha=vis?1:(g.reg.explored.has(key)?.38:.16);ctx.fillStyle=fg;
    ctx.fillText(t==='.'?'·':t,px+cw/2,py+17);ctx.globalAlpha=1;
    if(tele.has(key)&&vis){ctx.fillStyle='#ffdddd';ctx.fillText('!',px+cw/2,py+17)}
  }
  // objective
  const o=g.reg.objective;
  if(o&&!g.objectiveDone&&g.visible(o.x,o.y)){
    ctx.fillStyle='#ffe95e';ctx.shadowColor='#ffe95e';ctx.shadowBlur=14;
    ctx.fillText(o.ch,ox+o.x*cw+cw/2,oy+o.y*ch+17);ctx.shadowBlur=0;}
  // items
  const items=Array.isArray(g.reg.item)?g.reg.item:(g.reg.item?[g.reg.item]:[]);
  for(const it of items)if(it&&!it.taken&&g.visible(it.x,it.y)){
    ctx.fillStyle='#ffd75e';ctx.shadowColor='#ffd75e';ctx.shadowBlur=10;
    ctx.fillText(GEAR[it.kind].ch,ox+it.x*cw+cw/2,oy+it.y*ch+17);ctx.shadowBlur=0;}
  // foes with hp pips
  for(const f of g.reg.foes){if(f.hp<=0||!g.visible(f.x,f.y))continue;
    ctx.fillStyle=FOE_COL[f.kind];ctx.shadowColor=FOE_COL[f.kind];ctx.shadowBlur=8;
    ctx.fillText(f.ch,ox+f.x*cw+cw/2,oy+f.y*ch+17);ctx.shadowBlur=0;
    ctx.fillStyle='#ff6b6b';ctx.fillRect(ox+f.x*cw+2,oy+f.y*ch+ch-3,(cw-4)*Math.max(0,f.hp)/f.maxhp,2);}
  // player
  const bob=Math.sin(time/280)*1.2;
  ctx.fillStyle='#ffffff';ctx.shadowColor='#7dff8a';ctx.shadowBlur=16;
  ctx.font='bold 22px ui-monospace,monospace';
  ctx.fillText('@',ox+g.px*cw+cw/2,oy+g.py*ch+18+bob);ctx.shadowBlur=0;
  // fx floaters
  ctx.font='bold 16px ui-monospace,monospace';
  g.fx=g.fx.filter(f=>f.ttl>0);
  for(const f of g.fx){f.ttl--;ctx.fillStyle=f.col;ctx.globalAlpha=Math.min(1,f.ttl/8);
    ctx.fillText(f.ch,ox+f.x*cw+cw/2,oy+f.y*ch+4-(16-f.ttl));ctx.globalAlpha=1}
  // storm on the changed return
  if(g.returning){ctx.fillStyle='rgba(190,220,255,.75)';ctx.font='15px ui-monospace,monospace';
    for(let i=0;i<70;i++){const sx=(i*173+time/6)%(W*cw),sy=(i*97+time/3)%(H*ch);
      ctx.fillText('*',ox+sx,oy+sy)}}
  ctx.textAlign='left';
}
function bar(ctx,x,y,w,frac,col){ctx.fillStyle='#1c2838';ctx.fillRect(x,y,w,14);
  ctx.fillStyle=col;ctx.fillRect(x,y,w*Math.max(0,Math.min(1,frac)),14);
  ctx.strokeStyle='#3a4f6e';ctx.strokeRect(x,y,w,14)}
function drawPanel(ctx,g){
  const x=902;let y=96;
  ctx.fillStyle='#0e1622';ctx.fillRect(x-10,78,364,540);
  ctx.strokeStyle='#2b3c55';ctx.strokeRect(x-10,78,364,540);
  ctx.font='bold 19px ui-monospace,monospace';ctx.fillStyle='#ffd75e';
  ctx.fillText('REGION '+(g.region+1)+' / 9',x,y);y+=24;
  ctx.fillStyle='#e8eef7';ctx.fillText(g.reg.def.name,x,y);y+=30;
  ctx.font='16px ui-monospace,monospace';ctx.fillStyle='#9fb4cc';
  ctx.fillText('Seed: '+g.seed+'   Turn: '+g.turn,x,y);y+=26;
  ctx.fillStyle=g.hp<=6?'#ff6b6b':'#7dff8a';ctx.font='bold 18px ui-monospace,monospace';
  ctx.fillText('HP '+Math.max(0,g.hp)+' / '+g.maxhp,x,y);
  bar(ctx,x+130,y-14,190,g.hp/g.maxhp,g.hp<=6?'#ff5252':'#3fae6a');y+=34;
  ctx.fillStyle='#e8eef7';ctx.font='16px ui-monospace,monospace';
  ctx.fillText('Score '+g.score+'   Kills '+g.kills,x,y);y+=32;
  ctx.fillStyle='#ffd75e';ctx.font='bold 17px ui-monospace,monospace';
  ctx.fillText('QUEST: '+g.quest.title,x,y);y+=22;
  ctx.fillStyle='#c9d6e8';ctx.font='14.5px ui-monospace,monospace';
  y=wrap(ctx,(g.objectiveDone?'✓ Done — return WEST to Pine Gate (region 1) and leave by <.':g.quest.clue),x,y,340,19);y+=8;
  ctx.fillStyle='#ffd75e';ctx.font='bold 17px ui-monospace,monospace';
  ctx.fillText('GEAR (decisions live here)',x,y);y+=24;
  ctx.font='15px ui-monospace,monospace';
  if(g.gear.size===0){ctx.fillStyle='#7c8ea6';ctx.fillText('— empty hands —',x,y);y+=21}
  for(const k of g.gear){ctx.fillStyle='#ffd75e';
    ctx.fillText(GEAR[k].ch+' '+GEAR[k].name,x,y);
    ctx.fillStyle='#9fb4cc';ctx.fillText(GEAR[k].desc,x+18,y+17);y+=38}
  ctx.fillStyle='#e8eef7';
  ctx.fillText('[1] Potions: '+g.potions+'    [2] Bombs: '+g.bombs,x,y);y+=30;
  ctx.fillStyle='#ffd75e';ctx.font='bold 17px ui-monospace,monospace';
  ctx.fillText('TACTICS',x,y);y+=22;ctx.font='14.5px ui-monospace,monospace';ctx.fillStyle='#c9d6e8';
  y=wrap(ctx,'Red ! tiles = telegraphed strikes. Step off them, flank golems, break cultist lines, bell wolves, bomb crowds.',x,y,340,19);y+=6;
  if(g.returning){ctx.fillStyle='#8ef2ff';ctx.font='bold 16px ui-monospace,monospace';
    y=wrap(ctx,'❄ THE PASS HAS CHANGED — storm, wraiths, snow. Get home.',x,y,340,20)}
}
function wrap(ctx,text,x,y,maxw,lh){
  const words=text.split(' ');let line='';
  for(const w of words){if(ctx.measureText(line+w).width>maxw){ctx.fillText(line,x,y);y+=lh;line=''}
    line+=w+' '}
  if(line)ctx.fillText(line,x,y);return y+lh;
}
function drawLog(ctx,g){
  const y0=640;ctx.fillStyle='#0e1622';ctx.fillRect(18,y0,1244,238);
  ctx.strokeStyle='#2b3c55';ctx.strokeRect(18,y0,1244,238);
  ctx.font='16px ui-monospace,monospace';
  const lines=g.log.slice(-9);
  lines.forEach((m,i)=>{ctx.fillStyle=i===lines.length-1?'#ffffff':'#93a7bf';
    ctx.fillText((i===lines.length-1?'› ':'  ')+m.slice(0,118),34,y0+34+i*23)});
  ctx.fillStyle='#62748e';ctx.font='14px ui-monospace,monospace';
  ctx.fillText('Arrows/WASD/hjkl move · bump = attack · [1] potion [2] bomb [3] bell · . wait · R new run · original ASCII art & code, no assets',34,y0+224);
}
function overlay(ctx,title,lines,col){
  ctx.fillStyle='rgba(4,8,14,.82)';ctx.fillRect(0,0,1280,900);
  ctx.textAlign='center';ctx.fillStyle=col;ctx.font='bold 52px ui-monospace,monospace';
  ctx.shadowColor=col;ctx.shadowBlur=22;ctx.fillText(title,640,300);ctx.shadowBlur=0;
  ctx.fillStyle='#e8eef7';ctx.font='21px ui-monospace,monospace';
  lines.forEach((l,i)=>ctx.fillText(l,640,362+i*34));ctx.textAlign='left';
}
function drawTitle(ctx,g){
  overlay(ctx,'WHEN THE MOUNTAIN CALLS',[
    '      /\\        /\\  /\\      /\\',
    '     /  \\  /\\  /  \\/  \\    /  \\     @  ← you',
    '    / /\\ \\/  \\/ /\\    /\\  / /\\ \\',
    'Nine seeded regions. One quest. Gear opens the way.',
    'Quest: '+g.quest.title+'   ·   Seed: '+g.seed,
    'Death ends the run. The pass changes behind you.',
    '','Press ENTER or any movement key to climb.'],'#ffd75e');
}
function drawOutcome(ctx,g){
  const o=g.outcome;
  overlay(ctx,o.won?'🏔 THE PASS IS CROSSED':'☠ THE MOUNTAIN KEEPS YOU',[
    o.text,'',
    'Quest: '+g.quest.title+'   ·   Seed: '+g.seed,
    'Turns: '+g.turn+'   Kills: '+g.kills+'   Score: '+g.score,
    'Gear carried: '+([...g.gear].map(k=>GEAR[k].name).join(', ')||'none'),
    '','Press R for a new run (same seed) · change ?seed= for a new pass.'],
    o.won?'#7dff8a':'#ff6b6b');
}
