// World generation: nine connected regions of one seeded mountain pass.
import {Rng} from './rng.js';
export const W=46,H=24;
export const REGIONS=[
 {name:'Pine Gate',theme:'forest',item:'rope',foes:['wolf']},
 {name:'Wolf Hollow',theme:'forest',item:'lantern',foes:['wolf','wolf']},
 {name:'Chasm of Bells',theme:'chasm',item:'bell',foes:['wolf','cultist'],gate:'chasm'},
 {name:'Darkroot Cave',theme:'cave',item:'ember',foes:['wraith','cultist'],dark:true},
 {name:'Frozen Tarn',theme:'ice',item:'bomb',foes:['wolf','golem'],gate:'ice'},
 {name:'Rockfall Shrine',theme:'rock',item:'shield',foes:['golem','cultist'],gate:'rock'},
 {name:'Cultist Steps',theme:'steps',item:'potion',foes:['cultist','cultist','wraith']},
 {name:'Beastwood',theme:'forest',item:'potion',foes:['wolf','golem','wraith']},
 {name:'Summit Shrine',theme:'summit',item:null,foes:['golem','cultist']},
];
export const GEAR={
 rope:{ch:'/',name:'Climbing Rope',desc:'cross chasms'},
 lantern:{ch:'(',name:'Storm Lantern',desc:'see in dark caves'},
 bell:{ch:'b',name:'Bronze Bell',desc:'[3] drive beasts back'},
 ember:{ch:'/',name:'Ember Blade',desc:'+2 dmg, burns curse'},
 bomb:{ch:'*',name:'Powder Bomb',desc:'[2] blast rock & foes'},
 shield:{ch:']',name:'Pine Shield',desc:'-1 damage taken'},
 potion:{ch:'!',name:'Red Potion',desc:'[1] heal 8'},
 boots:{ch:'{',name:'Frost Boots',desc:'grip on ice'},
};
const QUESTS=[
 {id:'relic',title:'RECOVER THE RELIC',clue:'True clue: the Sun Relic ($) waits in the Summit Shrine (region 9). Take it, then return west to Pine Gate.'},
 {id:'curse',title:'BREAK THE CURSE',clue:'True clue: the Curse Stone (&) binds the summit. Only the Ember Blade from Darkroot Cave can shatter it.'},
 {id:'beast',title:'DRIVE OUT THE BEAST',clue:'True clue: the Beast (B) dens at the summit. The Bronze Bell and fire drive it from the pass.'},
];
export function questForSeed(seed){const r=new Rng(seed+':quest');return QUESTS[r.int(0,2)]}

function blank(theme){const g=[];for(let y=0;y<H;y++){g.push([]);for(let x=0;x<W;x++){
  let t='.';
  if(x===0||y===0||x===W-1||y===H-1)t='#';
  g[y].push(t)}}return g}

export function genRegion(seed,idx,quest){
  const def=REGIONS[idx],rng=new Rng(seed+':region'+idx),g=blank(def.theme);
  // scatter themed terrain
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    const r=rng.next();
    if(def.theme==='forest')g[y][x]=r<.16?'T':r<.24?',':r<.27?'#':'.';
    else if(def.theme==='cave')g[y][x]=r<.22?'#':r<.27?'%':'.';
    else if(def.theme==='ice')g[y][x]=r<.55?'*':r<.62?'~':r<.68?'T':'.';
    else if(def.theme==='summit')g[y][x]=r<.18?'^':r<.30?'*':r<.36?'#':'.';
    else if(def.theme==='chasm')g[y][x]=r<.10?'T':r<.16?'#':'.';
    else g[y][x]=r<.14?'#':r<.20?'%':r<.26?',':'.';
  }
  // guaranteed winding path west -> east at mid height
  let py=12;const path=[];
  for(let x=1;x<W-1;x++){path.push([x,py]);g[py][x]='.';
    if(rng.chance(.35))py=Math.max(3,Math.min(H-4,py+rng.int(-1,1)))}
  // gate column the gear must open
  if(def.gate){const gx=30;for(let y=1;y<H-1;y++){
    g[y][gx]=def.gate==='chasm'?':':def.gate==='ice'?'*':'%';}
    const gy=path.find(p=>p[0]===gx)[1];
    g[gy][gx]=def.gate==='chasm'?'=':def.gate==='ice'?'*':'%';
    g[gy-1][gx]=def.gate==='chasm'?':':g[gy-1][gx];}
  // shrine in region 9
  let objective=null;
  if(idx===8){for(let y=8;y<=16;y++)for(let x=34;x<=42;x++)g[y][x]='.';
    for(let x=34;x<=42;x++){g[8][x]='#';g[16][x]='#'}
    g[12][34]='.';objective={x:40,y:12,
      ch:quest.id==='relic'?'$':quest.id==='curse'?'&':'B'};}
  g[12][0]=idx===0?'<':'+'; g[12][W-1]=idx===8?'#':'+';
  g[12][1]='.';g[12][W-2]='.';
  // item west of any gate so the pass is always solvable in order
  let item=null;
  if(def.item){let x=rng.int(6,20),y=rng.int(3,H-4);
    while(g[y][x]!=='.'&&g[y][x]!==','){x=rng.int(6,20);y=rng.int(3,H-4)}
    item={x,y,kind:def.item};}
  if(idx===3){ // frost boots beside the ember blade, before the ice
    let x=rng.int(6,18),y=rng.int(3,H-4);
    while(g[y][x]!=='.'){x=rng.int(6,18);y=rng.int(3,H-4)}
    item=[item,{x,y,kind:'boots'}];}
  const foes=[];
  for(const kind of def.foes){let x=rng.int(14,W-4),y=rng.int(2,H-3),tries=0;
    while((g[y][x]==='#'||g[y][x]==='T'||g[y][x]===':'||Math.abs(x-2)+Math.abs(y-12)<8)&&tries++<80){
      x=rng.int(14,W-4);y=rng.int(2,H-3)}
    foes.push(makeFoe(kind,x,y,idx));}
  if(idx===8&&quest.id==='beast')foes.push(makeFoe('beast',38,12,8));
  return {idx,def,grid:g,item,foes,objective,explored:new Set(),changed:false};
}
export function makeFoe(kind,x,y,region){
  const base={wolf:{ch:'w',name:'Pass Wolf',hp:5,dmg:2,speed:2},
    cultist:{ch:'c',name:'Ash Cultist',hp:6,dmg:2,speed:1},
    golem:{ch:'G',name:'Stone Golem',hp:14,dmg:4,speed:1},
    wraith:{ch:'W',name:'Mist Wraith',hp:7,dmg:3,speed:1},
    beast:{ch:'B',name:'THE BEAST',hp:22,dmg:4,speed:1}}[kind];
  return {kind,x,y,hp:base.hp+Math.floor(region/3),maxhp:base.hp+Math.floor(region/3),
    dmg:base.dmg,ch:base.ch,name:base.name,telegraph:null,cool:0};
}
