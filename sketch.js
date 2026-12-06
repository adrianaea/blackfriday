// Black Friday: a culture-jamming game about hijacking retail ads.
const posters = [
  {
    id: 1,
    name: "Bargain Bin",
    deal: "2% OFF",
    discount: 0.02,
    basket: 100,
    items: 1,
    traffic: 1,
    duration: 90,
    asset: "assets/SALE_1.png",
    color: "#560000",
  },
  {
    id: 2,
    name: "Buy 6, Get 1",
    deal: "BUY 6 GET 1",
    discount: 1 / 7,
    basket: 700,
    items: 7,
    traffic: 3,
    duration: 65,
    asset: "assets/SALE_2.png",
    color: "#cb4e0a",
  },
  {
    id: 3,
    name: "3% Off Clearance",
    deal: "3% Off Clearance",
    discount: 0.03,
    basket: 700,
    items: 1,
    traffic: 2,
    duration: 65,
    asset: "assets/SALE_3.png",
    color: "#cbbe0a",
  },
  {
    id: 4,
    name: "Buy One, Get One",
    deal: "BOGO FREE",
    discount: 0.5,
    basket: 100,
    items: 2,
    traffic: 15,
    duration: 25,
    asset: "assets/SALE_4.png",
    color: "#5cff64",
  },
  {
    id: 5,
    name: "20% Off Sale",
    deal: "20% Off Sale",
    discount: 0.2,
    basket: 100,
    items: 4,
    traffic: 15,
    duration: 25,
    asset: "assets/SALE_5.png",
    color: "#06b153",
  },
  {
    id: 6,
    name: "Members SALE",
    deal: "50% Off",
    discount: 0.5,
    basket: 100,
    items: 4,
    traffic: 10,
    duration: 25,
    asset: "assets/SALE_6.png",
    color: "#004d2a",
  },
  {
    id: 7,
    name: "Free Gift",
    deal: "Free Gift With Purchase",
    discount: 0.8,
    basket: 100,
    items: 2,
    traffic: 15,
    duration: 20,
    asset: "assets/SALE_7.png",
    color: "#5cf1ff",
  },
  {
    id: 8,
    name: "Out of This World",
    deal: "75% off",
    discount: 0.75,
    basket: 100,
    items: 6,
    traffic: 15,
    duration: 20,
    asset: "assets/SALE_10.png",
    color: "#0097c1",
  },
  {
    id: 9,
    name: "Everything $5",
    deal: "Everything $5",
    discount: 0.9, // pay $10 of a $100 basket (2 items at $5)
    basket: 100,
    items: 2,
    traffic: 20,
    duration: 15,
    asset: "assets/SALE_8.png",
    color: "#00197f",
  },
  {
    id: 10,
    name: "Everything Must Go",
    deal: "90% OFF",
    discount: 0.9,
    basket: 100,
    items: 1,
    traffic: 25,
    duration: 15,
    asset: "assets/SALE_9.png",
    color: "#f45cff",
  },
  {
    id: "weak",
    name: "Mall's Original Ad",
    deal: "2% OFF",
    discount: 0.02,
    basket: 100,
    items: 1,
    traffic: 1.5,
    duration: Infinity,
    asset: "assets/SALE_1.png",
    color: "#a4a4a4",
    available: false,
  },
];

// Store rectangles follow the supplied mall map, as fractions of its dimensions.
const storeAreas = [
  [0.087, 0.059, 0.112, 0.13],
  [0.207, 0.059, 0.202, 0.13],
  [0.418, 0.059, 0.113, 0.13],
  [0.538, 0.059, 0.154, 0.13],
  [0.701, 0.059, 0.213, 0.13],
  [0.074, 0.28, 0.17, 0.133],
  [0.074, 0.418, 0.17, 0.096],
  [0.074, 0.519, 0.17, 0.069],
  [0.074, 0.593, 0.17, 0.125],
  [0.388, 0.301, 0.117, 0.147],
  [0.388, 0.55, 0.117, 0.147],
  [0.626, 0.314, 0.298, 0.37],
  [0.087, 0.811, 0.213, 0.13],
  [0.309, 0.811, 0.153, 0.13],
  [0.471, 0.811, 0.112, 0.13],
  [0.591, 0.811, 0.202, 0.13],
  [0.802, 0.811, 0.112, 0.13],
];
const stores = storeAreas.map((area, i) => ({
  name: `STORE ${String(i + 1).padStart(2, "0")}`,
  area,
  poster: null,
  originalPoster: null,
  remaining: 0,
}));
const shiftLength = 300;
const visitorGoal = 1000,
  savingsGoal = 100000;
let gameState = "start",
  timeLeft = shiftLength,
  visitors = 0,
  exitedVisitors = 0,
  regularPurchases = 0,
  itemsBought = 0,
  profit = 0,
  grossRevenue = 0,
  inventoryCost = 0,
  shopperSavings = 0,
  lastTick = 0;
let shoppers = [],
  mallImage,
  canvas,
  mapHost,
  sidebar,
  overlay,
  app,
  draggedPoster = null,
  spawnRemainder = 0;
let security = null,
  securityStatus,
  securityMessageTime = 0,
  postersRemoved = 0;
const posterArt = new Map();
let balanceEl,
  balanceFillEl,
  balanceMarkerEl,
  balanceLabelEl,
  incidentEl,
  balanceScore = 0,
  balanceEventCooldown = 0,
  balanceMessageTime = 0;
let minuteReport = [],
  balanceHistory = [],
  balanceSampleTime = 0,
  dealPurchases = {},
  dealSavings = {},
  dealItems = {},
  posterUses = {};
let timerEl,
  crowdEl,
  itemsEl,
  savedTotalEl,
  visitorsEl,
  savingsEl,
  progressEl,
  savingsProgressEl,
  messageEl,
  finishButton;

function setup() {
  buildInterface();
  mallImage = new Image();
  mallImage.onload = () => {
    document.querySelector(".map-error").hidden = true;
  };
  mallImage.onerror = () => {
    const e = document.querySelector(".map-error");
    e.hidden = false;
  };
  mallImage.src = "assets/mallmap.png";
  for (const p of posters) {
    const img = new Image();
    img.src = p.asset;
    posterArt.set(p.id, img);
  }
  canvas = createCanvas(mapWidth(), mapHeight());
  canvas.parent(mapHost);
  canvas.elt.setAttribute(
    "aria-label",
    "Mall map. Drag a deal poster onto a store to place it.",
  );
  canvas.elt.addEventListener("dragover", (e) => {
    if (gameState === "playing") e.preventDefault();
  });
  canvas.elt.addEventListener("drop", handleCanvasDrop);
  pixelDensity(1);
  renderPosters();
  updateStats();
  showStartScreen();
}

function buildInterface() {
  app = document.querySelector(".app");
  mapHost = app.querySelector(".map-host");
  sidebar = app.querySelector(".sidebar");
  overlay = app.querySelector(".overlay");
  timerEl = app.querySelector(".timer");
  itemsEl = app.querySelector(".items-bought");
  visitorsEl = app.querySelectorAll(".visitor-count");
  savingsEl = app.querySelector(".savings-count");
  progressEl = app.querySelector(".progress-fill");
  savingsProgressEl = app.querySelector(".savings-fill");
  balanceEl = app.querySelector(".balance-meter");
  balanceFillEl = app.querySelector(".balance-fill");
  balanceMarkerEl = app.querySelector(".balance-marker");
  balanceLabelEl = app.querySelector(".balance-state");
  incidentEl = app.querySelector(".incident-banner");
  messageEl = app.querySelector(".map-error");
  securityStatus = app.querySelector(".security-status");
  finishButton = app.querySelector(".finish-button");
  finishButton.onclick = finishGame;
}

function renderPosters() {
  const list = app.querySelector(".poster-list");
  list.replaceChildren();
  for (const p of posters.filter((item) => item.available !== false)) {
    const card = document.createElement("div");
    card.className = "poster-box";
    // Let the whole deal card act as the handle, while showing only its poster
    // artwork as the drag preview.
    card.draggable = true;
    card.dataset.posterId = p.id;
    card.innerHTML = `<img src="${p.asset}" alt="${p.deal} poster"><div><div class="poster-title">${p.name}</div><div class="poster-deal">${p.deal}</div><div class="poster-meta">Saves shoppers: ${Math.round(p.discount * 100)}%<br>Lasts: ${p.duration}s<br>Appeal: ${p.traffic}/25</div></div>`;
    const posterImage = card.querySelector("img");
    posterImage.draggable = false;
    posterImage.classList.add("poster-art-drag");
    card.addEventListener("dragstart", (e) => {
      draggedPoster = p.id;
      e.dataTransfer.setData("text/plain", String(p.id));
      e.dataTransfer.effectAllowed = "copy";
      if (posterImage.complete && posterImage.naturalWidth) {
        e.dataTransfer.setDragImage(
          posterImage,
          posterImage.width / 2,
          posterImage.height / 2,
        );
      }
    });
    card.addEventListener("dragend", () => {
      draggedPoster = null;
    });
    list.appendChild(card);
  }
}
function handleCanvasDrop(e) {
  e.preventDefault();
  if (gameState !== "playing") return;
  const id = Number(e.dataTransfer.getData("text/plain")) || draggedPoster;
  if (!id) return;
  const rect = canvas.elt.getBoundingClientRect();
  const x = ((e.clientX - rect.left) * width) / rect.width,
    y = ((e.clientY - rect.top) * height) / rect.height;
  const i = stores.findIndex((s) => {
    const b = storeBounds(stores.indexOf(s));
    return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
  });
  if (i >= 0) applyPoster(i, id);
}
function applyPoster(index, id) {
  const p = posters.find((x) => x.id === id);
  if (!p) return;
  stores[index].poster = id;
  stores[index].remaining = p.duration;
  posterUses[id] = (posterUses[id] || 0) + 1;
  updateStats();
}
function showStartScreen() {
  gameState = "start";
  overlay.hidden = false;
  const d = overlay.firstElementChild;
  d.innerHTML = `<div class="eyebrow">BLACK FRIDAY · AD HIJACKER</div><h2 id="dialog-title">Too Good To Be True?</h2><p>You're an ordinary shopper who has had enough of disappointing sales. Take over the mall's ads and give shoppers the deals they deserve.</p><ul><li>Most stores have no deal, and two or three have a weak 2% sale. Replace an ad by dragging a deal poster onto a storefront; the poster artwork follows your cursor.</li><li>Stores without hijacked ads still get occasional customers buying small items. Strong promotions attract much bigger crowds.</li><li>Keep an eye on the amount shoppers save and the number of items they buy. Buy-one-get-one deals add two items; Buy 6, Get 1 adds seven.</li><li>Security moves faster than shoppers. It targets your strongest hijacked deal, warns you at the store, then restores that store's original ad. You can hijack it again.</li><li>Bring in <b>${visitorGoal} shoppers</b> and help them save <b>${money(savingsGoal)}</b> before the five-minute Black Friday rush ends.</li></ul><p><b>Controls:</b> Drag a deal poster onto a store. Help shoppers take home more for less.</p><button class="start-button">START THE HIJACK</button>`;
  d.querySelector("button").onclick = startGame;
}
function startGame() {
  stores.forEach((s) => {
    s.poster = null;
    s.originalPoster = null;
    s.remaining = 0;
  });
  const weakStoreIndexes = stores.map((_, i) => i);
  const weakStoreCount = floor(random(2, 4));
  for (let i = 0; i < weakStoreCount; i++) {
    const selected = floor(random(weakStoreIndexes.length));
    const store = stores[weakStoreIndexes.splice(selected, 1)[0]];
    store.originalPoster = "weak";
    store.poster = "weak";
  }
  shoppers = [];
  timeLeft = shiftLength;
  visitors = 0;
  exitedVisitors = 0;
  regularPurchases = 0;
  itemsBought = 0;
  profit = 0;
  grossRevenue = 0;
  inventoryCost = 0;
  shopperSavings = 0;
  spawnRemainder = 0;
  postersRemoved = 0;
  minuteReport = [];
  balanceHistory = [{ second: 0, score: balanceScore }];
  balanceSampleTime = 0;
  dealPurchases = Object.fromEntries(posters.map((p) => [p.id, 0]));
  dealSavings = Object.fromEntries(posters.map((p) => [p.id, 0]));
  dealItems = Object.fromEntries(posters.map((p) => [p.id, 0]));
  posterUses = Object.fromEntries(posters.map((p) => [p.id, 0]));
  securityMessageTime = 0;
  balanceScore = 0;
  balanceEventCooldown = 7;
  balanceMessageTime = 0;
  incidentEl.hidden = true;
  securityStatus.textContent = "SECURITY PATROL";
  minuteReportAt(0);
  gameState = "playing";
  finishButton.disabled = false;
  security = createSecurity();
  lastTick = performance.now();
  overlay.hidden = true;
  updateStats();
}
function finishGame() {
  if (gameState !== "playing") return;
  gameState = "finished";
  finishButton.disabled = true;
  const elapsedShift = shiftLength - timeLeft;
  const lastBalanceSample = balanceHistory[balanceHistory.length - 1];
  if (!lastBalanceSample || lastBalanceSample.second < elapsedShift) {
    balanceHistory.push({ second: elapsedShift, score: balanceScore });
  } else {
    lastBalanceSample.score = balanceScore;
  }
  const reportMinute = Math.min(5, Math.ceil(elapsedShift / 60));
  minuteReportAt(reportMinute, true);
  overlay.hidden = false;
  const won = visitors >= visitorGoal && shopperSavings >= savingsGoal;
  const d = overlay.firstElementChild;
  d.classList.add("report-dialog");
  d.innerHTML = `<div class="eyebrow">SHIFT COMPLETE · SHOPPER REPORT</div><h2>${won ? "The shoppers won. The mall had a day." : "The mall has closed."}</h2>${buildReportChart()}<div class="report-grid"><div class="report-card">Shopper savings<b>${money(shopperSavings)}</b></div><div class="report-card">Visitors<b>${Math.floor(visitors).toLocaleString("en-US")}</b></div><div class="report-card">Items bought<b>${itemsBought.toLocaleString("en-US")}</b></div><div class="report-card">Shoppers spent<b>${money(grossRevenue)}</b></div></div><p>${postersRemoved} ads reset by security.</p><p><b>Items by offer:</b></p><div class="spend-rows"><span>No-sale small items: ${regularPurchases} bought</span><span>Original 2% ads: ${dealItems.weak || 0} items · ${money(dealSavings.weak || 0)} saved</span>${posters
    .filter((p) => p.available !== false)
    .map(
      (p) =>
        `<span>${posterUses[p.id] || 0} [${p.name}: ${dealItems[p.id] || 0} items · ${money(dealSavings[p.id] || 0)} saved]</span>`,
    )
    .join(
      "",
    )}</div><p>These deals saved shoppers ${money(shopperSavings)} off sticker prices, but they still spent ${money(grossRevenue)}. How many extra items felt worth it because they were on sale?</p><p>${won ? "You met both goals." : "Goal: 1000 shoppers and $100,000 saved. Keep improving the deals and help more shoppers take items home."}</p><button class="start-button">PLAY AGAIN</button>`;
  d.querySelector("button").onclick = () => {
    d.classList.remove("report-dialog");
    showStartScreen();
  };
}
function updateGame() {
  if (gameState !== "playing") return;
  const now = performance.now();
  let elapsed = Math.min((now - lastTick) / 1000, timeLeft);
  lastTick = now;
  const oldMinute = Math.floor((shiftLength - timeLeft) / 60);
  timeLeft -= elapsed;
  const currentMinute = Math.floor((shiftLength - timeLeft) / 60);
  for (let m = oldMinute + 1; m <= currentMinute; m++) minuteReportAt(m);
  for (const s of stores)
    if (s.poster !== null && s.remaining > 0) {
      s.remaining -= elapsed;
      if (s.remaining <= 0) {
        s.poster = s.originalPoster;
        s.remaining = 0;
      }
    }
  updateShoppers(elapsed);
  spawnVisitors(elapsed);
  updateSecurity(elapsed);
  updateCrowdBalance(elapsed);
  balanceSampleTime += elapsed;
  if (balanceSampleTime >= 0.5) {
    balanceHistory.push({ second: shiftLength - timeLeft, score: balanceScore });
    balanceSampleTime %= 0.5;
  }
  if (timeLeft <= 0) {
    timeLeft = 0;
    minuteReportAt(5);
    finishGame();
  }
  updateStats();
}
function updateStats() {
  timerEl.textContent = `${Math.floor(timeLeft / 60)}:${String(Math.ceil(timeLeft % 60)).padStart(2, "0")}`;
  itemsEl.textContent = itemsBought.toLocaleString("en-US");
  visitorsEl.forEach((el) => {
    el.textContent = `${Math.floor(visitors)} / ${visitorGoal}`;
  });
  savingsEl.textContent = `${money(shopperSavings)} / ${money(savingsGoal)}`;
  progressEl.style.width = `${Math.min(100, (visitors / visitorGoal) * 100)}%`;
  savingsProgressEl.style.width = `${Math.min(100, (shopperSavings / savingsGoal) * 100)}%`;
  const state =
    balanceScore < QUIET_BELOW
      ? "TOO QUIET"
      : balanceScore >= CHAOS_FROM
        ? "CHAOS"
        : "BALANCED";
  balanceLabelEl.textContent = state;
  balanceEl.dataset.state = state.toLowerCase().replaceAll(" ", "-");
  balanceFillEl.style.height = `${balanceScore}%`;
  balanceMarkerEl.style.bottom = `${balanceScore}%`;
}

const HOT_TRAFFIC = 20; // deals at or above this count as "great deals" that can cause chaos
const MILD_TRAFFIC = 10; // deals between this and HOT_TRAFFIC are "balanced deals"
const WEAK_TRAFFIC = 5;  // deals below this don't affect balance
const QUIET_BELOW = 30;
const CHAOS_FROM = 75;
const CHAOS_STORES = 8; // great deals needed before chaos is possible

function updateCrowdBalance(dt) {
  let great = 0,  // traffic >= HOT_TRAFFIC (great deals)
    balanced = 0, // traffic >= MILD_TRAFFIC and < HOT_TRAFFIC (balanced deals)
    weak = 0;     // traffic < MILD_TRAFFIC (weak deals - don't affect balance)
  
  for (const store of stores) {
    const p = posters.find((item) => item.id === store.poster);
    if (!p || p.available === false) continue; // mall's original ads don't count
    
    if (p.traffic >= HOT_TRAFFIC) great++;
    else if (p.traffic >= MILD_TRAFFIC) balanced++;
    else weak++;
  }

  // Weak deals don't contribute to balance - mall stays at 1-3 people
  // Balanced deals add to traffic smoothly - 20% deal on each store adds 4 points
  // Great deals add more and can trigger chaos if 7+ stores have them
  let target = balanced * 4 + great * 16 + constrain(shoppers.length / 80, 0, 1) * 8;
  
  // Only allow chaos if we have CHAOS_STORES or more great deals
  if (great < CHAOS_STORES) target = Math.min(target, CHAOS_FROM - 1);
  
  target = constrain(target, 0, 100);

  // ease toward the target so the meter moves smoothly instead of jumping
  balanceScore += (target - balanceScore) * Math.min(1, dt * 1.5);

  balanceEventCooldown = Math.max(0, balanceEventCooldown - dt);
  balanceMessageTime = Math.max(0, balanceMessageTime - dt);

  if (balanceEventCooldown <= 0 && balanceScore >= CHAOS_FROM) {
    const incidents = [
      "A fight has erupted over the last half-price toaster! Security, move in!",
      "Shoppers are rushing the door for the penny deals. The crowd is getting rough!",
      "A tug-of-war over the best bargain has broken out. Keep the crowd under control!",
    ];
    showBalanceMessage(random(incidents), "chaos");
    balanceEventCooldown = random(18, 28);
  } else if (balanceEventCooldown <= 0 && balanceScore < QUIET_BELOW) {
    const quietMessages = [
      "It's too quiet. These deals need more appeal!",
      "Shoppers need a reason to come in.",
      "The food court is echoing. Try a stronger deal.",
    ];
    showBalanceMessage(random(quietMessages), "quiet");
    balanceEventCooldown = random(17, 25);
  }

  if (balanceMessageTime <= 0) incidentEl.hidden = true;
}

function showBalanceMessage(message, type) {
  incidentEl.textContent = message;
  incidentEl.dataset.state = type;
  incidentEl.hidden = false;
  balanceMessageTime = 5;
}

// Shoppers enter at the mall perimeter, visit a store's one fixed doorway, and leave
// through an exit. Routes are planned around the store footprints in the map.
const exits = [
  { x: 0.1, y: 0.23 },
  { x: 0.9, y: 0.23 },
  { x: 0.1, y: 0.77 },
  { x: 0.9, y: 0.77 },
];
function spawnVisitors(dt) {
  const options = stores.map((s, i) => ({
    s,
    i,
    p: posters.find((p) => p.id === s.poster),
  }));
  // Stores without a hijacked ad still draw a tiny trickle of regular shoppers.
  // Each active deal adds a much larger stream on top of that baseline.
  const rate = options.reduce(
    (sum, x) => sum + (x.p?.traffic / 16 || 0) + 0.01,
    0,
  );
  spawnRemainder += rate * dt;
  while (spawnRemainder >= 1) {
    spawnRemainder -= 1;
    const choice = weightedStore(options);
    const ex = exits[floor(random(exits.length))],
      start = {
        x: constrain(ex.x + random(-0.025, 0.025), 0.06, 0.94),
        y: ex.y + random(-0.012, 0.012),
      },
      door = storeDoor(choice.i),
      path = routeBetween(start, door);
    shoppers.push({
      x: start.x,
      y: start.y,
      exit: ex,
      store: choice.i,
      door,
      path,
      pathIndex: 0,
      state: "toStore",
      dwell: random(5, 9),
      speed: random(0.095, 0.15),
      phase: random(TWO_PI),
      phaseRate: random(1.2, 2.4),
      wander: random(0.018, 0.036),
      dealId: choice.p?.id ?? null,
    });
    visitors++;
  }
}
function weightedStore(options) {
  const weight = (x) => (x.p?.traffic / 16 || 0) + 0.01;
  let pick = random(options.reduce((sum, x) => sum + weight(x), 0));
  for (const item of options) {
    pick -= weight(item);
    if (pick <= 0) return item;
  }
  return options[options.length - 1];
}
function storeDoor(i) {
  const [x, y, w, h] = stores[i].area;
  const doors = [
    { x: x + w / 2, y: y + h + 0.012 },
    { x: x + w / 2, y: y - 0.012 },
    { x: x - 0.012, y: y + h / 2 },
    { x: x + w + 0.012, y: y + h / 2 },
  ];
  if (i <= 4) return doors[0];
  if (i >= 12) return doors[1];
  if (i >= 5 && i <= 8) return doors[3];
  return doors[2];
}

const nav = { x0: 0.04, y0: 0.18, step: 0.01, cols: 91, rows: 65 };
function walkablePoint(x, y) {
  if (x < 0.055 || x > 0.945 || y < 0.19 || y > 0.81) return false;
  return !storeAreas.some(
    ([sx, sy, sw, sh]) =>
      x >= sx - 0.006 &&
      x <= sx + sw + 0.006 &&
      y >= sy - 0.006 &&
      y <= sy + sh + 0.006,
  );
}
function closestWalkable(point) {
  let c = constrain(Math.round((point.x - nav.x0) / nav.step), 0, nav.cols - 1),
    r = constrain(Math.round((point.y - nav.y0) / nav.step), 0, nav.rows - 1);
  for (let radius = 0; radius < 12; radius++)
    for (let dy = -radius; dy <= radius; dy++)
      for (let dx = -radius; dx <= radius; dx++) {
        if (radius && Math.max(Math.abs(dx), Math.abs(dy)) !== radius) continue;
        const x = c + dx,
          y = r + dy;
        if (x < 0 || x >= nav.cols || y < 0 || y >= nav.rows) continue;
        const px = nav.x0 + x * nav.step,
          py = nav.y0 + y * nav.step;
        if (walkablePoint(px, py)) return y * nav.cols + x;
      }
  return null;
}
function routeBetween(start, end) {
  const from = closestWalkable(start),
    to = closestWalkable(end);
  if (from === null || to === null) return [end];
  const total = nav.cols * nav.rows,
    parent = new Int32Array(total),
    visited = new Uint8Array(total),
    queue = new Int32Array(total);
  parent.fill(-1);
  let head = 0,
    tail = 0;
  queue[tail++] = from;
  visited[from] = 1;
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  while (head < tail && !visited[to]) {
    const n = queue[head++],
      x = n % nav.cols,
      y = Math.floor(n / nav.cols);
    for (const [dx, dy] of dirs) {
      const cx = x + dx,
        cy = y + dy;
      if (cx < 0 || cx >= nav.cols || cy < 0 || cy >= nav.rows) continue;
      const next = cy * nav.cols + cx;
      if (
        visited[next] ||
        !walkablePoint(nav.x0 + cx * nav.step, nav.y0 + cy * nav.step)
      )
        continue;
      visited[next] = 1;
      parent[next] = n;
      queue[tail++] = next;
    }
  }
  if (!visited[to]) return [end];
  const nodes = [];
  for (let n = to; n !== from; n = parent[n]) nodes.push(n);
  nodes.reverse();
  const raw = nodes
    .map((n) => ({
      x: nav.x0 + (n % nav.cols) * nav.step,
      y: nav.y0 + Math.floor(n / nav.cols) * nav.step,
    }))
    .concat([end]);
  const smooth = [];
  let anchor = start,
    index = 0;
  while (index < raw.length) {
    let far = index;
    for (let j = raw.length - 1; j >= index; j--) {
      if (clearSegment(anchor, raw[j])) {
        far = j;
        break;
      }
    }
    smooth.push(raw[far]);
    anchor = raw[far];
    index = far + 1;
  }
  return smooth;
}
function clearSegment(a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.004));
  for (let k = 1; k <= steps; k++) {
    const t = k / steps;
    if (!walkablePoint(a.x + dx * t, a.y + dy * t)) return false;
  }
  return true;
}
function updateShoppers(dt) {
  for (let i = shoppers.length - 1; i >= 0; i--) {
    const s = shoppers[i];
    if (s.state === "browsing") {
      s.dwell -= dt;
      if (s.dwell <= 0) {
        const ex = exits
          .slice()
          .sort(
            (a, b) =>
              Math.hypot(s.x - a.x, ((s.y - a.y) * height) / width) -
              Math.hypot(s.x - b.x, ((s.y - b.y) * height) / width),
          )[0];
        s.exit = ex;
        s.path = routeBetween({ x: s.x, y: s.y }, ex);
        s.pathIndex = 0;
        s.state = "leaving";
      }
      continue;
    }
    const target = s.path[s.pathIndex];
    if (!target) {
      if (s.state === "toStore") {
        // Only count a store visit once the shopper is actually at the doorway.
        if (
          Math.hypot(s.door.x - s.x, ((s.door.y - s.y) * height) / width) >
          0.015
        ) {
          s.retries = (s.retries || 0) + 1;
          if (s.retries <= 4) {
            s.path = routeBetween({ x: s.x, y: s.y }, s.door);
            s.pathIndex = 0;
            continue;
          }
        }
        s.x = s.door.x;
        s.y = s.door.y;
        s.state = "browsing";
        const p = posters.find((item) => item.id === s.dealId);
        if (p) {
          const saved = p.basket * p.discount,
            paid = p.basket - saved,
            cost = p.basket * 0.62;
          itemsBought += p.items;
          shopperSavings += saved;
          grossRevenue += paid;
          inventoryCost += cost;
          profit += paid - cost;
          dealPurchases[p.id]++;
          dealSavings[p.id] += saved;
          dealItems[p.id] += p.items;
        } else {
          const smallBasket = 12;
          itemsBought++;
          grossRevenue += smallBasket;
          inventoryCost += smallBasket * 0.62;
          profit += smallBasket * 0.38;
          regularPurchases++;
        }
      } else {
        shoppers.splice(i, 1);
        exitedVisitors++;
      }
      continue;
    }
    const dx = target.x - s.x,
      dy = ((target.y - s.y) * height) / width,
      d = Math.hypot(dx, dy);
    if (d < 0.005) {
      s.x = target.x;
      s.y = target.y;
      s.pathIndex++;
      continue;
    }
    const fx = dx / d,
      fy = dy / d;
    s.phase += dt * s.phaseRate;
    let vx = fx * s.speed - fy * Math.sin(s.phase) * s.wander,
      vy = fy * s.speed + fx * Math.sin(s.phase) * s.wander;
    for (let j = 0; j < shoppers.length; j++) {
      if (j === i) continue;
      const o = shoppers[j],
        rx = s.x - o.x,
        ry = ((s.y - o.y) * height) / width,
        r = Math.hypot(rx, ry);
      if (r > 0 && r < 0.022) {
        const force = ((0.022 - r) / 0.022) * 0.055;
        vx += (rx / r) * force;
        vy += (ry / r) * force;
      }
    }
    const v = Math.hypot(vx, vy),
      cap = s.speed * 1.25;
    if (v > cap) {
      vx = (vx / v) * cap;
      vy = (vy / v) * cap;
    }
    const step = Math.min(s.speed * dt, d),
      nx = s.x + (vx / v) * step,
      ny = s.y + ((vy / v) * step * width) / height;
    if (walkablePoint(nx, ny)) {
      s.x = nx;
      s.y = ny;
    } else {
      const fxn = s.x + fx * step,
        fyn = s.y + (fy * step * width) / height;
      if (walkablePoint(fxn, fyn)) {
        s.x = fxn;
        s.y = fyn;
      } else s.pathIndex++;
    }
  }
}
function createSecurity() {
  const start = { x: 0.5, y: 0.23 };
  return {
    x: start.x,
    y: start.y,
    path: routeBetween(start, exits[0]),
    pathIndex: 0,
    state: "patrol",
    patrolIndex: 0,
    targetStore: null,
    wait: 0,
    cooldown: 0,
    speed: 0.15,
  };
}
function setSecurityMessage(message, duration = 0) {
  securityStatus.textContent = message;
  securityMessageTime = duration;
}
function updateSecurity(dt) {
  if (!security) return;
  if (securityMessageTime > 0) {
    securityMessageTime -= dt;
    if (securityMessageTime <= 0) {
      securityStatus.textContent =
        security.state === "approach"
          ? `SECURITY HEADING TO STORE ${String(security.targetStore + 1).padStart(2, "0")}`
          : security.state === "watch"
            ? `SECURITY AT STORE ${String(security.targetStore + 1).padStart(2, "0")}`
            : "SECURITY PATROL";
    }
  }
  security.cooldown = Math.max(0, security.cooldown - dt);
  if (security.state === "watch") {
    security.wait -= dt;
    if (security.wait <= 0) {
      const store = stores[security.targetStore];
      if (store && store.poster !== store.originalPoster) {
        store.poster = store.originalPoster;
        store.remaining = 0;
        postersRemoved++;
        setSecurityMessage(
          `ORIGINAL AD RESTORED · STORE ${String(security.targetStore + 1).padStart(2, "0")}`,
          4,
        );
      } else setSecurityMessage("SECURITY PATROL", 2);
      security.cooldown = 20;
      const exit = exits
        .slice()
        .sort(
          (a, b) =>
            Math.hypot(
              security.x - a.x,
              ((security.y - a.y) * height) / width,
            ) -
            Math.hypot(security.x - b.x, ((security.y - b.y) * height) / width),
        )[0];
      security.path = routeBetween({ x: security.x, y: security.y }, exit);
      security.pathIndex = 0;
      security.state = "retreat";
    }
    return;
  }
  if (security.state === "patrol" && security.cooldown <= 0) {
    const active = stores
      .map((s, i) => ({ s, i, p: posters.find((p) => p.id === s.poster) }))
      .filter(
        (x) =>
          x.p && x.s.poster !== x.s.originalPoster && x.p.available !== false,
      )
      .sort((a, b) => b.p.traffic - a.p.traffic);
    if (active.length) {
      const target = active[0];
      security.targetStore = target.i;
      security.path = routeBetween(
        { x: security.x, y: security.y },
        storeDoor(target.i),
      );
      security.pathIndex = 0;
      security.state = "approach";
      setSecurityMessage(
        `SECURITY HEADING TO STORE ${String(target.i + 1).padStart(2, "0")}`,
      );
    }
  }
  const arrived = moveSecurityAlongPath(security, dt);
  if (!arrived) return;
  if (security.state === "approach") {
    security.state = "watch";
    security.wait = 2.8;
    setSecurityMessage(
      `SECURITY AT STORE ${String(security.targetStore + 1).padStart(2, "0")} · 3`,
      3,
    );
  } else if (security.state === "retreat") {
    security.state = "patrol";
    security.targetStore = null;
    security.patrolIndex = (security.patrolIndex + 1) % exits.length;
    security.path = routeBetween(
      { x: security.x, y: security.y },
      exits[security.patrolIndex],
    );
    security.pathIndex = 0;
  } else if (security.state === "patrol") {
    security.patrolIndex = (security.patrolIndex + 1) % exits.length;
    security.path = routeBetween(
      { x: security.x, y: security.y },
      exits[security.patrolIndex],
    );
    security.pathIndex = 0;
  }
}
function moveSecurityAlongPath(actor, dt) {
  const target = actor.path[actor.pathIndex];
  if (!target) return true;
  const dx = target.x - actor.x,
    dy = ((target.y - actor.y) * height) / width,
    d = Math.hypot(dx, dy);
  if (d < 0.005) {
    actor.x = target.x;
    actor.y = target.y;
    actor.pathIndex++;
    return actor.pathIndex >= actor.path.length;
  }
  const step = Math.min(actor.speed * dt, d);
  actor.x += (dx / d) * step;
  actor.y += ((dy / d) * step * width) / height;
  return false;
}
function minuteReportAt(minute, force = false) {
  const existing = minuteReport.findIndex((x) => x.minute === minute);
  if (existing >= 0 && !force) return;
  const prev =
    existing > 0
      ? minuteReport[existing - 1]
      : minuteReport[0]?.minute === 0 && minute !== 0
        ? minuteReport[0]
        : { visitors: 0, exited: 0 };
  const row = {
    minute,
    visitors: Math.floor(visitors),
    exited: exitedVisitors,
    items: itemsBought,
    newVisitors: Math.floor(visitors) - prev.visitors,
    newExits: exitedVisitors - prev.exited,
    profit: Math.round(profit),
    revenue: Math.round(grossRevenue),
    savings: Math.round(shopperSavings),
  };
  if (existing >= 0) minuteReport[existing] = row;
  else minuteReport.push(row);
  minuteReport.sort((a, b) => a.minute - b.minute);
}
function money(n) {
  return `${n < 0 ? "−" : ""}$${Math.abs(Math.round(n)).toLocaleString("en-US")}`;
}
function buildReportChart() {
  const rows = minuteReport.slice().sort((a, b) => a.minute - b.minute);
  if (!rows.length) return "";
  const W = 820,
    H = 260,
    L = 52,
    R = 24,
    T = 26,
    B = 42,
    plotW = W - L - R,
    plotH = H - T - B,
    maxVisitors = Math.max(
      10,
      ...rows.flatMap((r) => [r.newVisitors, r.newExits]),
    ),
    maxSavings = Math.max(1, ...rows.map((r) => r.savings));
  const barW = (plotW / 5) * 0.42;
  const bars = rows
    .map((r) => {
      const center = L + (r.minute / 5) * plotW;
      const bh1 = (r.newVisitors / maxVisitors) * plotH,
        bh2 = (r.newExits / maxVisitors) * plotH;
      return `<rect x="${center - barW}" y="${T + plotH - bh1}" width="${barW}" height="${bh1}" fill="#c64cff" opacity=".85"><title>Minute ${r.minute}: ${r.newVisitors} arrivals</title></rect><rect x="${center}" y="${T + plotH - bh2}" width="${barW}" height="${bh2}" fill="#41b8c5" opacity=".85"><title>Minute ${r.minute}: ${r.newExits} departures</title></rect>`;
    })
    .join("");
  const pts = rows
    .map(
      (r) =>
        `${L + (r.minute / 5) * plotW},${T + plotH - (r.savings / maxSavings) * plotH}`,
    )
    .join(" ");
  const labels = Array.from(
    { length: 6 },
    (_, m) =>
      `<text x="${L + (m / 5) * plotW}" y="${H - 13}" text-anchor="middle" font-size="12">${m}m</text>`,
  ).join("");
  return `<svg class="report-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Shopper arrivals and departures each minute, with total savings over time"><text x="${L}" y="17" font-size="13" font-weight="bold">SHOPPER ACTIVITY &amp; SAVINGS</text><line x1="${L}" y1="${T + plotH}" x2="${W - R}" y2="${T + plotH}" stroke="#555"/>${[0, 0.5, 1].map((v) => `<line x1="${L}" y1="${T + plotH - v * plotH}" x2="${W - R}" y2="${T + plotH - v * plotH}" stroke="#ddd"/>`).join("")}${bars}<polyline points="${pts}" fill="none" stroke="#36a981" stroke-width="4" stroke-linejoin="round"/>${rows.map((r) => `<circle cx="${L + (r.minute / 5) * plotW}" cy="${T + plotH - (r.savings / maxSavings) * plotH}" r="4" fill="#36a981"><title>Minute ${r.minute}: ${money(r.savings)} saved</title></circle>`).join("")}${labels}<text x="${W - R - 230}" y="17" fill="#c64cff" font-size="12">■ arrivals</text><text x="${W - R - 160}" y="17" fill="#168b99" font-size="12">■ departures</text><text x="${W - R - 70}" y="17" fill="#208663" font-size="12">━ saved</text></svg>`;
}
function buildReportChart() {
  const rows = balanceHistory.slice().sort((a, b) => a.second - b.second);
  if (!rows.length) return "";
  const W = 820, H = 260, L = 64, R = 24, T = 26, B = 22;
  const plotW = W - L - R, plotH = H - T - B;
  const runtime = Math.max(1, rows[rows.length - 1].second);
  const x = (second) => L + (second / runtime) * plotW;
  const y = (score) => T + plotH - (score / 100) * plotH;
  const points = rows.map((r) => `${x(r.second)},${y(r.score)}`).join(" ");
  const horizontal = [].map((score) =>
    `<line x1="${L}" y1="${y(score)}" x2="${W - R}" y2="${y(score)}" stroke="#ddd"/><text x="${L - 8}" y="${y(score) + 4}" text-anchor="end" font-size="11">${score}</text>`,
  ).join("");
  const quietY = y(30), balancedY = y(75);
  return `<svg class="report-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Crowd balance score across the game runtime"><text x="${L}" y="17" font-size="13" font-weight="bold">CROWD BALANCE THROUGHOUT THE SHIFT</text><rect x="${L}" y="${T}" width="${plotW}" height="${quietY - T}" fill="#ff0000" fill-opacity=".16"/><rect x="${L}" y="${quietY}" width="${plotW}" height="${balancedY - quietY}" fill="#00a000" fill-opacity=".16"/><rect x="${L}" y="${balancedY}" width="${plotW}" height="${T + plotH - balancedY}" fill="#add8e6" fill-opacity=".34"/>${horizontal}<polyline points="${points}" fill="none" stroke="#5040b5" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><text x="${W - R - 54}" y="${T + 14}" fill="#a43a3a" font-size="10">CHAOS</text><text x="${W - R - 78}" y="${quietY + 14}" fill="#46753b" font-size="10">BALANCED</text><text x="${W - R - 72}" y="${T + plotH - 7}" fill="#34709b" font-size="10">TOO QUIET</text><text x="14" y="${T + plotH / 2}" transform="rotate(-90 14 ${T + plotH / 2})" text-anchor="middle" font-size="11">BALANCE SCORE</text></svg>`;
}
function mapWidth() {
  const availableWidth = mapHost.clientWidth || 800;
  const availableHeight = mapHost.clientHeight || 600;
  return Math.max(
    220,
    Math.min(1400, availableWidth, (availableHeight * 1864) / 1200),
  );
}
function mapHeight() {
  return Math.floor((mapWidth() * 1200) / 1864);
}
function draw() {
  if (gameState === "playing") updateGame();
  background("#fff");
  drawMap();
  moveShoppers();
  drawSecurity();
}
function drawMap() {
  if (mallImage?.complete && mallImage.naturalWidth)
    drawingContext.drawImage(mallImage, 0, 0, width, height);
  for (let i = 0; i < stores.length; i++) {
    const b = storeBounds(i),
      s = stores[i],
      p = posters.find((p) => p.id === s.poster);
    noFill();
    if (p && p.id !== "weak") {
      stroke(p.color);
      strokeWeight(4);
    } else {
      noStroke();
    }
    rect(b.x + 2, b.y + 2, b.w - 4, b.h - 4);
    noStroke();
    fill(0, 170);
    rect(b.x + b.w / 2 - 31, b.y + b.h / 2 - 13, 62, 26, 3);
    fill("#fff");
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(constrain(width * 0.018, 8, 13));
    text(
      `STORE ${String(i + 1).padStart(2, "0")}`,
      b.x + b.w / 2,
      b.y + b.h / 2,
    );
    const art = p && posterArt.get(p.id);
    if (art && art.complete && art.naturalWidth > 0) {
      const ratio = art.naturalWidth / art.naturalHeight;
      const ph = Math.min(100, b.h * 0.78);
      const pw = Math.min(68, b.w * 0.66, ph * ratio);
      const door = storeDoor(i);
      const posterX =
        constrain(door.x * width, b.x + pw / 2 + 3, b.x + b.w - pw / 2 - 3) -
        pw / 2;
      const posterY =
        constrain(door.y * height, b.y + ph / 2 + 3, b.y + b.h - ph / 2 - 3) -
        ph / 2;
      push();
      drawingContext.save();
      drawingContext.shadowColor = "rgba(0, 0, 0, 0.42)";
      drawingContext.shadowBlur = 7;
      drawingContext.shadowOffsetX = 3;
      drawingContext.shadowOffsetY = 4;
      fill("#fff");
      stroke("#e3dcae");
      strokeWeight(1);
      rect(posterX - 4, posterY - 4, pw + 8, ph + 8, 2);
      drawingContext.restore();
      drawingContext.drawImage(art, posterX, posterY, pw, ph);
      noStroke();
      fill("#f7df82");
      rect(posterX + pw * 0.34, posterY - 6, pw * 0.32, 9, 2);
      fill("#ef655f");
      circle(posterX + pw / 2, posterY + 2, 5);
      if (p.available !== false) {
        noStroke();
        fill("#111");
        rect(posterX + pw - 30, posterY + ph - 14, 30, 14);
        fill("#fff");
        textSize(9);
        text(`${Math.ceil(s.remaining)}s`, posterX + pw - 15, posterY + ph - 7);
      }
      pop();
    }
  }
  textStyle(BOLD);
  textSize(constrain(width * 0.014, 7, 10));
  textAlign(CENTER, CENTER);
  for (const e of exits) {
    fill("#1d252d");
    noStroke();
    rect(e.x * width - 19, e.y * height - 8, 38, 16, 3);
    fill("#fff");
    text("EXIT", e.x * width, e.y * height);
  }
}
function storeBounds(i) {
  const [x, y, w, h] = stores[i].area;
  return { x: x * width, y: y * height, w: w * width, h: h * height };
}
function moveShoppers() {
  for (const s of shoppers) {
    noStroke();
    fill(s.state === "browsing" ? "#ff3655" : "#26354b");
    circle(s.x * width, s.y * height, constrain(width * 0.009, 5, 10));
    if (s.state === "browsing") {
      fill("#fff");
      circle(s.x * width, s.y * height, constrain(width * 0.0035, 2, 4));
    }
  }
}
function drawSecurity() {
  if (!security) return;
  const x = security.x * width,
    y = security.y * height,
    size = constrain(width * 0.018, 10, 17);
  push();
  translate(x, y);
  noStroke();
  fill("#171717");
  ellipse(0, size * 0.2, size * 0.9, size * 0.65);
  fill("#ed394b");
  rect(-size * 0.31, -size * 0.4, size * 0.62, size * 0.48, 2);
  fill("#f5c9a8");
  circle(0, -size * 0.42, size * 0.38);
  fill("#171717");
  rect(-size * 0.24, -size * 0.57, size * 0.48, size * 0.1, 2);
  pop();
  fill("#171717");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(constrain(width * 0.009, 6, 9));
  text("SECURITY", x, y + size * 0.8);
}
function windowResized() {
  if (!mapHost) return;
  resizeCanvas(mapWidth(), mapHeight());
}
