const snd=(()=>{let a,out,on=true,nb,beat=0;
  // a saloon upright: every footstep is a note, and the height of the ink picks which
  const CH=[[0,4,7,9,12,16,19,21,24],[-3,1,4,7,9,13,16,19,21],[2,6,9,12,14,18,21,24,26],[-5,-1,2,5,7,11,14,17,19]],BASS=[[0,7],[-3,4],[2,9],[-5,2]];
  const ok=()=>a&&on&&a.state==='running';
  const key=(n,v,d=.5,t=a.currentTime)=>{const f=261.63*2**(n/12),g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(v*.28,t+.12);g.gain.exponentialRampToValueAtTime(.0004,t+d);const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=Math.min(9000,f*7);g.connect(lp).connect(out);
    for(const c of [-7,6]){const o=a.createOscillator();o.setPeriodicWave(wave);o.frequency.value=f;o.detune.value=c;o.connect(g);o.start(t);o.stop(t+d+.05);}};
  const noise=(d,v,f,type='lowpass')=>{const t=a.currentTime,s=a.createBufferSource(),g=a.createGain(),b=a.createBiquadFilter();s.buffer=nb;b.type=type;b.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(b).connect(g).connect(out);s.start(t,Math.random()*.5);s.stop(t+d);};let wave;
  return {wake(){if(!a){const X=window.AudioContext||window.webkitAudioContext;if(!X)return;a=new X();out=a.createGain();out.gain.value=.55;const c=a.createDynamicsCompressor();out.connect(c).connect(a.destination);nb=a.createBuffer(1,a.sampleRate,a.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;wave=a.createPeriodicWave(new Float32Array(9),new Float32Array([0,1,.42,.3,.14,.1,.07,.05,.03]));body.classList.add('heard');}if(a.state!=='running')a.resume();},
    toggle(){on=!on;$('#snd').classList.toggle('off',!on);$('#snd').setAttribute('aria-pressed',on);if(on)this.wake();},
    step(h){beat++;if(!ok())return;const c=(beat>>3)&3,n=CH[c][clamp(Math.round(h*8),0,8)];key(n+12,.16,.42);if(beat&1)key(BASS[c][(beat>>1)&1]-24,.2,.34);else{for(const k of [1,2])key(CH[c][k]-12,.06,.16);}},
    land(){if(!ok())return;const c=(beat>>3)&3;for(const k of [0,2,4])key(CH[c][k],.09,.4);},
    dive(){if(!ok())return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.setValueAtTime(620,t);o.frequency.exponentialRampToValueAtTime(1750,t+.45);o.frequency.exponentialRampToValueAtTime(210,t+LAND);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.13,t+.05);g.gain.setValueAtTime(.13,t+LAND-.08);g.gain.linearRampToValueAtTime(0,t+LAND);o.connect(g).connect(out);o.start(t);o.stop(t+LAND+.02);},
    thump(){if(!ok())return;noise(.35,.9,180);noise(.12,.25,1400);for(const n of [-24,-23,-20,-18])key(n,.12,.9);},
    cadence(){if(!ok())return;const t=a.currentTime;for(const [n,d] of [[12,0],[7,.22],[7,.33],[9,.44],[7,.66],[11,1.1],[12,1.32]])key(n,.15,.4,t+d);key(-5,.14,.4,t+1.1);key(0,.16,.8,t+1.32);key(-12,.16,.9,t+1.32);}};})();
let walked=0;
const steps=(a,b)=>{if(b<=a)return;const o=pose(C,b);if(!o)return;const k=C.els.indexOf(o.e);if(k!==lastEl){if(o.e.k!=='hop'&&lastEl>=0)snd.land();lastEl=k;}if(o.air)return;walked+=b-a;if(walked>1.12){walked=0;const [,y0,,y1]=C.box;snd.step(y1-y0<.4?.5:1-(o.y-y0)/(y1-y0));}};
