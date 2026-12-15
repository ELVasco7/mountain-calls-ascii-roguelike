// Seeded RNG: the same seed always builds the same mountain pass.
export function hashSeed(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
export class Rng{
  constructor(seed){this.s=hashSeed(String(seed))||1}
  next(){this.s^=this.s<<13;this.s^=this.s>>>17;this.s^=this.s<<5;this.s>>>=0;return this.s/4294967296}
  int(a,b){return a+Math.floor(this.next()*(b-a+1))}
  pick(arr){return arr[Math.floor(this.next()*arr.length)]}
  chance(p){return this.next()<p}
}
