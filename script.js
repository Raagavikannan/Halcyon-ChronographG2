(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const canvas = $("gameCanvas");
  const ctx = canvas.getContext("2d");
  const screens = ["menuScreen","levelScreen","instructionsScreen","gameScreen"];
  const TAU = Math.PI * 2;
  const state = {
    screen:"menu", level:1, running:false, paused:false, finished:false,
    selected:"A", split:true, friction:"high", time:90, score:0,
    beat:0, beatPeriod:3.2, elapsed:0, last:0, toastTimer:0,
    nodes:{A:{phase:-1.15,rate:1,stable:0},B:{phase:1.25,rate:1,stable:0}},
    relays:[], eddies:[], particles:[], ripples:[], sound:true, audio:null,
    trialStep:0
  };
  const levels = {
    0:{title:"TRIAL RUN",count:2,period:4.8,time:Infinity,window:.68,eddy:0},
    1:{title:"THE QUIET COVE",count:3,period:4.5,time:Infinity,window:.62,eddy:0},
    2:{title:"MOON-TIDE FINALE",count:4,period:4,time:180,window:.45,eddy:1}
  };
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const norm=(a)=>((a%TAU)+TAU)%TAU;
  const angleDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  function showScreen(name){screens.forEach(id=>$(id).classList.toggle("active",id===name));state.screen=name;}
  function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");state.toastTimer=1.5;}
  function sound(f=440,d=.08){if(!state.sound)return;try{state.audio ||= new (window.AudioContext||window.webkitAudioContext)();const o=state.audio.createOscillator(),g=state.audio.createGain();o.frequency.value=f;o.type="sine";g.gain.setValueAtTime(.045,state.audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,state.audio.currentTime+d);o.connect(g);g.connect(state.audio.destination);o.start();o.stop(state.audio.currentTime+d);}catch(e){}}
  function makeRelays(){const cfg=levels[state.level];state.relays=[];for(let i=0;i<cfg.count;i++){const node=i%2===0?"A":"B";const target=norm((i*1.47)+(node==="A"?-.9:1.15));state.relays.push({id:i,node,target,done:false,phaseOffset:0,blocked:false,flash:0});}}
  function makeEddies(){state.eddies=[];for(let i=0;i<levels[state.level].eddy;i++){state.eddies.push({x:.5+Math.cos(i*2.1)*.2,y:.5+Math.sin(i*2.1)*.19,r:.052+i*.006,angle:i*2.4,speed:.22+i*.05,orbit:.14+i*.018,phase:i*2.1});}}
  const trialSteps=[
    {title:"CLICK NODE A",icon:"A",target:"A"},
    {title:"TUNE NODE A",icon:"←",target:"tune"},
    {title:"WAIT FOR THE PULSE",icon:"◉",target:"master"},
    {title:"CLICK THE RELAY",icon:"↗",target:"relay"},
    {title:"CLICK NODE B",icon:"B",target:"B"},
    {title:"COMPLETE THE RELAYS",icon:"✓",target:"relay"}
  ];
  function clearTrialTargets(){
    ["nodeAControl","nodeBControl","splitBtn","frictionBtn","tuneLeftBtn","tuneRightBtn","activateRelayBtn"].forEach(id=>$(id).classList.remove("trial-target","trial-target-purple"));
  }
  function setTrialArrow(target){
    const wrap=$("gameCanvas").getBoundingClientRect();
    const svg=$("trialArrow");
    const w=wrap.width,h=wrap.height;
    svg.setAttribute("viewBox",`0 0 ${w} ${h}`);
    const targets={
      A:[w*.265,h*.51],B:[w*.735,h*.51],
      master:[w*.5,h*.51],relay:[w*.38,h*.51]
    };
    const point=targets[target]||targets.A;
    const start=[w*.5,h*.12];
    $("trialArrowPath").setAttribute("d",`M ${start[0]} ${start[1]} Q ${point[0]} ${h*.15} ${point[0]} ${point[1]}`);
    $("trialArrowDot").setAttribute("cx",point[0]);$("trialArrowDot").setAttribute("cy",point[1]);
  }
  function showTrialStep(step){
    state.trialStep=clamp(step,0,trialSteps.length-1);
    const current=trialSteps[state.trialStep];
    clearTrialTargets();
    $("trialStepLabel").textContent=`TRIAL · STEP ${state.trialStep+1} / ${trialSteps.length}`;
    $("trialStepTitle").textContent=current.title;
    $("trialStepIcon").textContent=current.icon;
    if(current.target==="A")$("nodeAControl").classList.add("trial-target");
    if(current.target==="B")$("nodeBControl").classList.add("trial-target-purple");
    if(current.target==="split")$("splitBtn").classList.add("trial-target");
    if(current.target==="tune"){$("tuneLeftBtn").classList.add("trial-target");$("tuneRightBtn").classList.add("trial-target");}
    if(current.target==="relay")$("activateRelayBtn").classList.add("trial-target");
    setTrialArrow(current.target);
    $("trialArrow").classList.toggle("show",current.target==="A"||current.target==="B"||current.target==="master"||current.target==="relay");
  }
  function startLevel(n){
    state.level=n;state.time=levels[n].time;state.score=0;state.elapsed=0;state.beat=0;state.finished=false;state.paused=false;state.selected="A";state.split=true;state.friction="high";
    state.nodes.A={phase:-1.15,rate:1,stable:0};state.nodes.B={phase:1.25,rate:1,stable:0};
    makeRelays();makeEddies();$("levelTitle").textContent=levels[n].title;$("pauseOverlay").classList.remove("show");$("resultOverlay").classList.remove("show");showScreen("gameScreen");
    $("trialGuide").classList.toggle("show",n===0);if(n===0)showTrialStep(0);
    state.running=true;resize();updateHud();
    toast(n===0?"GUIDED TRIAL · FOLLOW THE COACH":n===1?"COVE CALIBRATED · TAKE YOUR TIME":"MOON TIDE RISING · WATCH THE EDDIES");
  }
  function resize(){const r=canvas.getBoundingClientRect();const d=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.max(1,Math.floor(r.width*d));canvas.height=Math.max(1,Math.floor(r.height*d));ctx.setTransform(d,0,0,d,0,0);if(state.level===0&&state.running)showTrialStep(state.trialStep);}
  function metrics(){const w=canvas.clientWidth,h=canvas.clientHeight;return {w,h,cx:w*.5,cy:h*.51,scale:Math.min(w/850,h/480)};}
  function positions(){const m=metrics(),s=m.scale;return {A:{x:m.cx-m.w*.235,y:m.cy+Math.sin(state.elapsed*.24)*8*s,r:Math.min(83*s,70)},B:{x:m.cx+m.w*.235,y:m.cy+Math.cos(state.elapsed*.22)*8*s,r:Math.min(83*s,70)},M:{x:m.cx,y:m.cy,r:Math.min(49*s,42)}};}
  function updateHud(){const done=state.relays.filter(r=>r.done).length,total=state.relays.length;$("progressText").textContent=`${done} / ${total}`;$("progressBar").style.width=`${done/total*100}%`;$("beatText").innerHTML=`${String(Math.floor(state.elapsed/levels[state.level].period)%99+1).padStart(2,"0")} <span>·</span> ${state.paused?"PAUSED":"RUNNING"}`;$("timeText").textContent=state.time===Infinity?"∞":`${Math.ceil(state.time)}s`;$("scoreText").textContent=String(state.score).padStart(4,"0");$("nodeAStatus").textContent=state.relays.filter(r=>r.node==="A"&&r.done).length+" RELAYS";$("nodeBStatus").textContent=state.relays.filter(r=>r.node==="B"&&r.done).length+" RELAYS";$("frictionText").textContent=state.friction==="high"?"HIGH-FRICTION":"ZERO-FRICTION";$("frictionBtn").classList.toggle("zero",state.friction==="zero");$("splitText").textContent=state.split?"SPLIT HANDS: ON":"LINKED CONTROL";$("nodeAControl").classList.toggle("selected",state.selected==="A");$("nodeBControl").classList.toggle("selected",state.selected==="B");$("selectedLabel").textContent="ACTIVE NODE: "+state.selected;}
  function toggleFriction(){state.friction=state.friction==="high"?"zero":"high";toast(state.friction==="high"?"HIGH-FRICTION · STABLE / SLOW":"ZERO-FRICTION · FAST / SENSITIVE");sound(state.friction==="high"?340:620);updateHud();}
  function selectNode(n){
    state.selected=n;updateHud();toast("NODE "+n+" SELECTED");
    if(state.level===0&&n==="A"&&state.trialStep===0)showTrialStep(1);
    if(state.level===0&&n==="B"&&state.trialStep===4)showTrialStep(5);
  }
  function tune(dir,n=state.selected){const amount=(state.friction==="high"?.24:.38)*dir;const targets=state.split?[n]:["A","B"];targets.forEach(key=>{state.nodes[key].phase=norm(state.nodes[key].phase+amount);state.nodes[key].stable=0;});state.score=Math.max(0,state.score-1);updateHud();if(state.level===0&&n==="A"&&state.trialStep===1)showTrialStep(2);}
  function splitControl(){state.split=!state.split;toast(state.split?"LAP-HANDS SPLIT · INDEPENDENT":"LINKED CONTROL · BOTH NODES");updateHud();sound(520);}
  function masterPhase(){return norm((state.elapsed/levels[state.level].period)*TAU);}
  function isBeatWindow(){const p=masterPhase();return Math.abs(angleDiff(p,Math.PI*1.5))<levels[state.level].window;}
  function relayBlocked(relay){if(state.level!==2)return false;const p=positions(),node=p[relay.node],m=metrics();return state.eddies.some(e=>{const x=e.x*m.w,y=e.y*m.h;const dx=node.x-x,dy=node.y-y;return Math.hypot(dx,dy)<(e.r*m.w*.9+node.r*.28);});}
  function activateRelay(relay){if(relay.done)return;const node=state.nodes[relay.node];const target=norm(relay.target+node.phaseOffset);if(relayBlocked(relay)){toast("ROUTE BLOCKED BY MOON-TIDE EDDY");sound(130,.12);return;}const aligned=Math.abs(angleDiff(node.phase,target))<levels[state.level].window;const beat=isBeatWindow();if(aligned&&beat){relay.done=true;relay.flash=1;state.score+=250+(state.friction==="high"?35:0);burst(relay.node==="A"?"#66f0df":"#b69aff");toast("RELAY "+String(relay.id+1).padStart(2,"0")+" SYNCHRONIZED");sound(660,.14);if(state.level===0&&state.trialStep===3)showTrialStep(4);if(state.relays.every(r=>r.done))finish(true);}else{state.score=Math.max(0,state.score-20);relay.flash=-1;toast(!aligned?"LAP-HAND OUT OF PHASE":"WAIT FOR THE MASTER BEAT");sound(180,.12);}}
  function burst(color){const p=positions(),n=p[state.selected];for(let i=0;i<24;i++)state.particles.push({x:n.x,y:n.y,vx:(Math.random()-.5)*170,vy:(Math.random()-.5)*170,life:.7+Math.random()*.6,color});}
  function finish(win){
    state.finished=true;state.running=false;$("trialGuide").classList.remove("show");$("trialArrow").classList.remove("show");clearTrialTargets();$("resultOverlay").classList.add("show");
    $("resultIcon").textContent=win?"✦":"×";
    $("resultEyebrow").textContent=win?(state.level===0?"TRIAL PASSED":"COVE IN HARMONY"):"SIMULATION INTERRUPTED";
    $("resultTitle").textContent=win?(state.level===0?"TRIAL COMPLETE":state.level===2?"TIDE MASTERED":"LEVEL COMPLETE"):"TIME EXPIRED";
    $("resultMessage").textContent=win?(state.level===0?"You have mastered the controls. Level 1 is now unlocked.":"Every relay is aligned. The cove is in perfect rhythm."):"The moon-tide window has closed. Reset and try a new rhythm.";
    $("finalScore").textContent=String(state.score).padStart(4,"0");
    $("nextBtn").style.display=win&&(state.level===0||state.level===1)?"block":"none";
    $("nextBtn").textContent=state.level===0?"START LEVEL 1 ↗":"NEXT LEVEL ↗";
    $("resultRestartBtn").textContent=win&&state.level===2?"PLAY AGAIN":"RETRY LEVEL";sound(win?780:120,.3);
  }
  function togglePause(){if(!state.running||state.finished)return;state.paused=!state.paused;$("pauseOverlay").classList.toggle("show",state.paused);updateHud();}
  function drawBackground(m){const g=ctx.createLinearGradient(0,0,0,m.h);g.addColorStop(0,"#0b3a50");g.addColorStop(.55,"#0a3044");g.addColorStop(1,"#061d30");ctx.fillStyle=g;ctx.fillRect(0,0,m.w,m.h);for(let i=0;i<8;i++){const y=(i/8)*m.h+Math.sin(state.elapsed*.2+i)*9;ctx.beginPath();ctx.moveTo(0,y);for(let x=0;x<=m.w;x+=18)ctx.lineTo(x,y+Math.sin(x*.012+i+state.elapsed*.35)*5);ctx.strokeStyle=`rgba(103,218,207,${.045+i*.004})`;ctx.lineWidth=1;ctx.stroke();}for(let i=0;i<55;i++){const x=(i*137.7+state.elapsed*4)%m.w,y=(i*83.1+Math.sin(state.elapsed*.25+i)*14)%m.h;ctx.fillStyle="rgba(157,231,218,.16)";ctx.fillRect(x,y,2,2);}}
  function drawPool(x,y,r,selected,color,label,phase){const grad=ctx.createRadialGradient(x-r*.25,y-r*.3,r*.08,x,y,r);grad.addColorStop(0,"#1d7180");grad.addColorStop(.65,"#10495c");grad.addColorStop(1,"#082a40");ctx.fillStyle=grad;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.lineWidth=selected?3:2;ctx.strokeStyle=selected?color:"#438e91";ctx.shadowBlur=selected?24:10;ctx.shadowColor=color;ctx.stroke();ctx.shadowBlur=0;for(let k=0;k<3;k++){ctx.beginPath();ctx.arc(x,y,r*(.4+k*.18)+Math.sin(state.elapsed*1.2+k)*2,0,TAU);ctx.strokeStyle=`rgba(124,231,218,${.12-k*.025})`;ctx.lineWidth=1;ctx.stroke();}const a=phase-Math.PI/2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*r*.72,y+Math.sin(a)*r*.72);ctx.strokeStyle=color;ctx.lineWidth=3;ctx.shadowBlur=12;ctx.shadowColor=color;ctx.stroke();ctx.shadowBlur=0;ctx.beginPath();ctx.arc(x,y,5,0,TAU);ctx.fillStyle="#eafff9";ctx.fill();ctx.fillStyle="#d5f5ee";ctx.font="bold 11px DM Mono, monospace";ctx.textAlign="center";ctx.fillText(label,x,y+r+22);ctx.fillStyle="#81aeb5";ctx.font="9px DM Mono, monospace";ctx.fillText("LAP-HAND",x,y+r+36);}
  function drawRelay(r,p){const n=p[r.node],m=p.M;const x=n.x+(m.x-n.x)*.5,y=n.y+(m.y-n.y)*.5;const blocked=relayBlocked(r);r.blocked=blocked;ctx.save();ctx.translate(x,y);ctx.rotate(r.target);ctx.strokeStyle=r.done?"#8bffe0":blocked?"#ed9a8d":"#76c9c7";ctx.lineWidth=3;ctx.shadowBlur=r.done?20:8;ctx.shadowColor=ctx.strokeStyle;ctx.beginPath();ctx.moveTo(-13,0);ctx.lineTo(13,0);ctx.stroke();ctx.beginPath();ctx.arc(0,0,10,0,TAU);ctx.strokeStyle=r.done?"#8bffe0":"#5d9d9f";ctx.lineWidth=1.5;ctx.stroke();ctx.restore();ctx.fillStyle=r.done?"#aaffdf":blocked?"#ffb3a4":"#a5d9d5";ctx.font="9px DM Mono, monospace";ctx.textAlign="center";ctx.fillText(r.done?"✓":`R${r.id+1}`,x,y-17);}
  function drawMaster(p){const pulse=(Math.sin(state.elapsed*TAU/levels[state.level].period)+1)/2;ctx.beginPath();ctx.arc(p.M.x,p.M.y,p.M.r+8+pulse*8,0,TAU);ctx.strokeStyle=`rgba(185,157,255,${.18+pulse*.3})`;ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(p.M.x,p.M.y,p.M.r,0,TAU);ctx.fillStyle="#182d50";ctx.fill();ctx.strokeStyle="#b69aff";ctx.lineWidth=2;ctx.shadowBlur=18;ctx.shadowColor="#b69aff";ctx.stroke();ctx.shadowBlur=0;ctx.beginPath();ctx.arc(p.M.x,p.M.y,p.M.r*.68,-Math.PI/2,-Math.PI/2+masterPhase());ctx.strokeStyle="#d2c3ff";ctx.lineWidth=4;ctx.stroke();ctx.fillStyle="#e9e0ff";ctx.font="bold 9px DM Mono, monospace";ctx.textAlign="center";ctx.fillText("MASTER",p.M.x,p.M.y-4);ctx.fillText("BEAT",p.M.x,p.M.y+9);}
  function drawEddies(m){state.eddies.forEach((e,i)=>{const x=e.x*m.w,y=e.y*m.h,r=e.r*m.w*(1+Math.sin(state.elapsed*2+i)*.08);const grad=ctx.createRadialGradient(x,y,2,x,y,r);grad.addColorStop(0,"rgba(151,123,255,.28)");grad.addColorStop(1,"rgba(120,105,220,0)");ctx.fillStyle=grad;ctx.beginPath();ctx.arc(x,y,r*1.5,0,TAU);ctx.fill();ctx.strokeStyle="#a78cffaa";ctx.lineWidth=2;ctx.setLineDash([5,7]);ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(x,y,r*.48,e.angle,e.angle+Math.PI*1.45);ctx.strokeStyle="#d1c4ff";ctx.lineWidth=2;ctx.stroke();ctx.fillStyle="#c8b8ff";ctx.font="8px DM Mono, monospace";ctx.textAlign="center";ctx.fillText("EDDY",x,y-r-8);});}
  function render(){const m=metrics(),p=positions();drawBackground(m);const a=p.A,b=p.B,c=p.M;ctx.lineWidth=3;ctx.setLineDash([6,9]);ctx.strokeStyle="#5bb9b355";ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(c.x,c.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.setLineDash([]);state.relays.forEach(r=>drawRelay(r,p));drawMaster(p);drawPool(a.x,a.y,a.r,state.selected==="A","#66f0df","NODE A",state.nodes.A.phase);drawPool(b.x,b.y,b.r,state.selected==="B","#b69aff","NODE B",state.nodes.B.phase);drawEddies(m);state.particles=state.particles.filter(q=>q.life>0);state.particles.forEach(q=>{ctx.globalAlpha=clamp(q.life,0,1);ctx.fillStyle=q.color;ctx.beginPath();ctx.arc(q.x,q.y,2.5,0,TAU);ctx.fill();});ctx.globalAlpha=1;const phase=masterPhase();$("beatMeter").style.width=`${(phase/TAU)*100}%`;requestAnimationFrame(render);}
  function update(dt){if(!state.running||state.paused)return;state.elapsed+=dt;if(state.time!==Infinity){state.time-=dt;if(state.time<=0){state.time=0;finish(false);}}if(state.level===0&&state.trialStep===2&&isBeatWindow())showTrialStep(3);const speed=state.friction==="high"?.38:.82;for(const key of ["A","B"]){const node=state.nodes[key];node.phase=norm(node.phase+dt*speed*(key==="A"?1:-.92));node.stable=Math.min(1,node.stable+dt);}state.eddies.forEach(e=>{e.angle+=dt*e.speed;e.x=.5+Math.cos(e.angle+e.phase)*e.orbit;e.y=.5+Math.sin(e.angle*.82+e.phase)*e.orbit*.78;});state.particles.forEach(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;});if(state.toastTimer>0){state.toastTimer-=dt;if(state.toastTimer<=0)$("toast").classList.remove("show");}if(Math.floor(state.elapsed/levels[state.level].period)!==state.beat){state.beat=Math.floor(state.elapsed/levels[state.level].period);sound(520,.035);}updateHud();}
  function loop(t){const dt=Math.min(.04,(t-state.last)/1000||0);state.last=t;update(dt);requestAnimationFrame(loop);}
  function attemptAt(x,y){const p=positions();let best=null,dist=Infinity;state.relays.filter(r=>!r.done).forEach(r=>{const n=p[r.node],m=p.M,cx=(n.x+m.x)/2,cy=(n.y+m.y)/2,d=Math.hypot(x-cx,y-cy);if(d<dist){best=r;dist=d;}});if(best&&dist<Math.max(48,metrics().scale*65))activateRelay(best);else{const dA=Math.hypot(x-p.A.x,y-p.A.y),dB=Math.hypot(x-p.B.x,y-p.B.y);if(Math.min(dA,dB)<p.A.r*1.4)selectNode(dA<dB?"A":"B");}}
  canvas.addEventListener("click",e=>{if(!state.running||state.paused)return;const r=canvas.getBoundingClientRect();attemptAt(e.clientX-r.left,e.clientY-r.top);});
  $("playBtn").onclick=()=>startLevel(0);$("levelsBtn").onclick=()=>showScreen("levelScreen");$("instructionsBtn").onclick=()=>showScreen("instructionsScreen");$("levelsBack").onclick=()=>showScreen("menuScreen");$("guideBack").onclick=()=>showScreen("menuScreen");document.querySelectorAll(".level-card").forEach(b=>b.onclick=()=>startLevel(Number(b.dataset.level)));
  $("soundBtn").onclick=()=>{state.sound=!state.sound;$("soundBtn").innerHTML=state.sound?'♫ <span>ON</span>':'♫ <span>OFF</span>';};
  $("pauseBtn").onclick=togglePause;$("resumeBtn").onclick=togglePause;$("restartBtn").onclick=()=>startLevel(state.level);$("pauseRestartBtn").onclick=()=>startLevel(state.level);$("exitBtn").onclick=()=>{state.running=false;$("pauseOverlay").classList.remove("show");showScreen("menuScreen");};$("pauseExitBtn").onclick=()=>{state.running=false;$("pauseOverlay").classList.remove("show");showScreen("menuScreen");};
  $("frictionBtn").onclick=toggleFriction;$("splitBtn").onclick=splitControl;$("nodeAControl").onclick=()=>selectNode("A");$("nodeBControl").onclick=()=>selectNode("B");
  $("tuneLeftBtn").onclick=()=>tune(-1);$("tuneRightBtn").onclick=()=>tune(1);
  $("activateRelayBtn").onclick=()=>{const next=state.relays.find(r=>!r.done);if(next)activateRelay(next);else toast("ALL RELAYS SYNCHRONIZED");};
  $("nextBtn").onclick=()=>startLevel(state.level===0?1:2);$("resultRestartBtn").onclick=()=>startLevel(state.level);$("resultMenuBtn").onclick=()=>{$("resultOverlay").classList.remove("show");showScreen("menuScreen");};$("resultOverlay").addEventListener("click",e=>{if(e.target===$("resultOverlay")){}});
  window.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();if(e.key==="Escape"){togglePause();return;}if(!state.running||state.paused)return;const k=e.key.toLowerCase();if(k==="a")selectNode("A");else if(k==="d")selectNode("B");else if(k===" " )splitControl();else if(k==="f")toggleFriction();else if(k==="r")startLevel(state.level);else if(k==="arrowleft")tune(-1);else if(k==="arrowright")tune(1);else if(k==="enter"){const next=state.relays.find(r=>!r.done);if(next)activateRelay(next);}});
  window.addEventListener("resize",resize);
  resize();render();requestAnimationFrame(loop);
})();