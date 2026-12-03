(() => {
"use strict";
const D=window.GAME_DATA, $=id=>document.getElementById(id);
const SAVE_KEY="hiyokoDaisakusen_v1";
const freshSave=()=>({points:0,selected:["chick","egg","baby","rooster","penguin","bird","duck","eagle"],levels:{},xp:{},unlocked:1,cleared:[],highScore:0,totalScore:0,wins:0,losses:0,kills:0,history:[],inventory:{heal:3,bomb:3,energy:3},sound:true});
let save=loadSave(),currentScreen="titleScreen",battle=null,raf=0,lastFrame=0,toastTimer=0,audioCtx=null;
function loadSave(){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY));return s?{...freshSave(),...s}:freshSave()}catch{return freshSave()}}
function persist(){localStorage.setItem(SAVE_KEY,JSON.stringify(save))}
function showToast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2100)}
function showScreen(id){document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));$(id).classList.add("active");currentScreen=id;if(id==="menuScreen")renderMenu();if(id==="stageScreen")renderStages();if(id==="rosterScreen")renderRoster();if(id==="scoreScreen")renderScores();if(id!=="battleScreen"&&battle){stopBattleLoop()}}
function playTone(freq=440,duration=.08,type="sine"){if(!save.sound)return;try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.05,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration)}catch{}}
function renderMenu(){$("menuPoints").textContent=save.points.toLocaleString();$("stageProgressText").textContent=`${save.cleared.length} / 10`;$("stageProgressBar").style.width=`${save.cleared.length*10}%`}
function renderStages(){$("stageGrid").innerHTML=D.stages.map((s,i)=>{const n=i+1,open=n<=save.unlocked,cleared=save.cleared.includes(n);return `<button class="stage-card" data-stage="${n}" ${open?"":"disabled"}><span class="stage-number">${String(n).padStart(2,"0")}</span><span><b>${s[0]}</b><small>${s[1]}</small></span><span class="stage-status">${cleared?"⭐":open?"▶":"🔒"}</span></button>`}).join("");$("stageGrid").querySelectorAll("[data-stage]").forEach(b=>b.addEventListener("click",()=>startBattle(+b.dataset.stage)))}
function birdById(id){return D.birds.find(b=>b.id===id)}
function levelOf(id){return Math.max(1,Math.min(30,save.levels[id]||1))}
function birdStats(b){const lv=levelOf(b.id),m=1+(lv-1)*.055;return {...b,hp:Math.round(b.hp*m),atk:Math.round(b.atk*m),level:lv}}
function renderRoster(){
 $("selectedCount").textContent=save.selected.length;
 $("selectedStrip").innerHTML=save.selected.map(id=>{const b=birdById(id);return `<span class="selected-chip" title="${b.name}">${b.emoji}</span>`}).join("")||'<span class="muted">メンバーを選択してください</span>';
 $("rosterGrid").innerHTML=D.birds.map(b=>{const sel=save.selected.includes(b.id),lv=levelOf(b.id),xp=save.xp[b.id]||0;return `<button class="bird-card ${sel?"selected":""}" data-bird="${b.id}"><span class="level-pill">Lv.${lv}</span>${sel?'<span class="selected-mark">✓</span>':""}<span class="bird-emoji">${b.emoji}</span><b>${b.name}</b><small>攻 ${birdStats(b).atk} / HP ${birdStats(b).hp}</small><small>${b.ability}</small></button>`}).join("");
 $("rosterGrid").querySelectorAll("[data-bird]").forEach(btn=>btn.addEventListener("click",()=>{const id=btn.dataset.bird;if(save.selected.includes(id)){save.selected=save.selected.filter(x=>x!==id)}else if(save.selected.length>=8){showToast("編成できるのは最大8体です")}else{save.selected.push(id);playTone(600)}persist();renderRoster()}));
}
function renderScores(){
 $("highScore").textContent=save.highScore.toLocaleString();$("totalScore").textContent=save.totalScore.toLocaleString();$("wins").textContent=save.wins;$("losses").textContent=save.losses;$("kills").textContent=save.kills;$("cleared").textContent=`${save.cleared.length} / 10`;
 $("historyList").innerHTML=save.history.length?save.history.slice(0,10).map(h=>`<div class="history-row"><span>${h.date} · STAGE ${h.stage} · ${h.win?"勝利":"敗北"}</span><b>${h.score.toLocaleString()} pt</b></div>`).join(""):'<div class="empty-state">まだ戦績がありません。最初の大合戦に出撃しましょう！</div>';
}
function startBattle(stage){
 if(save.selected.length===0){showToast("先にキャラクターを編成してください");showScreen("rosterScreen");return}
 const scale=1+(stage-1)*.22;
 battle={stage,stageName:D.stages[stage-1][0],time:0,allyHp:10000,allyMax:10000,enemyHp:Math.round(10000*scale),enemyMax:Math.round(10000*scale),energy:150,energyMax:1000,units:[],enemies:[],projectiles:[],particles:[],spawnTimer:2.2,elapsed:0,kills:0,score:0,paused:false,ended:false,speed:1,unitCooldown:{},itemsUsed:0,spawnedBoss:false};
 save.selected.forEach(id=>battle.unitCooldown[id]=0);
 $("battleStageName").textContent=`STAGE ${stage}`;$("battleStageTitle").textContent=battle.stageName;
 $("battleMessage").textContent="BATTLE START!";
 $("battleMessage").style.opacity=1;
 $("pauseOverlay").classList.add("hidden");
 renderUnitCards();renderItems();updateBattleHud();showScreen("battleScreen");currentScreen="battleScreen";
 stopBattleLoop();lastFrame=performance.now();raf=requestAnimationFrame(loop);
 setTimeout(()=>{if(battle&&currentScreen==="battleScreen")$("battleMessage").style.opacity=0},1500);
}
function stopBattleLoop(){if(raf)cancelAnimationFrame(raf);raf=0}
function loop(now){if(!battle||battle.ended||battle.paused||currentScreen!=="battleScreen")return;const dt=Math.min(.05,(now-lastFrame)/1000)*battle.speed;lastFrame=now;updateBattle(dt);drawBattle();updateBattleHud();raf=requestAnimationFrame(loop)}
function spawnEnemy(){
 const st=battle.stage,available=D.enemies.filter((e,i)=>i<Math.min(20,5+st*2));
 let template=available[Math.floor(Math.random()*available.length)];
 if(st===5&& !battle.spawnedBoss && battle.elapsed>28){template=D.enemies[11];battle.spawnedBoss=true}
 if(st===10&&!battle.spawnedBoss&&battle.elapsed>25){template=D.enemies[19];battle.spawnedBoss=true}
 const factor=1+(st-1)*.24;
 battle.enemies.push({id:Math.random(),...template,maxHp:Math.round(template.hp*factor),hp:Math.round(template.hp*factor),atk:Math.round(template.atk*factor),x:910,y:0,attackTimer:Math.random(),slow:0,stun:0,flash:0});
}
function updateBattle(dt){
 const b=battle;b.time+=dt;b.elapsed+=dt;b.energy=Math.min(b.energyMax,b.energy+23*dt);
 b.spawnTimer-=dt;if(b.spawnTimer<=0){spawnEnemy();b.spawnTimer=Math.max(.85,3.5-b.stage*.18-Math.min(1.2,b.elapsed*.008))}
 if(b.stage===10&&!b.spawnedBoss&&b.elapsed>25){/* boss is spawned in spawnEnemy */}
 b.units.forEach(u=>{u.attackTimer-=dt;const target=b.enemies.find(e=>e.x>u.x-15&&e.x-u.x<=u.range&&e.hp>0);if(target){if(u.attackTimer<=0){let dmg=u.atk;if(u.id==="baby"&&Math.random()<.2)dmg*=2;if(u.id==="crow")dmg+=18;if(u.id==="dodo")dmg*=1.25;if(u.id==="cock"&&Math.random()<.35)dmg*=1.7;if(u.id==="parrot")dmg*=1.45;if(u.id==="peacock")dmg*=1.12;target.hp-=dmg;target.flash=.13;u.attackTimer=u.rate;if(u.id==="penguin"||u.id==="turkey"){b.enemies.filter(e=>Math.abs(e.x-target.x)<75&&e!==target).forEach(e=>e.hp-=dmg*.55)}if(u.id==="goose"||u.id==="flamingo")target.x=Math.min(880,target.x+30);if(u.id==="owl")target.stun=.8;if(u.id==="duck")target.slow=1.3;if(u.id==="swan")b.units.forEach(x=>x.hp=Math.min(x.maxHp,x.hp+4));b.projectiles.push({x:u.x+12,y:320,target,life:.18});playTone(300+Math.random()*180,.035,"triangle")}}else if(u.x>=820){if(u.attackTimer<=0){let castleDamage=u.atk*(u.id==="dodo"?1.25:1);b.enemyHp=Math.max(0,b.enemyHp-castleDamage);u.attackTimer=u.rate;b.particles.push({x:865,y:260,life:.45,text:"-"+Math.round(castleDamage)})}}else{u.x=Math.min(850,u.x+u.speed*dt*(u.id==="dove"?1.18:1))}});
 b.enemies.forEach(e=>{e.flash=Math.max(0,e.flash-dt);e.stun=Math.max(0,e.stun-dt);e.slow=Math.max(0,e.slow-dt);const target=[...b.units].filter(u=>u.x<e.x&&e.x-u.x<45).sort((a,c)=>c.x-a.x)[0];if(target){e.attackTimer-=dt;if(e.attackTimer<=0){target.hp-=e.atk;e.attackTimer=e.rate;if(target.hp<=0)target.dead=true}}else if(e.stun<=0){e.x-=e.speed*dt*(e.slow>0?.55:1);if(e.x<105){b.allyHp-=e.atk*.55;e.x=105}}});
 b.units=b.units.filter(u=>!u.dead&&u.hp>0);
 b.enemies.forEach(e=>{if(e.hp<=0&&!e.counted){e.counted=true;b.kills++;b.score+=e.score;save.kills++;b.particles.push({x:e.x,y:310,life:.5,text:"+ "+e.score})}});
 b.enemies=b.enemies.filter(e=>e.hp>0);
 b.projectiles=b.projectiles.filter(p=>(p.life-=dt)>0);b.particles=b.particles.filter(p=>(p.life-=dt)>0);
 b.enemyHp=Math.max(0,b.enemyHp);b.allyHp=Math.max(0,b.allyHp);
 if(b.enemyHp<=0||b.allyHp<=0){finishBattle(b.enemyHp<=0)}
}
function renderUnitCards(){
 $("unitCards").innerHTML=save.selected.map(id=>{const bird=birdById(id),st=birdStats(bird);return `<button class="unit-card" data-unit="${id}" title="${bird.name} / ${bird.ability}"><span class="unit-face">${bird.emoji}</span><b>${bird.name}</b><small>⚡ ${bird.cost}</small><span class="cooldown" id="cd-${id}" style="display:none"></span></button>`}).join("");
 $("unitCards").querySelectorAll("[data-unit]").forEach(btn=>btn.addEventListener("click",()=>deploy(btn.dataset.unit)));
}
function deploy(id){if(!battle||battle.paused)return;const bird=birdById(id),st=birdStats(bird);if(battle.energy<bird.cost){showToast("出撃ポイントが足りません");return}if((battle.unitCooldown[id]||0)>battle.time){showToast("再出撃までお待ちください");return}battle.energy-=bird.cost;const aura=battle.units.some(u=>u.id==="peacock")?1.15:1;const speedAura=battle.units.some(u=>u.id==="dove")?1.15:1;battle.units.push({id,emoji:bird.emoji,name:bird.name,x:105+Math.random()*12,y:0,hp:st.hp,maxHp:st.hp,atk:Math.round(st.atk*aura),range:bird.range,rate:bird.rate,speed:bird.speed*speedAura,attackTimer:.4,level:st.level});battle.unitCooldown[id]=battle.time+Math.max(2.5,6-bird.cost/100);playTone(650,.08);updateBattleHud()}
function renderItems(){$("itemButtons").innerHTML=D.items.map(it=>`<button class="item-btn" data-item="${it.id}">${it.emoji} ${it.name} ×${save.inventory[it.id]||0}</button>`).join("");$("itemButtons").querySelectorAll("[data-item]").forEach(btn=>btn.addEventListener("click",()=>useItem(btn.dataset.item)))}
function useItem(id){if(!battle||battle.paused)return;if((save.inventory[id]||0)<=0){showToast("アイテムを持っていません");return}save.inventory[id]--;battle.itemsUsed++;if(id==="heal"){battle.allyHp=Math.min(battle.allyMax,battle.allyHp+2500);showToast("味方のお城を回復しました！")}if(id==="bomb"){battle.enemies.forEach(e=>e.hp-=Math.max(180,500+battle.stage*100));battle.score+=battle.enemies.length*50;showToast("敵全体に攻撃しました！")}if(id==="energy"){battle.energy=Math.min(battle.energyMax,battle.energy+300);showToast("出撃ポイントを補給しました！")}persist();renderItems();updateBattleHud();playTone(820,.15)}
function updateBattleHud(){if(!battle)return;const b=battle;$("allyHpText").textContent=Math.ceil(b.allyHp).toLocaleString();$("enemyHpText").textContent=Math.ceil(b.enemyHp).toLocaleString();$("allyHpBar").style.width=`${100*b.allyHp/b.allyMax}%`;$("enemyHpBar").style.width=`${100*b.enemyHp/b.enemyMax}%`;$("energyText").textContent=Math.floor(b.energy);$("energyBar").style.width=`${100*b.energy/b.energyMax}%`;$("battleTime").textContent=`${String(Math.floor(b.time/60)).padStart(2,"0")}:${String(Math.floor(b.time%60)).padStart(2,"0")}`;save.selected.forEach(id=>{const el=$("cd-"+id);if(el){const rem=Math.max(0,(b.unitCooldown[id]||0)-b.time);el.style.display=rem>0?"grid":"none";el.textContent=rem.toFixed(1)}})}
function drawBattle(){
 const c=$("battleCanvas"),ctx=c.getContext("2d"),b=battle,w=c.width,h=c.height;ctx.clearRect(0,0,w,h);
 const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,"#9bdcf0");sky.addColorStop(.68,"#e1f4dc");sky.addColorStop(.69,"#a7d47b");sky.addColorStop(1,"#75b85c");ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 ctx.fillStyle="#fff";[[120,80,1],[360,48,.7],[720,90,.9]].forEach(([x,y,s])=>{ctx.font=`${38*s}px sans-serif`;ctx.fillText("☁️",x,y)});
 ctx.fillStyle="#8dc66d";ctx.fillRect(0,350,w,90);ctx.fillStyle="#6cae54";ctx.fillRect(0,372,w,68);
 for(let x=20;x<w;x+=55){ctx.fillStyle="#4c984b";ctx.beginPath();ctx.arc(x,360,3,0,Math.PI*2);ctx.fill()}
 // castles
 drawCastle(ctx,20,245,"🐤",b.allyHp/b.allyMax);drawCastle(ctx,850,245,"🏰",b.enemyHp/b.enemyMax);
 // units/enemies
 b.units.forEach(u=>drawFighter(ctx,u.x,330,u.emoji,u.hp/u.maxHp,false,u.name));
 b.enemies.forEach(e=>drawFighter(ctx,e.x,330,e.emoji,e.hp/e.maxHp,true,e.name,e.flash));
 b.particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life*2);ctx.fillStyle="#fff";ctx.font="bold 18px sans-serif";ctx.textAlign="center";ctx.fillText(p.text,p.x,p.y-30*(.5-p.life));ctx.globalAlpha=1});
 ctx.textAlign="left";
}
function drawCastle(ctx,x,y,emoji,hp){ctx.fillStyle="#f4e1ad";ctx.fillRect(x,y,88,130);ctx.fillStyle="#d9b978";ctx.fillRect(x-8,y-15,104,20);ctx.fillRect(x+8,y-32,20,35);ctx.fillRect(x+60,y-32,20,35);ctx.font="50px sans-serif";ctx.fillText(emoji,x+20,y+78);ctx.fillStyle="#453b2e";ctx.fillRect(x,y-42,88,7);ctx.fillStyle="#68b95b";ctx.fillRect(x,y-42,88*Math.max(0,hp),7)}
function drawFighter(ctx,x,y,emoji,hp,enemy,name,flash=0){ctx.save();ctx.textAlign="center";if(flash>0){ctx.shadowColor="#fff";ctx.shadowBlur=22}ctx.font="43px sans-serif";ctx.fillText(emoji,x,y);ctx.shadowBlur=0;ctx.fillStyle="#544a3b";ctx.fillRect(x-20,y+8,40,5);ctx.fillStyle=enemy?"#e96b58":"#63b967";ctx.fillRect(x-20,y+8,40*Math.max(0,hp),5);ctx.restore()}
function finishBattle(win){
 if(!battle||battle.ended)return;battle.ended=true;stopBattleLoop();
 const b=battle;let score=Math.round(b.score+(win?2000:0)+(win?b.allyHp/b.allyMax*1500:0)+Math.max(0,300-Math.floor(b.time))*2);
 if(b.stage===5&&win)score+=1000;if(b.stage===10&&win)score+=5000;
 const points=win?150+b.stage*35:30+b.stage*5,xp=win?60+b.stage*20:15+b.stage*5,items=win?1:0;
 save.totalScore+=score;save.highScore=Math.max(save.highScore,score);if(win){save.wins++;if(!save.cleared.includes(b.stage))save.cleared.push(b.stage);save.unlocked=Math.max(save.unlocked,Math.min(10,b.stage+1));}else save.losses++;
 save.points+=points;
 // 全編成キャラに経験値。経験値は次レベル必要量100+Lv*35。
 save.selected.forEach(id=>{let lv=levelOf(id),xpNow=(save.xp[id]||0)+xp;while(lv<30&&xpNow>=100+lv*35){xpNow-=100+lv*35;lv++;showToast(`${birdById(id).name} が Lv.${lv} にアップ！`)}save.levels[id]=lv;save.xp[id]=xpNow});
 if(items){const ids=["heal","bomb","energy"];const got=ids[Math.floor(Math.random()*ids.length)];save.inventory[got]=(save.inventory[got]||0)+items}
 save.history.unshift({date:new Date().toLocaleDateString("ja-JP"),stage:b.stage,win,score});save.history=save.history.slice(0,30);persist();
 $("resultEmoji").textContent=win?"🏆":"💦";$("resultEyebrow").textContent=win?"STAGE CLEAR":"BATTLE OVER";$("resultTitle").textContent=win?"勝利！":"敗北…";$("resultDescription").textContent=win?"見事な作戦でした！次のステージへ進みましょう。":"作戦を見直して、もう一度挑戦しましょう。";$("resultScore").textContent=score.toLocaleString();
 $("rewardGrid").innerHTML=`<div class="reward"><b>⭐ ${points}</b><small>ポイント</small></div><div class="reward"><b>✨ ${xp}</b><small>経験値 / 各編成キャラ</small></div><div class="reward"><b>🎁 ${items}</b><small>アイテム</small></div><div class="reward"><b>🎯 ${b.kills}</b><small>撃破数</small></div>`;
 $("nextStageBtn").style.display=win&&b.stage<10?"block":"none";$("nextStageBtn").textContent=b.stage===9?"最終ステージへ":"次のステージへ";$("retryBtn").textContent="もう一度挑戦";showScreen("resultScreen");playTone(win?880:180,.3,win?"sine":"sawtooth");
 $("nextStageBtn").onclick=()=>startBattle(Math.min(10,b.stage+1));$("retryBtn").onclick=()=>startBattle(b.stage);$("resultMenuBtn").onclick=()=>{battle=null;showScreen("menuScreen")};
}
function togglePause(force){if(!battle||battle.ended)return;battle.paused=force??!battle.paused;$("pauseOverlay").classList.toggle("hidden",!battle.paused);$("pauseBtn").textContent=battle.paused?"▶":"Ⅱ";if(!battle.paused){lastFrame=performance.now();raf=requestAnimationFrame(loop)}else stopBattleLoop()}
function openModal(title,body,yesText,onYes){const root=$("modalRoot");root.innerHTML=`<div class="modal-backdrop"><div class="modal"><h3>${title}</h3><p>${body}</p><div class="modal-actions"><button class="secondary-btn" id="modalNo">キャンセル</button><button class="primary-btn" id="modalYes">${yesText}</button></div></div></div>`;root.querySelector("#modalNo").onclick=()=>root.innerHTML="";root.querySelector("#modalYes").onclick=()=>{root.innerHTML="";onYes()}}
$("startBtn").onclick=()=>showScreen("menuScreen");
document.querySelectorAll("[data-screen]").forEach(b=>b.addEventListener("click",()=>showScreen(b.dataset.screen)));
$("saveRosterBtn").onclick=()=>{persist();showToast("編成を保存しました！");showScreen("menuScreen")};
$("resetOpen").onclick=()=>openModal("本当にリセットしますか？","ハイスコア・総スコア・勝敗数・撃破数・過去のプレイ履歴を削除します。キャラクター編成、レベル、ポイント、アイテム、ステージ解放状況は残ります。この操作は取り消せません。","リセットする",()=>{save.highScore=0;save.totalScore=0;save.wins=0;save.losses=0;save.kills=0;save.history=[];persist();renderMenu();showToast("スコアと戦績をリセットしました")});
$("soundToggle").onclick=()=>{save.sound=!save.sound;persist();$("soundToggle").textContent=save.sound?"🔊":"🔇";showToast(save.sound?"サウンドON":"サウンドOFF")};
$("homeBtn").onclick=()=>{if(battle&&!battle.ended){openModal("メニューへ戻りますか？","進行中の戦闘は終了し、今回の戦闘結果は記録されません。","戻る",()=>{battle=null;showScreen("menuScreen")})}else showScreen(currentScreen==="titleScreen"?"menuScreen":"menuScreen")};
$("battleBack").onclick=()=>openModal("戦闘を終了しますか？","現在の戦闘は中断され、結果は記録されません。","終了する",()=>{battle=null;showScreen("menuScreen")});
$("pauseBtn").onclick=()=>togglePause();$("resumeBtn").onclick=()=>togglePause(false);$("pauseToMenu").onclick=()=>{battle=null;showScreen("menuScreen")};
$("speedBtn").onclick=()=>{if(!battle)return;battle.speed=battle.speed===1?2:1;$("speedBtn").textContent=`速度 ×${battle.speed}`};
$("soundToggle").textContent=save.sound?"🔊":"🔇";
renderMenu();
})();