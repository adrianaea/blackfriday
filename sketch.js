// Black Friday: a small culture-jamming mall management game.
const posters = [
  { id: 1, name: 'Bargain Bin', deal: '2% OFF', traffic: 5, cost: 5, duration: 90, asset: 'assets/poster2.png', color: '#ff6b6b' },
  { id: 2, name: 'Buy 6, Get 1', deal: 'SALE', traffic: 7, cost: 35, duration: 65, asset: 'assets/poster1.png', color: '#63d5f0' },
  { id: 4, name: 'Buy One, Get One', deal: 'BOGO FREE', traffic: 15, cost: 65, duration: 45, asset: 'assets/poster4.png', color: '#5cff64' },
  { id: 8, name: 'Everything Must Go', deal: '90% OFF', traffic: 25, cost: 100, duration: 28, asset: 'assets/poster8.png', color: '#ff4059' }
];

// Store rectangles follow the supplied mall map, as fractions of its dimensions.
const storeAreas = [
  [0.087,0.059,0.112,0.130], [0.207,0.059,0.202,0.130], [0.418,0.059,0.113,0.130], [0.538,0.059,0.154,0.130], [0.701,0.059,0.213,0.130],
  [0.074,0.280,0.170,0.133], [0.074,0.418,0.170,0.096], [0.074,0.519,0.170,0.069], [0.074,0.593,0.170,0.125],
  [0.388,0.301,0.117,0.147], [0.388,0.550,0.117,0.147], [0.626,0.314,0.298,0.370],
  [0.087,0.811,0.213,0.130], [0.309,0.811,0.153,0.130], [0.471,0.811,0.112,0.130], [0.591,0.811,0.202,0.130], [0.802,0.811,0.112,0.130]
];
const stores = storeAreas.map((area, i) => ({ name: `STORE ${String(i + 1).padStart(2,'0')}`, area, poster: null, remaining: 0 }));
const shiftLength = 300;
const visitorGoal = 300;
let gameState = 'start', timeLeft = shiftLength, visitors = 0, exitedVisitors = 0, profit = 0, cash = 220, grossRevenue = 0, posterSpend = 0, lastTick = 0;
let shoppers = [], mallImage, canvas, mapHost, sidebar, overlay, app, draggedPoster = null, spawnRemainder = 0;
let minuteReport = [], dealSpend = {};
let timerEl, crowdEl, profitEl, visitorsEl, cashEl, progressEl, messageEl;

function setup() {
  buildInterface();
  mallImage = new Image();
  mallImage.onload = () => { document.querySelector('.map-error').hidden = true; };
  mallImage.onerror = () => { const e = document.querySelector('.map-error'); e.hidden = false; };
  mallImage.src = 'assets/mallmap.png';
  canvas = createCanvas(mapWidth(), mapHeight());
  canvas.parent(mapHost);
  canvas.elt.setAttribute('aria-label', 'Mall map. Drag a deal poster onto a store to place it.');
  canvas.elt.addEventListener('dragover', e => { if (gameState === 'playing') e.preventDefault(); });
  canvas.elt.addEventListener('drop', handleCanvasDrop);
  pixelDensity(1);
  renderPosters(); updateStats(); showStartScreen();
}

function buildInterface() {
  const style = document.createElement('style');
  style.textContent = `
    *{box-sizing:border-box} body{margin:0;background:#777;font-family:Arial,sans-serif;color:#111;min-height:100vh}
    .app{width:min(98vw,1800px);height:min(96vh,1200px);margin:2vh auto;background:#000;padding:14px;display:grid;grid-template-rows:64px 1fr;gap:10px;overflow:hidden}
    .topbar{display:grid;grid-template-columns:1fr 1fr 1fr auto;align-items:center;color:#fff;gap:12px;padding:0 18px}
    .topstat{font-size:clamp(18px,2.8vw,40px);font-weight:800;display:flex;align-items:baseline;gap:12px}.topstat span{font-size:.72em;font-weight:500;color:#d6d1ff}
    .topstat:nth-child(2){justify-content:center}.topstat:nth-child(3){justify-content:center}
    .bodygrid{min-height:0;display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:10px;position:relative}
    .map-wrap{min-width:0;min-height:0;background:#fff;display:flex;justify-content:center;align-items:center;position:relative;overflow:hidden}
    .map-host{max-height:100%;max-width:100%;display:flex;justify-content:center;align-items:center}.map-host canvas{display:block;max-width:100%;max-height:100%;object-fit:contain}
    .map-error{position:absolute;left:12px;top:12px;padding:8px;background:#fff;color:#900;font-size:12px}
    .sidebar{background:#fff;padding:10px;display:flex;flex-direction:column;gap:9px;overflow:auto;transition:width .2s}.sidebar.closed{display:none}
    .side-head{display:flex;justify-content:space-between;align-items:center;gap:6px}.side-head h2{font-size:17px;margin:0}.toggle{border:0;background:#171717;color:#fff;padding:9px 12px;font-weight:bold;cursor:pointer}
    .poster-box{border:2px solid #ddd;background:#f8f8f8;padding:8px;cursor:grab;user-select:none;display:grid;grid-template-columns:64px 1fr;gap:8px;align-items:center;min-height:116px}.poster-box:hover{border-color:#5c61ff}.poster-box:active{cursor:grabbing}.poster-box img{width:64px;height:96px;object-fit:cover;background:#eee}.poster-title{font-size:13px;font-weight:bold}.poster-deal{font-size:13px;color:#a10d23;font-weight:800;margin:4px 0}.poster-meta{font-size:11px;color:#444;line-height:1.5}.help{font-size:11px;color:#555;line-height:1.4;margin:0}
    .progress{position:absolute;left:14px;bottom:14px;z-index:2;background:#000;color:#fff;padding:8px 12px;font-size:13px;border:1px solid #fff}.progress b{color:#fff18b}.progress-track{height:6px;background:#555;margin-top:6px;width:210px}.progress-fill{height:100%;width:0;background:#d552ff}
    .overlay{position:fixed;inset:0;z-index:10;background:#000d;display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto}.overlay[hidden]{display:none}.dialog{max-width:590px;width:100%;background:#fff;padding:32px;border:8px solid #d454ff;box-shadow:10px 10px #ffeb70}.dialog.report-dialog{max-width:900px}.dialog h2{font-size:32px;margin:12px 0}.dialog p,.dialog li{line-height:1.55}.dialog ul{padding-left:22px}.start-button{background:#111;color:white;border:0;padding:14px 22px;font-weight:bold;cursor:pointer;margin-top:10px}.report-chart{width:100%;height:auto;display:block;background:#fff9e7;border:1px solid #ddd;margin:14px 0}.report-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.report-card{background:#f0edff;padding:10px;font-size:13px}.report-card b{display:block;font-size:19px;margin-top:4px}.spend-rows{display:flex;flex-wrap:wrap;gap:8px;font-size:12px}.spend-rows span{background:#eee;padding:6px 8px}
    @media(max-width:760px){.app{width:100vw;height:100vh;margin:0;padding:7px;grid-template-rows:52px 1fr}.bodygrid{grid-template-columns:1fr}.sidebar{position:absolute;z-index:4;right:0;top:0;bottom:0;width:min(260px,78vw);box-shadow:-5px 0 18px #0006}.sidebar.closed{display:none}.topbar{padding:0 4px;gap:4px}.topstat{display:block;font-size:17px;text-align:center}.topstat span{display:block;font-size:12px}.side-head{position:sticky;top:-10px;background:#fff;padding:4px 0}.progress{left:6px;bottom:6px}.progress-track{width:150px}}
  `;
  document.head.appendChild(style);
  app = document.createElement('main'); app.className='app';
  app.innerHTML = `<header class="topbar">
    <div class="topstat">TIMER <span class="timer">5:00</span></div><div class="topstat">CROWD <span class="crowd">0</span></div><div class="topstat">PROFIT/LOSS <span class="profit">$0</span></div>
    <button class="toggle open-toggle" type="button">DEALS</button></header>
    <div class="bodygrid"><div class="map-wrap"><div class="map-host"></div><p class="map-error" hidden>Map image could not be loaded (assets/mallmap.png).</p>
      <div class="progress">VISITORS <b class="visitor-count">0 / 300</b><div class="progress-track"><div class="progress-fill"></div></div><small class="cash-label">Cash: $220</small></div></div>
      <aside class="sidebar"><div class="side-head"><h2>AVAILABLE DEALS</h2><button class="toggle close-toggle" type="button">CLOSE</button></div><p class="help">Drag a poster onto a store. Bigger discounts pull a larger crowd, cost more, and expire sooner.</p><div class="poster-list"></div></aside>
    </div><div class="overlay" hidden><section class="dialog" role="dialog" aria-modal="true"></section></div>`;
  document.body.replaceChildren(app);
  mapHost=app.querySelector('.map-host'); sidebar=app.querySelector('.sidebar'); overlay=app.querySelector('.overlay');
  timerEl=app.querySelector('.timer'); crowdEl=app.querySelector('.crowd'); profitEl=app.querySelector('.profit'); visitorsEl=app.querySelector('.visitor-count'); cashEl=app.querySelector('.cash-label'); progressEl=app.querySelector('.progress-fill'); messageEl=app.querySelector('.map-error');
  app.querySelector('.open-toggle').onclick=()=>{sidebar.classList.toggle('closed');};
  app.querySelector('.close-toggle').onclick=()=>sidebar.classList.add('closed');
}

function renderPosters(){
  const list=app.querySelector('.poster-list'); list.replaceChildren();
  for(const p of posters){const card=document.createElement('div');card.className='poster-box';card.draggable=true;card.dataset.posterId=p.id;
    card.innerHTML=`<img src="${p.asset}" alt="${p.deal} poster"><div><div class="poster-title">${p.name}</div><div class="poster-deal">${p.deal}</div><div class="poster-meta">Placement: $${p.cost}<br>Lasts: ${p.duration}s<br>Brings: about ${p.traffic} shoppers</div></div>`;
    card.addEventListener('dragstart',e=>{draggedPoster=p.id;e.dataTransfer.setData('text/plain',String(p.id));e.dataTransfer.effectAllowed='copy';});
    card.addEventListener('dragend',()=>{draggedPoster=null;}); list.appendChild(card);
  }
}
function handleCanvasDrop(e){e.preventDefault();if(gameState!=='playing')return;const id=Number(e.dataTransfer.getData('text/plain'))||draggedPoster;if(!id)return;
  const rect=canvas.elt.getBoundingClientRect();const x=(e.clientX-rect.left)*width/rect.width,y=(e.clientY-rect.top)*height/rect.height;
  const i=stores.findIndex(s=>{const b=storeBounds(stores.indexOf(s));return x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;}); if(i>=0)applyPoster(i,id);
}
function applyPoster(index,id){const p=posters.find(x=>x.id===id);if(!p)return;if(cash<p.cost){messageEl.textContent=`Not enough cash for ${p.name} (need $${p.cost}).`;messageEl.hidden=false;setTimeout(()=>{messageEl.hidden=true;},1800);return;}
  cash-=p.cost;posterSpend+=p.cost;dealSpend[id]=(dealSpend[id]||0)+p.cost;profit-=p.cost;stores[index].poster=id;stores[index].remaining=p.duration;updateStats();
}
function showStartScreen(){gameState='start';overlay.hidden=false;const d=overlay.firstElementChild;d.innerHTML=`<div class="eyebrow">BLACK FRIDAY · MALL MANAGER</div><h2 id="dialog-title">How much is a crowd worth?</h2><p>You manage promotions at a mall on the biggest shopping day of the year. Fill the walkways, but try to keep the discounts from eating your profits.</p><ul><li>Drag deal posters from the Deals sidebar onto stores. Open the sidebar with the DEALS button.</li><li>Deals cost cash to place. Stronger deals attract more shoppers, but cost more and expire faster.</li><li>Shoppers generate sales while deals are active. Watch your crowd, cash, profit/loss, and visitor goal.</li><li>Reach <b>${visitorGoal} total visitors</b> and finish in profit within five minutes to win.</li></ul><p><b>Controls:</b> Mouse drag and drop. Posters and stores are original game graphics.</p><button class="start-button">START THE SHIFT</button>`;d.querySelector('button').onclick=startGame;}
function startGame(){stores.forEach(s=>{s.poster=null;s.remaining=0;});shoppers=[];timeLeft=shiftLength;visitors=0;exitedVisitors=0;profit=0;cash=220;grossRevenue=0;posterSpend=0;spawnRemainder=0;minuteReport=[];dealSpend=Object.fromEntries(posters.map(p=>[p.id,0]));minuteReportAt(0);gameState='playing';lastTick=performance.now();overlay.hidden=true;updateStats();}
function finishGame(){gameState='finished';minuteReportAt(0);overlay.hidden=false;const won=visitors>=visitorGoal&&profit>0;const d=overlay.firstElementChild;d.classList.add('report-dialog');d.innerHTML=`<div class="eyebrow">SHIFT COMPLETE · BUSINESS REPORT</div><h2>${won?'The mall is packed—and in the black.':'The mall has closed.'}</h2><p>${Math.floor(visitors)} visitors · ${profit<0?'Loss':'Profit'}: <b>${money(profit)}</b></p>${buildReportChart()}<div class="report-grid"><div class="report-card">Sales revenue<b>${money(grossRevenue)}</b></div><div class="report-card">Poster spend<b>${money(posterSpend)}</b></div><div class="report-card">Net profit / loss<b>${money(profit)}</b></div></div><p><b>Poster spend by deal:</b></p><div class="spend-rows">${posters.map(p=>`<span>${p.name}: ${money(dealSpend[p.id]||0)}</span>`).join('')}</div><p>${won?'You reached the visitor goal and finished profitably.':'The goal was 300 visitors and positive profit. Use the report to tune your deal mix.'}</p><button class="start-button">PLAY AGAIN</button>`;d.querySelector('button').onclick=()=>{d.classList.remove('report-dialog');startGame();};}
function updateGame(){if(gameState!=='playing')return;const now=performance.now();let elapsed=Math.min((now-lastTick)/1000,timeLeft);lastTick=now;
  const oldMinute=Math.floor((shiftLength-timeLeft)/60);timeLeft-=elapsed;const currentMinute=Math.floor((shiftLength-timeLeft)/60);for(let m=oldMinute+1;m<=currentMinute;m++)minuteReportAt(m);
  for(const s of stores)if(s.poster!==null){s.remaining-=elapsed;if(s.remaining<=0){s.poster=null;s.remaining=0;}}
  updateShoppers(elapsed);spawnVisitors(elapsed);if(timeLeft<=0){timeLeft=0;minuteReportAt(5);finishGame();}updateStats();}
function updateStats(){timerEl.textContent=`${Math.floor(timeLeft/60)}:${String(Math.ceil(timeLeft%60)).padStart(2,'0')}`;crowdEl.textContent=shoppers.length;profitEl.textContent=`${profit<0?'-':''}$${Math.abs(Math.floor(profit))}`;profitEl.style.color=profit>=0?'#fff18b':'#ff7a7a';visitorsEl.textContent=`${Math.floor(visitors)} / ${visitorGoal}`;cashEl.textContent=`Cash: $${Math.floor(cash)}`;progressEl.style.width=`${Math.min(100,visitors/visitorGoal*100)}%`;}

// Four mall entrances sit at the ends of the central walkways. Visitors route from an
// entrance to a deal store, browse at its doorway, then walk back out through an exit.
const exits=[{x:.1,y:.23},{x:.9,y:.23},{x:.1,y:.77},{x:.9,y:.77}];
function spawnVisitors(dt){const active=stores.map((s,i)=>({s,i,p:posters.find(p=>p.id===s.poster)})).filter(x=>x.p);
  // A small baseline trickle plus active deals determines entry flow.
  const rate=active.reduce((sum,x)=>sum+x.p.traffic/16,0);spawnRemainder+=rate*dt;
  while(spawnRemainder>=1){spawnRemainder-=1;const choice=active.length?weightedDeal(active):null;if(!choice)continue;const ex=exits[floor(random(exits.length))],door=storeDoor(choice.i,ex);shoppers.push({x:ex.x,y:ex.y,exit:ex,store:choice.i,door,state:'toStore',dwell:random(5,9),speed:random(.095,.15),dealId:choice.p.id});visitors++;}
}
function weightedDeal(active){let total=active.reduce((n,x)=>n+x.p.traffic,0),pick=random(total);for(const item of active){pick-=item.p.traffic;if(pick<=0)return item;}return active[active.length-1];}
function storeDoor(i,exit){const [x,y,w,h]=stores[i].area;const candidates=[{x:x+w/2,y:y+h+.012},{x:x+w/2,y:y-.012},{x:x-.012,y:y+h/2},{x:x+w+.012,y:y+h/2}];
  // Use the door facing the shared mall concourse for each group of stores.
  if(i<=4)return candidates[0];if(i>=12)return candidates[1];if(i>=5&&i<=8)return candidates[3];if(i===11)return candidates[2];if(i===9||i===10)return exit.x<.44?candidates[2]:candidates[3];return candidates[0];}
function updateShoppers(dt){for(let i=shoppers.length-1;i>=0;i--){const s=shoppers[i];if(s.state==='browsing'){s.dwell-=dt;if(s.dwell<=0){const ex=exits.slice().sort((a,b)=>dist(s.x,s.y,a.x,a.y)-dist(s.x,s.y,b.x,b.y))[0];s.exit=ex;s.state='leaving';}continue;}
    const target=s.state==='toStore'?s.door:s.exit;const dx=(target.x-s.x),dy=(target.y-s.y)*width/height,d=Math.hypot(dx,dy);if(d<.008){s.x=target.x;s.y=target.y;if(s.state==='toStore'){s.state='browsing';const sale=random(3,8);grossRevenue+=sale;cash+=sale;profit+=sale;}else{shoppers.splice(i,1);exitedVisitors++;}continue;}
    const step=Math.min(d,s.speed*dt);s.x+=(dx/d)*step;s.y+=(dy/d)*step*height/width;
  }}
function minuteReportAt(minute){if(minuteReport.some(x=>x.minute===minute))return;const prev=minuteReport[minuteReport.length-1]||{visitors:0,exited:0};minuteReport.push({minute,visitors:Math.floor(visitors),exited:exitedVisitors,newVisitors:Math.floor(visitors)-prev.visitors,newExits:exitedVisitors-prev.exited,profit:Math.round(profit),revenue:Math.round(grossRevenue),spend:Math.round(posterSpend)});}
function money(n){return `${n<0?'−':''}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;}
function buildReportChart(){const rows=minuteReport.slice().sort((a,b)=>a.minute-b.minute);if(!rows.length)return '';const W=820,H=260,L=52,R=24,T=26,B=42,plotW=W-L-R,plotH=H-T-B,maxVisitors=Math.max(10,...rows.flatMap(r=>[r.newVisitors,r.newExits])),maxAbs=Math.max(10,...rows.map(r=>Math.abs(r.profit)));
  const barW=plotW/5*.42;const bars=rows.map(r=>{const center=L+r.minute/5*plotW;const bh1=r.newVisitors/maxVisitors*plotH,bh2=r.newExits/maxVisitors*plotH;return `<rect x="${center-barW}" y="${T+plotH-bh1}" width="${barW}" height="${bh1}" fill="#c64cff" opacity=".85"><title>Minute ${r.minute}: ${r.newVisitors} arrivals</title></rect><rect x="${center}" y="${T+plotH-bh2}" width="${barW}" height="${bh2}" fill="#41b8c5" opacity=".85"><title>Minute ${r.minute}: ${r.newExits} departures</title></rect>`;}).join('');
  const pts=rows.map(r=>`${L+r.minute/5*plotW},${T+plotH-(r.profit+maxAbs)/(2*maxAbs)*plotH}`).join(' ');const labels=Array.from({length:6},(_,m)=>`<text x="${L+m/5*plotW}" y="${H-13}" text-anchor="middle" font-size="12">${m}m</text>`).join('');
  return `<svg class="report-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Visitors entering and leaving each minute shown as bars, with profit or loss over time as a line"><text x="${L}" y="17" font-size="13" font-weight="bold">MALL FOOT TRAFFIC BY MINUTE</text><line x1="${L}" y1="${T+plotH}" x2="${W-R}" y2="${T+plotH}" stroke="#555"/>${[0,.5,1].map(v=>`<line x1="${L}" y1="${T+plotH-v*plotH}" x2="${W-R}" y2="${T+plotH-v*plotH}" stroke="#ddd"/>`).join('')}${bars}<polyline points="${pts}" fill="none" stroke="#ff4e5f" stroke-width="4" stroke-linejoin="round"/>${rows.map(r=>`<circle cx="${L+r.minute/5*plotW}" cy="${T+plotH-(r.profit+maxAbs)/(2*maxAbs)*plotH}" r="4" fill="#ff4e5f"><title>Minute ${r.minute}: ${money(r.profit)} profit/loss</title></circle>`).join('')}${labels}<text x="${W-R-230}" y="17" fill="#c64cff" font-size="12">■ arrivals</text><text x="${W-R-160}" y="17" fill="#168b99" font-size="12">■ departures</text><text x="${W-R-70}" y="17" fill="#ff4e5f" font-size="12">━ P/L</text></svg>`;}
function mapWidth(){return Math.max(220,Math.min(1100,mapHost.clientWidth||800));}function mapHeight(){return Math.floor(mapWidth()*1200/1864);}
function draw(){if(gameState==='playing')updateGame();background('#fff');drawMap();moveShoppers();}
function drawMap(){if(mallImage?.complete&&mallImage.naturalWidth)drawingContext.drawImage(mallImage,0,0,width,height);for(let i=0;i<stores.length;i++){const b=storeBounds(i),s=stores[i],p=posters.find(p=>p.id===s.poster);noFill();stroke(p?p.color:'#ffffff');strokeWeight(p?4:1);rect(b.x+2,b.y+2,b.w-4,b.h-4);noStroke();fill(0,170);rect(b.x+b.w/2-31,b.y+b.h/2-13,62,26,3);fill('#fff');textAlign(CENTER,CENTER);textStyle(BOLD);textSize(constrain(width*.018,8,13));text(p?`${p.deal} ${Math.ceil(s.remaining)}s`:`STORE ${String(i+1).padStart(2,'0')}`,b.x+b.w/2,b.y+b.h/2);}
  textStyle(BOLD);textSize(constrain(width*.014,7,10));textAlign(CENTER,CENTER);for(const e of exits){fill('#1d252d');noStroke();rect(e.x*width-19,e.y*height-8,38,16,3);fill('#fff');text('EXIT',e.x*width,e.y*height);}}
function storeBounds(i){const [x,y,w,h]=stores[i].area;return{x:x*width,y:y*height,w:w*width,h:h*height};}
function moveShoppers(){for(const s of shoppers){noStroke();fill(s.state==='browsing'?'#ff3655':'#26354b');circle(s.x*width,s.y*height,constrain(width*.009,5,10));if(s.state==='browsing'){fill('#fff');circle(s.x*width,s.y*height,constrain(width*.0035,2,4));}}}
function windowResized(){if(!mapHost)return;resizeCanvas(mapWidth(),mapHeight());}
