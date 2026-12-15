// Game state and turn logic: tactical encounters, gear gates, the changed return.
import {W,H,REGIONS,GEAR,genRegion,questForSeed,makeFoe} from './world.js';
import {Rng} from './rng.js';

export class Game{
  constructor(seed){
    this.seed=seed;this.quest=questForSeed(seed);
    this.regions=REGIONS.map((_,i)=>genRegion(seed,i,this.quest));
    this.region=0;this.px=2;this.py=12;
    this.hp=20;this.maxhp=20;this.gear=new Set();this.potions=1;this.bombs=0;
    this.turn=0;this.kills=0;this.score=0;this.state='title';
    this.objectiveDone=false;this.returning=false;this.outcome=null;
    this.log=[];this.fx=[];this.shake=0;this.flash=null;
    this.say('The mountain calls. Quest: '+this.quest.title+'.');
    this.say(this.quest.clue);
    this.say('Move: arrows / WASD / hjkl. Bump foes to fight. [1] potion [2] bomb [3] bell [. ] wait.');
  }
  get reg(){return this.regions[this.region]}
  say(m){this.log.push(m);if(this.log.length>40)this.log.shift()}
  tile(x,y){if(x<0||y<0||x>=W||y>=H)return '#';return this.reg.grid[y][x]}
  foeAt(x,y){return this.reg.foes.find(f=>f.hp>0&&f.x===x&&f.y===y)}
  passable(x,y){
    const t=this.tile(x,y);
    if(t==='#'||t==='T'||t==='^')return false;
    if(t===':' )return false; // chasm void
    if(t==='=')return this.gear.has('rope');
    if(t==='%')return false; // rockfall: bomb it
    if(t==='~')return false;
    return true;
  }
  start(){if(this.state==='title'){this.state='play';this.say('Region 1/9 — Pine Gate. East (+), always east, until the summit.');}}
  move(dx,dy){
    if(this.state!=='play')return;
    const nx=this.px+dx,ny=this.py+dy,t=this.tile(nx,ny);
    const foe=this.foeAt(nx,ny);
    if(foe){this.attack(foe);this.checkObjective();if(this.state==='play')this.enemyTurn();return}
    if(t==='='&&!this.gear.has('rope')){this.say('A chasm. Without a rope, the bridge planks are a rumor. Find gear first.');return}
    if(t==='%' ){this.say('Rockfall blocks the way. A powder bomb [2] would clear it.');return}
    if(t===':' ){this.say('The chasm yawns. No footing there.');return}
    if(!this.passable(nx,ny)){this.say('Blocked.');return}
    this.px=nx;this.py=ny;this.turn++;
    // ice slide without frost boots: one extra tile, a real positioning choice
    if(t==='*'&&!this.gear.has('boots')&&this.passable(nx+dx,ny+dy)&&!this.foeAt(nx+dx,ny+dy)){
      this.px+=dx;this.py+=dy;this.say('Ice! You slide — Frost Boots would grip.');}
    this.pickup();this.checkExits();this.checkObjective();
    if(this.state==='play')this.enemyTurn();
  }
  pickup(){
    const items=Array.isArray(this.reg.item)?this.reg.item:(this.reg.item?[this.reg.item]:[]);
    for(const it of items){if(it&&!it.taken&&it.x===this.px&&it.y===this.py){
      it.taken=true;
      if(it.kind==='potion'){this.potions++;this.say('Picked up a Red Potion [1].')}
      else if(it.kind==='bomb'){this.bombs+=2;this.say('Picked up Powder Bombs x2 [2] — blast rockfall and crowds.')}
      else{this.gear.add(it.kind);this.say('GEAR: '+GEAR[it.kind].name+' — '+GEAR[it.kind].desc+'.');}
      this.score+=25;this.fx.push({x:this.px,y:this.py,ch:'+',col:'#ffd75e',ttl:14});}}
  }
  checkExits(){
    if(this.px===W-1&&this.region<8){this.region++;this.px=1;this.py=12;
      this.say('Region '+(this.region+1)+'/9 — '+this.reg.def.name+'.'+(this.reg.def.dark?' Pitch dark: a lantern matters here.':''));
      if(this.returning)this.say('The storm has changed this place…');}
    else if(this.px===0&&this.region>0){this.region--;this.px=W-2;this.py=12;
      this.say('Back west: Region '+(this.region+1)+'/9 — '+this.reg.def.name+'.');}
    else if(this.px===0&&this.region===0){
      if(this.objectiveDone)this.finish(true,'You came down from the pass alive. Quest complete: '+this.quest.title+'.');
      else this.say('The way home. Not yet — the quest is unfinished.');}
  }
  checkObjective(){
    const o=this.reg.objective;if(!o||this.objectiveDone)return;
    if(Math.abs(this.px-o.x)+Math.abs(this.py-o.y)>1)return;
    if(this.quest.id==='relic'){this.objectiveDone=true;this.score+=300;
      this.say('You take the SUN RELIC ($). Now the hard part: return west to Pine Gate.');this.beginReturn();}
    else if(this.quest.id==='curse'){
      if(this.gear.has('ember')){this.objectiveDone=true;this.score+=300;
        this.say('The Ember Blade shatters the Curse Stone (&)! Return west — the pass is changing.');this.beginReturn();}
      else this.say('The Curse Stone (&) is cold as a grave. Only ember fire can break it.');}
    // beast quest completes by driving the beast off (see attack/bell)
  }
  beginReturn(){
    this.returning=true;
    // The pass changes behind you: storm, fallen pines, fresh wraiths, snow.
    const rng=new Rng(this.seed+':return');
    for(const r of this.regions){r.changed=true;
      for(let i=0;i<26;i++){const x=rng.int(2,W-3),y=rng.int(2,H-3);
        if(r.grid[y][x]==='.')r.grid[y][x]=rng.chance(.5)?'*':',';}
      if(r.idx<8)r.foes.push(makeFoe(rng.chance(.5)?'wraith':'wolf',rng.int(16,34),rng.int(3,H-4),r.idx));}
    this.say('⚠ THE PASS HAS CHANGED: storm snow, fallen pines, mist wraiths on the road home.');
  }
  attack(foe){
    this.turn++;
    let dmg=2+(this.gear.has('ember')?2:0);
    if(foe.kind==='golem'&&this.px<foe.x){dmg=Math.max(1,dmg-2);
      this.say('Its stone front turns your blow — flank a golem from the side or back!');}
    foe.hp-=dmg;this.shake=Math.max(this.shake,.25);
    this.fx.push({x:foe.x,y:foe.y,ch:'-'+dmg,col:'#ffdf6b',ttl:16});
    this.say('You hit the '+foe.name+' for '+dmg+'.');
    if(foe.hp<=0){this.kills++;this.score+=40;
      this.fx.push({x:foe.x,y:foe.y,ch:'✦',col:'#ff9d5c',ttl:20});
      this.say('The '+foe.name+' falls. (+40)');
      if(foe.kind==='beast'&&!this.objectiveDone){this.objectiveDone=true;this.score+=300;
        this.say('THE BEAST is driven from the pass! Return west to Pine Gate.');this.beginReturn();}
      if(foe.kind==='cultist'&&Math.random()<.5)this.potions++;}
  }
  useItem(n){
    if(this.state!=='play')return;
    if(n===1){if(this.potions<=0||this.hp>=this.maxhp){this.say('No potion needed / none left.');return}
      this.potions--;this.hp=Math.min(this.maxhp,this.hp+8);this.turn++;
      this.say('You drink. +8 HP.');this.fx.push({x:this.px,y:this.py,ch:'+8',col:'#7dff8a',ttl:16});}
    else if(n===2){if(this.bombs<=0){this.say('No bombs.');return}
      this.bombs--;this.turn++;this.shake=.7;
      for(let y=this.py-2;y<=this.py+2;y++)for(let x=this.px-2;x<=this.px+2;x++){
        if(this.tile(x,y)==='%')this.reg.grid[y][x]='.';
        const f=this.foeAt(x,y);if(f){f.hp-=6;this.fx.push({x,y,ch:'✸',col:'#ffb35c',ttl:18});
          if(f.hp<=0){this.kills++;this.score+=40;this.say('The blast fells the '+f.name+'.');}}}
      this.say('BOOM. Rock and foes scatter.');}
    else if(n===3){if(!this.gear.has('bell')){this.say('You carry no bell.');return}
      this.turn++;let moved=0;
      for(const f of this.reg.foes){if(f.hp<=0)continue;
        const d=Math.abs(f.x-this.px)+Math.abs(f.y-this.py);
        if(d<=5&&(f.kind==='wolf'||f.kind==='beast'||f.kind==='wraith')){
          const dx=Math.sign(f.x-this.px)||1;
          for(let s=0;s<3;s++)if(this.passable(f.x+dx,f.y)&&!this.foeAt(f.x+dx,f.y))f.x+=dx;
          moved++;if(f.kind==='beast'){f.hp-=3;this.say('The bell tolls — the Beast recoils (-3)!');}}}
      this.say(moved?'The Bronze Bell tolls: beasts scatter.':'The bell tolls. Nothing answers.');}
    this.checkObjective();if(this.state==='play')this.enemyTurn();
  }
  wait(){if(this.state!=='play')return;this.turn++;this.say('You wait, watching their intent.');this.enemyTurn()}
  hurt(dmg,src){
    if(this.gear.has('shield'))dmg=Math.max(1,dmg-1);
    this.hp-=dmg;this.shake=Math.max(this.shake,.45);
    this.fx.push({x:this.px,y:this.py,ch:'-'+dmg,col:'#ff6b6b',ttl:16});
    this.say(src+' hits you for '+dmg+'. HP '+Math.max(0,this.hp)+'/'+this.maxhp+'.');
    if(this.hp<=0)this.finish(false,'You died in '+this.reg.def.name+' (region '+(this.region+1)+'/9). Death ends the run — permadeath.');
  }
  enemyTurn(){
    for(const f of this.reg.foes){
      if(f.hp<=0||this.state!=='play')continue;
      const dx=this.px-f.x,dy=this.py-f.y,dist=Math.abs(dx)+Math.abs(dy);
      // telegraphed attacks resolve first: step out of the marked tiles to dodge
      if(f.telegraph){
        const hit=f.telegraph.some(t=>t.x===this.px&&t.y===this.py);
        this.fx.push({x:f.x,y:f.y,ch:'!',col:'#ff5252',ttl:10});
        if(hit)this.hurt(f.dmg,'The '+f.name);
        else this.say('You sidestep the '+f.name+'\'s telegraphed strike!');
        f.telegraph=null;f.cool=2;continue;}
      if(f.cool>0)f.cool--;
      if(dist===1){this.hurt(f.dmg,'The '+f.name);continue}
      // set up a telegraph: cultist line, golem slam, wolf lunge, beast charge
      if(f.cool===0&&dist<=6){
        if(f.kind==='cultist'&&(dx===0||dy===0)){f.telegraph=[];
          const sx=Math.sign(dx),sy=Math.sign(dy);
          for(let i=1;i<=5;i++)f.telegraph.push({x:f.x+sx*i,y:f.y+sy*i});
          this.say('⚠ Cultist charges a bolt — leave the marked line!');continue}
        if(f.kind==='golem'&&dist<=2){f.telegraph=[];
          for(let y=f.y-1;y<=f.y+1;y++)for(let x=f.x-1;x<=f.x+1;x++)f.telegraph.push({x,y});
          this.say('⚠ Golem raises both fists — clear the marked ring!');continue}
        if((f.kind==='wolf'||f.kind==='beast')&&dist>=2&&dist<=4&&(dx===0||dy===0)){
          f.telegraph=[{x:this.px,y:this.py},{x:this.px+Math.sign(dx),y:this.py+Math.sign(dy)}];
          this.say('⚠ The '+f.name+' crouches to lunge — move off the mark!');continue}}
      // move toward player (wolves twice, wraiths drift through mist)
      const steps=f.kind==='wolf'?2:1;
      for(let s=0;s<steps;s++){
        const mx=Math.sign(this.px-f.x),my=Math.sign(this.py-f.y);
        const tries=Math.abs(this.px-f.x)>Math.abs(this.py-f.y)?[[mx,0],[0,my]]:[[0,my],[mx,0]];
        for(const [ox,oy] of tries){const nx=f.x+ox,ny=f.y+oy;
          if(nx===this.px&&ny===this.py){this.hurt(f.dmg,'The '+f.name);break}
          if((this.passable(nx,ny)||f.kind==='wraith')&&!this.foeAt(nx,ny)&&this.tile(nx,ny)!=='#'){
            f.x=nx;f.y=ny;break}}}}
    this.score+=1;
  }
  finish(won,text){this.state='over';this.outcome={won,text};
    this.score+=won?500:0;this.say(text)}
  visible(x,y){
    const dark=this.reg.def.dark;
    const r=dark?(this.gear.has('lantern')?8:3):10;
    return Math.hypot(x-this.px,y-this.py)<=r;
  }
}
