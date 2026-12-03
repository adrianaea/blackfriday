const saleOptions = [
    { label: 'Buy 5, get 1 half off', short: 'BUY 5, GET 1 ½ OFF', cost: 0, duration: 0 },
    { label: 'Buy one, get one free', short: 'BUY 1, GET 1 FREE', cost: 25, duration: 55 },
    { label: '90% off the whole store', short: '90% OFF EVERYTHING', cost: 50, duration: 35 }
];

const stores = [
    { name: 'THREADS', category: 'CLOTHING', color: '#e9b8a5', sale: 0 },
    { name: 'KICKS', category: 'FOOTWEAR', color: '#c4c7a6', sale: 0 },
    { name: 'GLOW', category: 'BEAUTY', color: '#dec5dd', sale: 0 },
    { name: 'HOME / CO.', category: 'HOMEWARE', color: '#e8d2a4', sale: 0 },
    { name: 'PLAY', category: 'GAMES & TOYS', color: '#b7d1d2', sale: 0 },
    { name: 'TECH LAB', category: 'ELECTRONICS', color: '#c6c3e3', sale: 0 }
];

let shoppers = [];
let selectedStore = 0;
let canvas;
let mapHost;
let storeList;
let saleList;
let selectedName;
let crowdCount;
let energyLabel;
let moodLabel;
let gameArea;
let overlay;
let timeLabel;
let scoreLabel;
let budgetLabel;
let progressBar;
let statusMessage;
const shiftLength = 300;
const scoreGoal = 1600;
let gameState = 'start';
let timeLeft = shiftLength;
let score = 0;
let budget = 100;
let lastTick = 0;
let lastDisplaySecond = -1;

function setup() {
    buildInterface();
    canvas = createCanvas(mapHost.clientWidth, mapHeight());
    canvas.parent(mapHost);
    canvas.elt.setAttribute('aria-label', 'Mall map. Select a store using the store list below the map.');
    pixelDensity(1);
    syncCrowd();
    renderControls();
    showStartScreen();
}

function buildInterface() {
    const style = document.createElement('style');
    style.textContent = `
        body { display: block; min-height: 100vh; background: #f5f2eb; color: #242820;
            font-family: Arial, Helvetica, sans-serif; }
        button { font: inherit; }
        .app { max-width: 1540px; margin: auto; padding: 34px 5vw 46px; }
        .topbar { display: flex; justify-content: space-between; align-items: center;
            padding-bottom: 22px; border-bottom: 1px solid #d5d5c9; }
        .brand { font-size: 15px; font-weight: 900; letter-spacing: -.05em; }
        .brand span { display: inline-block; color: #f5f2eb; background: #292f24;
            padding: 6px 8px; margin-right: 7px; letter-spacing: -.06em; }
        .top-note { font-size: 10px; font-weight: bold; letter-spacing: .16em; color: #6b7064; }
        .intro { display: flex; justify-content: space-between; align-items: end; gap: 20px;
            padding: 30px 0 25px; }
        .eyebrow { font-size: 10px; font-weight: 800; letter-spacing: .17em; color: #777e6e; }
        h1 { font-family: Georgia, serif; font-weight: 400; letter-spacing: -.055em;
            font-size: clamp(38px, 5vw, 65px); line-height: .98; margin: 11px 0 10px; }
        .intro p { color: #73786b; font-size: 14px; line-height: 1.5; margin: 0; }
        .live { white-space: nowrap; border: 1px solid #d5d9c9; border-radius: 30px;
            padding: 10px 13px; font-size: 10px; font-weight: bold; letter-spacing: .1em; }
        .live-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%;
            background: #8ca774; margin-right: 6px; }
        .layout { display: grid; grid-template-columns: minmax(0, 1fr) 310px; gap: 20px; align-items: start; }
        .map-card, .panel { background: #fffefa; border: 1px solid #ddded3; border-radius: 5px; }
        .map-header { padding: 19px 22px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .section-title { font-size: 12px; font-weight: 800; letter-spacing: .06em; }
        .section-sub { font-size: 11px; color: #898e81; margin-top: 5px; }
        .map-key { color: #777d70; font-size: 10px; white-space: nowrap; }
        .key-dot { display: inline-block; width: 8px; height: 8px; background: #495c42;
            border-radius: 50%; margin-right: 5px; }
        .map-host { width: 100%; background: #e8ebdf; overflow: hidden; }
        .map-host canvas { display: block; }
        .map-footer { display: flex; justify-content: space-between; gap: 12px; padding: 16px 22px;
            font-size: 11px; color: #858b7d; line-height: 1.5; }
        .map-footer strong { color: #51594a; }
        .panel { padding: 22px; }
        .panel-heading { display: flex; justify-content: space-between; align-items: center; }
        .number { font-family: Georgia, serif; color: #a3ac99; font-size: 17px; }
        .panel h2 { font-family: Georgia, serif; font-weight: normal; font-size: 25px;
            letter-spacing: -.04em; margin: 12px 0 7px; }
        .panel p { color: #858b7d; font-size: 11px; line-height: 1.55; margin: 0; }
        .store-list { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin: 17px 0 23px; }
        .store-button { text-align: left; min-width: 0; padding: 10px 8px; background: #f8f8f3;
            border: 1px solid #e8e9df; border-radius: 3px; cursor: pointer; color: #40473c; }
        .store-button[aria-pressed="true"] { border-color: #687a5d; background: #eef1e8; }
        .store-button strong { display: block; font-size: 10px; letter-spacing: .02em; }
        .store-button span { display: block; margin-top: 4px; font-size: 9px; color: #8c9385; }
        .divider { border: 0; border-top: 1px solid #ecece4; margin: 0; }
        .sale-heading { margin-top: 21px; }
        .selected-name { color: #7d8973; }
        .sale-list { display: grid; gap: 7px; margin-top: 15px; }
        .sale-button { display: flex; align-items: center; gap: 10px; width: 100%; padding: 11px 10px;
            border: 1px solid #e6e8df; border-radius: 3px; background: #fffefa; text-align: left;
            cursor: pointer; color: #51584c; font-size: 11px; }
        .sale-button[aria-pressed="true"] { border-color: #7d9071; background: #f0f3eb; color: #303e2a; }
        .sale-copy { flex: 1; }
        .sale-copy small { display: block; color: #899385; font-size: 10px; margin-top: 4px; }
        .radio { width: 13px; height: 13px; border: 1px solid #b5bcae; border-radius: 50%; flex: none; }
        .sale-button[aria-pressed="true"] .radio { border: 4px solid #738969; }
        button:focus-visible { outline: 2px solid #55734b; outline-offset: 2px; }
        .stats { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 20px; }
        .stat { border: 1px solid #e9ebe2; background: #f9faf5; padding: 13px 10px; }
        .stat-label { font-size: 9px; color: #909889; font-weight: bold; letter-spacing: .09em; }
        .stat-value { display: block; font-family: Georgia, serif; color: #44543e; font-size: 21px; margin-top: 6px; }
        .footnote { text-align: center; margin-top: 17px !important; color: #a3a99d !important; font-size: 10px !important; }
        .game-bar { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;
            margin-bottom: 20px; }
        .game-metric { background: #fffefa; border: 1px solid #ddded3; padding: 14px 16px; }
        .game-metric strong { display: block; font-family: Georgia, serif; font-size: 23px;
            font-weight: normal; color: #40533b; margin-top: 5px; }
        .progress-track { height: 5px; background: #e4e9dc; margin-top: 8px; }
        .progress-fill { height: 100%; background: #768e6c; width: 0; }
        .status-message { min-height: 30px; margin-top: 10px !important; color: #687b60 !important; }
        .overlay { position: fixed; inset: 0; z-index: 10; display: flex; align-items: center;
            justify-content: center; padding: 20px; background: rgba(36, 40, 32, .72); overflow: auto; }
        .overlay[hidden] { display: none; }
        .dialog { max-width: 520px; width: 100%; max-height: 100%; overflow: auto;
            background: #fffefa; border: 1px solid #ddded3; padding: 32px; }
        .dialog h2 { font: 400 clamp(32px, 5vw, 48px)/1 Georgia, serif; letter-spacing: -.05em; margin: 14px 0; }
        .dialog p, .dialog li { color: #616a5b; font-size: 14px; line-height: 1.55; }
        .dialog ul { padding-left: 20px; margin: 18px 0; }
        .dialog li { margin-bottom: 7px; }
        .start-button { border: 0; background: #43563c; color: #fffefa; padding: 14px 20px;
            font-size: 11px; font-weight: bold; letter-spacing: .08em; cursor: pointer; }
        @media (max-width: 850px) { .layout { grid-template-columns: 1fr; } .panel { padding: 20px; }
            .store-list { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 500px) { .app { padding: 22px 16px 30px; } .top-note { display: none; }
            .intro { align-items: start; } .live { padding: 8px; font-size: 9px; }
            .map-header, .map-footer { padding-left: 14px; padding-right: 14px; }
            .map-footer { flex-direction: column; gap: 3px; } }
    `;
    document.head.appendChild(style);

    const app = document.createElement('main');
    app.className = 'app';
    app.innerHTML = `
        <header class="topbar"><div class="brand"><span>BF</span> THE SALE EFFECT</div>
            <div class="top-note">AN INTERACTIVE MALL SIMULATION</div></header>
        <section class="intro"><div><div class="eyebrow">A LITTLE EXPERIMENT IN CONSUMER BEHAVIOR</div>
            <h1>What makes a crowd?</h1><p>Change the deals. Watch the mall come to life.</p></div>
            <div class="live"><span class="live-dot"></span> LIVE SIMULATION</div></section>
        <div class="game-area">
        <section class="game-bar" aria-label="Game progress">
            <div class="game-metric"><div class="stat-label">SHIFT REMAINING</div><strong class="time-label"></strong></div>
            <div class="game-metric"><div class="stat-label">CHAOS POINTS / 1,600</div><strong class="score-label"></strong>
                <div class="progress-track"><div class="progress-fill"></div></div></div>
            <div class="game-metric"><div class="stat-label">PROMO BUDGET</div><strong class="budget-label"></strong></div>
        </section>
        <div class="layout"><section class="map-card" aria-label="Mall simulation">
            <div class="map-header"><div><div class="section-title">THE MALL, FROM ABOVE</div>
                <div class="section-sub">A bird's-eye view of the shopping floor</div></div>
                <div class="map-key"><span class="key-dot"></span> One shopper</div></div>
            <div class="map-host"></div>
            <div class="map-footer"><span><strong>TIP</strong> &nbsp; Click a store on the map to edit its sale.</span>
                <span>Each dot is a shopper finding their way.</span></div></section>
            <aside class="panel"><div class="panel-heading"><div class="eyebrow">THE CONTROL ROOM</div>
                <span class="number">01 / 02</span></div>
                <h2>Set the scene.</h2><p>Pick a store, then give its shoppers a reason to stop by.</p>
                <div class="store-list" aria-label="Choose a store"></div><hr class="divider">
                <div class="sale-heading"><div class="eyebrow">EDIT THE SALE &nbsp; / &nbsp; <span class="selected-name"></span></div>
                <div class="sale-list" aria-label="Choose a sale"></div>
                <p class="status-message" role="status"></p></div>
                <div class="stats"><div class="stat"><div class="stat-label">SHOPPERS</div>
                    <span class="stat-value crowd-count"></span></div><div class="stat">
                    <div class="stat-label">CROWD ENERGY</div><span class="stat-value energy-label"></span></div></div>
                <p class="footnote mood-label"></p></aside></div></div>
        <div class="overlay" hidden><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title"></div></div>
    `;
    document.body.appendChild(app);
    mapHost = app.querySelector('.map-host');
    storeList = app.querySelector('.store-list');
    saleList = app.querySelector('.sale-list');
    selectedName = app.querySelector('.selected-name');
    crowdCount = app.querySelector('.crowd-count');
    energyLabel = app.querySelector('.energy-label');
    moodLabel = app.querySelector('.mood-label');
    gameArea = app.querySelector('.game-area');
    overlay = app.querySelector('.overlay');
    timeLabel = app.querySelector('.time-label');
    scoreLabel = app.querySelector('.score-label');
    budgetLabel = app.querySelector('.budget-label');
    progressBar = app.querySelector('.progress-fill');
    statusMessage = app.querySelector('.status-message');
}

function renderControls() {
    storeList.replaceChildren();
    stores.forEach((store, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'store-button';
        button.setAttribute('aria-pressed', String(index === selectedStore));
        const name = document.createElement('strong');
        name.textContent = store.name;
        const sale = document.createElement('span');
        sale.textContent = storeSaleText(store);
        button.append(name, sale);
        button.addEventListener('click', () => {
            selectStore(index);
            storeList.children[index].focus();
        });
        storeList.appendChild(button);
    });

    selectedName.textContent = stores[selectedStore].name;
    saleList.replaceChildren();
    saleOptions.forEach((sale, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'sale-button';
        button.setAttribute('aria-pressed', String(stores[selectedStore].sale === index));
        const radio = document.createElement('span');
        radio.className = 'radio';
        radio.setAttribute('aria-hidden', 'true');
        const copy = document.createElement('span');
        copy.className = 'sale-copy';
        const label = document.createElement('span');
        label.textContent = sale.label;
        const details = document.createElement('small');
        details.textContent = sale.cost ? `$${sale.cost} / ${sale.duration} seconds` : 'Free / no expiry';
        copy.append(label, details);
        button.append(radio, copy);
        button.addEventListener('click', () => {
            updateGame();
            if (gameState !== 'playing') return;
            if (budget < sale.cost) {
                statusMessage.textContent = `Not enough budget. You need $${sale.cost} for this deal.`;
                return;
            }
            budget -= sale.cost;
            stores[selectedStore].sale = index;
            stores[selectedStore].remaining = sale.duration;
            statusMessage.textContent = index === 0 ? 'The store is back to its original deal.' :
                `Deal ${sale.duration}s. Select it again to renew.`;
            syncCrowd();
            renderControls();
            saleList.children[index].focus();
        });
        saleList.appendChild(button);
    });

    const energy = crowdEnergy();
    crowdCount.textContent = shoppers.length;
    energyLabel.textContent = energy === 2 ? 'Chaotic' : energy === 1 ? 'Lively' : 'Quiet';
    moodLabel.textContent = energy === 2 ? 'Big deals, big crowds.' :
        energy === 1 ? 'The deals are drawing people in.' : 'The deals are not quite doing it yet.';
    updateDisplay();
}

function selectStore(index) {
    if (gameState !== 'playing') return;
    selectedStore = index;
    statusMessage.textContent = 'Select a deal. Active deals can be renewed.';
    renderControls();
}

function storeSaleText(store) {
    return store.sale === 0 ? 'A quiet deal' :
        `${store.sale === 1 ? 'Better' : 'Huge'} deal / ${Math.ceil(store.remaining)}s`;
}

function showStartScreen() {
    gameState = 'start';
    gameArea.inert = true;
    overlay.hidden = false;
    const dialog = overlay.firstElementChild;
    dialog.innerHTML = `
        <div class="eyebrow">WELCOME TO BLACK FRIDAY</div>
        <h2 id="dialog-title">Make a little chaos.</h2>
        <p>You are the mall's promotions manager. Your job: turn a quiet shopping day into a frenzy.</p>
        <ul>
            <li>Earn <strong>1,600 chaos points</strong> before your five-minute shift ends. More shoppers and stronger deals earn points faster.</li>
            <li>Click a store on the map or choose one from the list, then click a deal. Use Tab and Enter or Space to play with a keyboard.</li>
            <li>Big deals cost more and expire sooner. Shoppers earn your promotion budget back over time; select an active deal again to renew it.</li>
        </ul>
        <p>Win or lose, the shift lasts five minutes. Watch what happens when the deals get irresistible.</p>
        <button class="start-button" type="button">START YOUR SHIFT</button>`;
    const button = dialog.querySelector('button');
    button.addEventListener('click', startGame);
    button.focus();
}

function startGame() {
    stores.forEach(store => { store.sale = 0; store.remaining = 0; });
    selectedStore = 0;
    shoppers = [];
    timeLeft = shiftLength;
    score = 0;
    budget = 100;
    lastDisplaySecond = -1;
    syncCrowd();
    statusMessage.textContent = 'Select a deal. Active deals can be renewed.';
    gameState = 'playing';
    lastTick = performance.now();
    overlay.hidden = true;
    gameArea.inert = false;
    renderControls();
    storeList.children[0].focus();
}

function updateGame() {
    if (gameState !== 'playing') return;
    const now = performance.now();
    let elapsed = Math.min((now - lastTick) / 1000, timeLeft);
    lastTick = now;
    let expired = false;
    while (elapsed > 0) {
        const active = stores.filter(store => store.sale > 0);
        const nextExpiry = active.length ? Math.min(...active.map(store => store.remaining)) : elapsed;
        const step = Math.min(elapsed, nextExpiry);
        budget += shoppers.length * 0.04 * step;
        score += shoppers.length * [0.06, 0.08, 0.10][crowdEnergy()] * step;
        timeLeft -= step;
        elapsed -= step;
        for (const store of active) {
            store.remaining -= step;
            if (store.remaining <= 0.000001) {
                store.sale = 0;
                store.remaining = 0;
                expired = true;
            }
        }
        if (expired) syncCrowd();
    }
    if (expired) {
        const activeElement = document.activeElement;
        const storeIndex = Array.from(storeList.children).indexOf(activeElement);
        const saleIndex = Array.from(saleList.children).indexOf(activeElement);
        statusMessage.textContent = 'A deal expired. Choose a sale to bring the crowd back.';
        renderControls();
        if (storeIndex >= 0) storeList.children[storeIndex].focus();
        if (saleIndex >= 0) saleList.children[saleIndex].focus();
    }
    if (timeLeft <= 0.000001) {
        timeLeft = 0;
        finishGame();
    } else if (Math.ceil(timeLeft) !== lastDisplaySecond) {
        updateDisplay();
    }
}

function updateDisplay() {
    const seconds = Math.ceil(timeLeft);
    lastDisplaySecond = seconds;
    timeLabel.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    scoreLabel.textContent = Math.floor(score).toLocaleString('en-US');
    budgetLabel.textContent = `$${Math.floor(budget)}`;
    progressBar.style.width = `${Math.min(100, score / scoreGoal * 100)}%`;
    Array.from(storeList.children).forEach((button, index) => {
        button.lastElementChild.textContent = storeSaleText(stores[index]);
    });
}

function finishGame() {
    gameState = 'finished';
    updateDisplay();
    gameArea.inert = true;
    overlay.hidden = false;
    const won = score >= scoreGoal;
    const dialog = overlay.firstElementChild;
    dialog.innerHTML = `
        <div class="eyebrow">SHIFT COMPLETE</div>
        <h2 id="dialog-title">${won ? 'The mall went wild.' : 'The crowd stayed calm.'}</h2>
        <p>You earned <strong>${Math.floor(score).toLocaleString('en-US')} / 1,600 chaos points</strong>.
        ${won ? 'You hit your target.' : 'You missed your target. Try renewing big deals and reinvesting your budget.'}</p>
        <p>The bigger the bargain, the bigger the rush. What did it take to get everyone through the doors?</p>
        <button class="start-button" type="button">PLAY AGAIN</button>`;
    const button = dialog.querySelector('button');
    button.addEventListener('click', startGame);
    button.focus();
}

function crowdEnergy() {
    return Math.max(...stores.map(store => store.sale));
}

function syncCrowd() {
    const target = 18 + stores.reduce((sum, store) => sum + [0, 5, 24][store.sale], 0);
    while (shoppers.length < target) {
        shoppers.push({
            x: random(0.06, 0.94),
            y: random(0.40, 0.60),
            angle: random(TWO_PI),
            speed: random(0.7, 1.3),
            target: floor(random(stores.length)),
            changeIn: random(40, 180)
        });
    }
    while (shoppers.length > target) shoppers.pop();
}

function mapHeight() {
    return Math.max(310, Math.min(570, mapHost.clientWidth * 0.68));
}

function draw() {
    updateGame();
    background('#e8ebdf');
    drawMap();
    updateShoppers();
}

function drawMap() {
    const w = width;
    const h = height;
    noStroke();
    fill('#d9dfcf');
    rect(w * 0.025, h * 0.035, w * 0.95, h * 0.93, 4);
    fill('#f4f3e9');
    rect(w * 0.04, h * 0.055, w * 0.92, h * 0.89, 3);

    for (let i = 0; i < stores.length; i++) {
        const bounds = storeBounds(i);
        const store = stores[i];
        fill(store.color);
        stroke(i === selectedStore ? '#566d4c' : '#fffefa');
        strokeWeight(i === selectedStore ? 2.5 : 2);
        rect(bounds.x, bounds.y, bounds.w, bounds.h, 2);
        noStroke();

        const padding = Math.max(8, w * 0.014);
        fill('#555d50');
        textAlign(LEFT, TOP);
        textStyle(BOLD);
        textSize(constrain(w * 0.011, 8, 10));
        text(store.category, bounds.x + padding, bounds.y + padding);
        textStyle(NORMAL);
        textFont('Georgia');
        textSize(constrain(w * 0.022, 12, 20));
        text(store.name, bounds.x + padding, bounds.y + bounds.h * 0.36);
        textFont('Arial');
        textStyle(BOLD);
        textSize(constrain(w * 0.0105, 7, 9));
        fill('#ffffff');
        const tagY = bounds.y + bounds.h - Math.max(24, h * 0.065);
        rect(bounds.x + padding, tagY, bounds.w - padding * 2, Math.max(16, h * 0.035), 2);
        fill('#586052');
        textAlign(CENTER, CENTER);
        text(saleOptions[store.sale].short, bounds.x + bounds.w / 2, tagY + Math.max(16, h * 0.035) / 2);

        fill('#f4f3e9');
        const doorWidth = bounds.w * 0.25;
        rect(bounds.x + (bounds.w - doorWidth) / 2,
            i < 3 ? bounds.y + bounds.h - 3 : bounds.y - 2, doorWidth, 5);
    }

    textAlign(CENTER, CENTER);
    fill('#b4bcaa');
    textStyle(BOLD);
    textSize(constrain(w * 0.012, 8, 11));
    text('THE PROMENADE', w / 2, h * 0.5);
    textStyle(NORMAL);
    textSize(constrain(w * 0.01, 7, 9));
    text('ENTRANCE', w * 0.5, h * 0.965);
}

function storeBounds(index) {
    const gap = width * 0.016;
    const left = width * 0.065;
    const storeWidth = (width * 0.87 - 2 * gap) / 3;
    return {
        x: left + (index % 3) * (storeWidth + gap),
        y: index < 3 ? height * 0.09 : height * 0.665,
        w: storeWidth,
        h: height * 0.245
    };
}

function updateShoppers() {
    const energy = crowdEnergy();
    const elapsed = Math.min(deltaTime, 50) / 16.67;
    const speed = [0.00035, 0.0015, 0.0045][energy];
    for (const shopper of shoppers) {
        shopper.changeIn -= elapsed;
        if (shopper.changeIn <= 0) {
            const weights = stores.map(store => [1, 3, 8][store.sale]);
            let choice = random(weights.reduce((a, b) => a + b, 0));
            shopper.target = weights.findIndex(weight => (choice -= weight) < 0);
            shopper.changeIn = random(50, 180);
        }
        const target = storeBounds(shopper.target);
        const targetX = (target.x + target.w / 2) / width;
        const targetY = shopper.target < 3 ? 0.38 : 0.62;
        const desired = Math.atan2(targetY - shopper.y, targetX - shopper.x);
        const turn = Math.atan2(Math.sin(desired - shopper.angle), Math.cos(desired - shopper.angle));
        shopper.angle += turn * (energy === 2 ? 0.025 : 0.012) * elapsed;
        shopper.angle += random(-1, 1) * [0.025, 0.065, 0.3][energy] * elapsed;
        shopper.x += Math.cos(shopper.angle) * speed * shopper.speed * elapsed;
        shopper.y += Math.sin(shopper.angle) * speed * shopper.speed * elapsed * width / height;
        if (shopper.x < 0.055 || shopper.x > 0.945) {
            shopper.x = constrain(shopper.x, 0.055, 0.945);
            shopper.angle = PI - shopper.angle;
        }
        if (shopper.y < 0.36 || shopper.y > 0.64) {
            shopper.y = constrain(shopper.y, 0.36, 0.64);
            shopper.angle = -shopper.angle;
        }
        noStroke();
        fill('#465a40');
        circle(shopper.x * width, shopper.y * height, constrain(width * 0.009, 5, 8));
    }
}

function mousePressed() {
    if (gameState !== 'playing') return;
    if (mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height) return;
    for (let i = 0; i < stores.length; i++) {
        const bounds = storeBounds(i);
        if (mouseX >= bounds.x && mouseX <= bounds.x + bounds.w &&
            mouseY >= bounds.y && mouseY <= bounds.y + bounds.h) {
            selectStore(i);
            break;
        }
    }
}

function windowResized() {
    resizeCanvas(mapHost.clientWidth, mapHeight());
}
