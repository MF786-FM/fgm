// game.js
// =========================================================
// SECTION 1: Game Data, Variables, & Definitions
// =========================================================

// ===================================
// 🛑 گلوبل کنٹرول
// ===================================
const TESTING_MODE = false; // 👈 اسے TRUE سے FALSE میں بدلیں

// ===================================
// 🛑 ثابت (CONSTANTS) - بنیادی اصول
// ===================================
const UPDATE_INTERVAL = 1000;       // 1 سیکنڈ
const MAX_FARM_SOIL = 75;           // Soil کی حد
const FARM_UPGRADE_COST = 5;        // FGM میں لاگت
const SOIL_PER_UPGRADE = 2;         // ہر اپ گریڈ میں Soil
const INITIAL_FARM_SOIL = 5;        // شروع میں Soil
const RATE_FGM_TO_COINS = 100;      // ایکسچینج ریٹ: 1 FGM = 100 Coins
const PLOTS_PER_ROW = 5;            // ہمیشہ 5 Plot 
const PLOT_SIZE = 55;
const PLOT_GAP = 10;

// 🛑 ٹول اور انرجی
const TOOL_DURABILITY = 25;
const NFT_TOOL_DURABILITY = 300;
// 1. ڈیفالٹ ویلیوز (جو VIP نہ ہونے پر ہوں گی)
let currentMaxEnergy = 500;
let energyRegenTimeMs = 120000; // 2 منٹ ملی سیکنڈز میں

// 2. ہر بار انرجی چیک کرتے وقت یہ لاجک استعمال کریں
if (window.isVIP) {
    currentMaxEnergy = 1000;
    energyRegenTimeMs = 60000; // 1 منٹ ملی سیکنڈز میں
} else {
    currentMaxEnergy = 500;
    energyRegenTimeMs = 120000;
}

const ENERGY_COSTS = { plant: 1, water: 1, harvest: 1, spade: 2, chop: 1 }; // 🛑 chop شامل کیا

// 🛑 ٹاسک بورڈ CONSTANTS
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000; // روزانہ ری سیٹ کے لیے

// ===================================
// 🌳 درختوں کے نئے CONSTANTS (WOODCUTTING) 🌳
// ===================================
const TREE_RESPAWN_TIME = TESTING_MODE ? 60 * 1000 : 60 * 60 * 1000; // اب یہ 1 گھنٹہ (3,600,000 ms) ہو جائے گا
const TREE_HITS_REQUIRED = 3;            // کٹنے کے لیے 3 کلک درکار ہیں
const WOOD_SELL_PRICE = 40;
const INITIAL_TREES_COUNT = 3;           // شروع میں موجود درختوں کی تعداد
const TREE_UPGRADE_COST_FGM = 10;        // ہر نیا درخت شامل کرنے کی لاگت
const TREE_UPGRADE_PER_PURCHASE = 1;     // ہر اپ گریڈ میں درختوں کی تعداد
const MAX_TREES = 10;                    // درختوں کی حد
const ROCK_HITS_REQUIRED = 5; 
const ROCK_RESPAWN_TIME = 3000000; // 5 منٹ
const MAX_ROCKS = 10; 
const MINING_UPGRADE_COST_FGM = 10.0; 
const MINING_UPGRADE_PER_PURCHASE = 1;
// مائننگ سسٹم کے بنیادی ویری ایبلز
let mineRocks = []; // یہ وہ لسٹ ہے جس میں پتھروں کا ڈیٹا جمع ہوگا
let rockCount = 2;  // شروع میں کتنے پتھر ہوں گے
// VIP System Variables
let isVIP = false;
let vipExpiry = 0; // یہ ملی سیکنڈز میں ٹائم اسٹیمپ ہوگا
let vipType = 0;   // 3, 6 یا 12 ماہ کی نشاندہی کرے گا

let fruitGardenPlots = JSON.parse(localStorage.getItem('fgm_fruit_plots')) || 
    Array(6).fill(null).map(() => ({ 
        isEmpty: true, 
        type: null, 
        stage: 0, 
        harvestCount: 0, 
        lastGrowTime: 0 
    }));
const MAX_FRUIT_PLOTS = 20; // زیادہ سے زیادہ 20 پلاٹ
const FRUIT_UPGRADE_COST_FGM = 15; // ایک سلاٹ کی قیمت (آپ اپنی مرضی سے بدل سکتے ہیں)
const FRUIT_UPGRADE_PER_PURCHASE = 1; 
// یہ فنکشن پیج لوڈ ہوتے ہی خود بخود چیک کرتا ہے کہ کیا کوئی لاگ ان ہے
auth.onAuthStateChanged((user) => {
    const loadingScreen = document.getElementById('loading-screen');
    const authOverlay = document.getElementById('auth-overlay');

    if (user) {
        console.log("✅ User Logged In. Loading Data...");
        // اگر لاگ ان ہے تو لوڈنگ اسکرین کو کھڑا رہنے دیں اور ڈیٹا لوڈ کریں
        loadDataFromCloud(user.uid);
    } else {
        console.log("❌ No User. Showing Login Page.");
        // اگر لاگ ان نہیں ہے تو لوڈنگ اسکرین ہٹا کر لاگ ان پیج دکھائیں
        if (loadingScreen) loadingScreen.style.display = 'none';
        if (authOverlay) authOverlay.style.display = 'flex';
    }
});


// توانائی کی لاگت (فرض کریں آپ کے پاس پہلے سے ENERGY_COSTS ہے)
// ENERGY_COSTS.mine = 1; 

// 🛑 ٹاسک پول (DAILY_TASKS_POOL)
const DAILY_TASKS_POOL = [
    // --- 🟢 آسان ٹاسک (لیول 1-5 کے لیے بہترین) ---
    { 
        id: 1, text: "Basic Supply: Deliver 90 Wheat and 45 Corn.", 
        requirements: { 'Wheat': 90, 'Corn': 45 }, 
        rewardType: "coins", rewardValue: 1500, xpReward: 50, isComplete: false 
    },
    { 
        id: 2, text: "Vegetable Mix: Deliver 70 Corn and 40 Carrot.", 
        requirements: { 'Corn': 70, 'Carrot': 40 }, 
        rewardType: "coins", rewardValue: 3000, xpReward: 80, isComplete: false 
    },
    { 
        id: 3, text: "Lumberjack Request: Deliver 10 Wood and 25 Wheat.", 
        requirements: { 'Wood': 10, 'Wheat': 25 }, 
        rewardType: "fgm", rewardValue: 0.2, xpReward: 100, isComplete: false 
    },

    // --- 🟡 درمیانے ٹاسک (لیول 5-10) ---
    { 
        id: 4, text: "Construction Order: Deliver 40 Wood and 15 Stone.", 
        requirements: { 'Wood': 20, 'Stone': 30 }, 
        rewardType: "fgm", rewardValue: 0.5, xpReward: 150, isComplete: false 
    },
    { 
        id: 5, text: "Village Bakery: Deliver 15 Flour and 8 Bread.", 
        requirements: { 'Flour': 25, 'Bread': 15 }, 
        rewardType: "fgm", rewardValue: 1.0, xpReward: 250, isComplete: false 
    },
    { 
        id: 6, text: "Refreshment Stand: Deliver 5 Lemon Juice and 5 Orange Juice.", 
        requirements: { 'Lemon_Juice': 5, 'Orange_Juice': 5 }, 
        rewardType: "fgm", rewardValue: 1.0, xpReward: 300, isComplete: false 
    },
    { 
        id: 7, text: "Fruit Feast: Deliver 6 Banana Juice, 6 Apple Juice, and 20 Banana.", 
        requirements: { 'Banana_Juice': 6, 'Apple_Juice': 6, 'Banana': 20 }, 
        rewardType: "fgm", rewardValue: 1.5, xpReward: 350, isComplete: false 
    },

    // --- 🟠 مشکل ٹاسک (لیول 10-15) ---
    { 
        id: 8, text: "Workshop Order: Deliver 8 Planks, 10 Stone Powder, and 5 Bricks.", 
        requirements: { 'Plank': 8, 'Stone_powder': 10, 'Brick': 5 }, 
        rewardType: "fgm", rewardValue: 2.0, xpReward: 500, isComplete: false 
    },
    { 
        id: 9, text: "Birthday Party: Deliver 5 Fruit Cakes and 20 Apple Juice.", 
        requirements: { 'Cake': 5, 'Apple_Juice': 20 }, 
        rewardType: "fgm", rewardValue: 3.0, xpReward: 700, isComplete: false 
    },
    { 
        id: 10, text: "City Supply: 30 Onion, 40 Potato, 50 Carrot, 150 Corn, and 250 Wheat.", 
        requirements: { 'Onion': 30, 'Potato': 40, 'Carrot': 50, 'Corn': 150, 'Wheat': 250 }, 
        rewardType: "fgm", rewardValue: 4.0, xpReward: 850, isComplete: false 
    },

    // --- 🔴 میگا ٹاسک (لیول 15+) ---
    { 
        id: 11, text: "Town Furniture: Deliver 5 Stools, 3 Benches, and 10 Planks.", 
        requirements: { 'Stool': 5, 'Bench': 3, 'Plank': 10 }, 
        rewardType: "fgm", rewardValue: 5.0, xpReward: 1200, isComplete: false 
    },
    { 
        id: 12, text: "Grand Festival: 25 Bread, 10 Cakes, 25 Wood, and 50 Apple Juice.", 
        requirements: { 'Bread': 25, 'Cake': 10, 'Wood': 25, 'Apple_Juice': 50 }, 
        rewardType: "fgm", rewardValue: 15.0, xpReward: 5000, isComplete: false 
    }
];


// 🛑 آئٹم کی تعریفیں
// (ITEM_EMOJIS, CROPS, SEEDS, TOOLS, NFT_TOOLS کا پورا کوڈ یہاں شامل کریں)

// ===================================
// 🛑 متغیرات (VARIABLES) - گیم کی موجودہ حالت
// ===================================
// game.js میں تبدیل کریں
window.fgm = 0; 
window.coins = 500;
window.usdc = 0;

let energy = 500; // یا MAX_ENERGY اگر ڈیفائن ہے
let energyRegenCounter = 0;

// 🆙 لیول اور پروگریس سسٹم
let playerLevel = 1; 
let xp = 0;          




// 📅 ٹاسک اور وقت کا ریکارڈ
window.lastTaskReset = 0;     
let lastSaveTime = Date.now();
let lastTaskCompletionDate = null;
let dailyTasks = [];       

// 🖥️ نیویگیشن
let currentScreen = 'farm';
let previousScreen = 'farm';
let saveCounter = 0;

// 🛑 فارم اور انوینٹری
let farmSoilCount = INITIAL_FARM_SOIL;
let farmPlots = Array(INITIAL_FARM_SOIL).fill(0).map(() => createNewPlot());

// ===================================
// 🌳 درختوں کے نئے VARIABLES 🌳
// ===================================
let treeCount = INITIAL_TREES_COUNT; // موجودہ درختوں کی تعداد
let gameTrees = [];                  // 🛑 loadGame میں بھر جائے گا

const ROCK_MINING_ENERGY_COST = 2;
// 🛑 انوینٹری: ہمیشہ یہاں مکمل ڈھانچہ ہونا چاہیے
let inventory = {
    // 1. ٹولز
    'Hand': Infinity, 'Shears': 0, 'Water Can':  0, 'Axe': 25, // 🛑 Axe شامل کیا
    'NFT Shears': 0, 'NFT Water Can': 0, // NFT Tools شامل نہیں ہیں

    // 2. Seeds
    'Wheat Seed': 10, 'Corn Seed': 5, 'Carrot Seed': 5, 'Potato Seed': 5, 'Onion Seed': 5,  
      
    // 3. Crops & Resources
    'Wheat': 0, 'Corn': 0, 'Carrot': 0, 'Potato': 0, 'Onion': 0, 'Wood': 0, // 🛑 Wood شامل کیا
};

let selectedItem = 'Hand';
let selectedItemType = 'Tool';

// 🛑 ماڈل اور ٹرانزیکشن ویری ایبلز
let modalCurrency = null;
let modalQuantity = 1;
let currentBuyingItemPrice = 0; 
let currentBuyingItemCurrency = ''; 
let modalItemData = null;
let modalTransactionType = null;
let modalItemType = null;
let gameData = {}; // لوڈنگ کے لیے ایک خالی آبجیکٹ
let transactionHistory = [];
// Old single variables removed:
// let isCraftingNow = false;
// let activeRecipeId = null;
// let craftingEndTime = 0;

// ⭐ New VIP Multi-Slot Structure (Replace with this):
window.craftingSlots = [
    { 
        id: 0, 
        isBusy: false, 
        activeRecipeId: null, 
        endTime: 0 
    }, // Slot 1: Available for all players
    { 
        id: 1, 
        isBusy: false, 
        activeRecipeId: null, 
        endTime: 0 
    }  // Slot 2: Only for VIP members
];
 // 👈 یہ یاد رکھے گا کہ کب ختم ہوگا
// یہ چیک کرے گا کہ کیا کوئی چیز بن رہی ہے

// 🛑 Wallet اور Web3

let pendingWithdrawalFGM = 0.00;
const WITHDRAWAL_SIMULATION_TIME_MS = 15000;
// (FGM_TOKEN_ADDRESS اور web3 کو wallet.js میں رہنے دیں)
// اس لائن کو اپنے فنکشن میں تلاش کریں اور بدل دیں

// ===================================
// 🛑 ہیلپر فنکشنز (بنیادی ڈھانچہ)
// ===================================
function createNewPlot() {
    return { isGrowing: false, isWatered: false, readyTime: 0, seed: null, stage: 0 };
}

// 🌳 ٹری ہیلپر فنکشن 🌳
function createNewTree() {
    return {
        hitsLeft: 3, // 👈 اسے یقینی بنائیں
        isChopped: false,
        respawnTime: 0
    };
}


// ⛏️ فنکشن جو ایک نیا پتھر بناتا ہے (Rock)
function createNewRock(type = 'Stone') {
    return {
        type: type,
        hitsLeft: 5, // ROCK_HITS_REQUIRED
        isMined: false,
        respawnTime: 0
    };
}
function createNewFruitPlot() {
    return {
        isEmpty: true,
        type: null,
        stage: 0,
        harvestCount: 0,
        lastGrowTime: 0
    };
}


// ===============================================
// 🔢 HELPER FUNCTION: formatNumber(num)
// بڑی تعداد کو K, M, B وغیرہ میں فارمیٹ کرنے کے لیے
// ===============================================
function formatNumber(num) {
    if (num === null || num === undefined) {
        return 0;
    }
    
    // ہمیشہ نمبر کو کم از کم دو اعشاریہ تک فکس کریں اگر وہ بڑا ہو
    const absNum = Math.abs(num);
    
    if (absNum >= 1000000000) {
        return (num / 1000000000).toFixed(2) + 'B';
    }
    if (absNum >= 1000000) {
        return (num / 1000000).toFixed(2) + 'M';
    }
    if (absNum >= 1000) {
        // 10,000 سے کم کو بغیر اعشاریہ کے دکھائیں
        if (absNum < 10000) {
             return num.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        }
        return (num / 1000).toFixed(1) + 'K';
    }
    
    // 1000 سے کم کو بغیر اعشاریہ کے اور کوما کے ساتھ دکھائیں
    return num.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
 function formatTime(ms) {
    if (ms <= 0) return "Ready!";

    const totalSeconds = Math.floor(ms / 1000);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60; // سیکنڈز نکالنا

    let timeStr = "";

    // اگر گھنٹے ہوں تو دکھائے (1h 5m 10s)
    if (h > 0) {
        timeStr += `${h}h ${m}m ${s}s`;
    } 
    // اگر صرف منٹ ہوں تو دکھائے (1m 30s)
    else if (m > 0) {
        timeStr += `${m}m ${s}s`;
    } 
    // اگر صرف سیکنڈز ہوں تو دکھائے (45s)
    else {
        timeStr += `${s}s`;
    }

    return timeStr.trim();
}


// ===============================================
// 📌 گلوبل متغیرات اور دیگر فنکشنز یہاں سے شروع ہوتے ہیں
// ===============================================


// ===============================================
// 🛑 ITEM_EMOJIS کو اس طرح اپ ڈیٹ کریں (Pickaxe شامل، Stone حذف)
// ===============================================
const ITEM_EMOJIS = {
    'Hand': '✋',
  
    'Shears': '✂️',
    'Water Can': '💧',
    'Axe': '🪓', 
    
    // ⛏️ نیا: MINING ٹول شامل
    'Pickaxe': '⛏️', // Pickaxe کا آئیکن (یہ فرض کرتے ہوئے کہ یہ شو ہوتا ہے)
    
    // Stone کو ہٹا دیا گیا ہے کیونکہ اس کے لیے آپ اب icon_img استعمال کر رہے ہیں



// نئے بیج اور فصلیں  
'Wheat Seed': '🌾', 'Corn Seed': '🌽',  
'Carrot Seed': '🥕', 'Potato Seed': '🥔', 'Onion Seed': '🧅',  
'Wheat': '🌾', 'Corn': '🌽',  
'Carrot': '🥕', 'Potato': '🥔', 'Onion': '🧅',

};

// ===============================================
// 🌾 فصلوں کا ڈیٹا (CROPS)
// یہ وہ پراڈکٹس ہیں جو کھیت سے حاصل ہوتی ہیں اور بیچی جا سکتی ہیں
// ===============================================
const CROPS = {
    'Wheat': { emoji: '🌾', sellCoins: 7, sellFGM: 0.01 },
    'Corn': { emoji: '🌽', sellCoins: 12, sellFGM: 0.02 },
    'Carrot': { emoji: '🥕', sellCoins: 15, sellFGM: 0.05 },
    'Potato': { emoji: '🥔', sellCoins: 25, sellFGM: 0.08 },
    'Onion': { emoji: '🧅', sellCoins: 45, sellFGM: 0.10 },
};
const sfx = {
    chop: new Audio('music/chop.mp3'),
    mine: new Audio('music/mine.mp3'),
    watering: new Audio('music/watering.mp3'),
    seed: new Audio('music/seedplant.mp3'), // 🆕 بیج بونے کا ساؤنڈ یہاں شامل ہے
    collect: new Audio('music/collect.mp3'),
    harvest: new Audio('music/harvest.mp3'),
    alert: new Audio('music/alert.mp3'),
    craft: new Audio('music/craft.mp3'),   // ہیمرنگ ساؤنڈ
    cooking: new Audio('music/cooking.mp3'), // کوکنگ یا جوس ساؤنڈ
    coin: new Audio('music/coin.mp3')      // ٹرانزیکشنز کے لیے
};


// آواز پلے کرنے کا فنکشن
function playSFX(audio) {
    audio.currentTime = 0;
    audio.play().catch(e => console.log("Audio play blocked"));
}

// ===============================================
// 📦 gameItems (Resources) - تصویروں کے راستوں کے ساتھ
// ===============================================
const gameItems = {
    'Wood': {
        name: "Wood",
        type: "resource",
        icon_img: 'images/wood_icon.png', 
        sellCoins: 4,   
        sellFGM: 0.01,
        // 🆙 ایکس پی ریوارڈ (لکڑی کاٹنے پر)
        xpReward: 10 
    },
    'Stone': {
        name: "Stone",
        type: "resource",
        icon_img: 'images/stone_icon.png', 
        sellCoins: 5,   
        sellFGM: 0.015,
        // 🆙 ایکس پی ریوارڈ (پتھر توڑنے پر)
        xpReward: 12
    }
};

// ان اشیاء کو اپنے موجودہ gameItems آبجیکٹ کے اندر شامل کریں
Object.assign(gameItems, {
    'Plank': { 
        name: 'Wooden Plank', 
        type: 'resource', 
        icon_img: 'images/plank_icon.png' 
    },
    'Stone Powder': { 
        name: 'Stone Powder', 
        type: 'resource', 
        icon_img: 'images/stone_powder_icon.png' 
    },
    'Brick': { 
        name: 'Stone Brick', 
        type: 'resource', 
        icon_img: 'images/brick_icon.png' 
    },
    'Stool': { 
        name: 'Wooden Stool', 
        type: 'furniture', 
        icon_img: 'images/stool_icon.png' 
    },
    'Bench': { 
        name: 'Garden Bench', 
        type: 'furniture', 
        icon_img: 'images/bench_icon.png' 
    }
});
Object.assign(gameItems, {
    'Lemon_Juice': { name: 'Lemon Juice', type: 'product', sellCoins: 300, sellFGM: 0.60 },
    'Orange_Juice': { name: 'Orange Juice', type: 'product', sellCoins: 450, sellFGM: 0.85 },
    'Apple_Juice': { name: 'Apple Juice', type: 'product', sellCoins: 600, sellFGM: 1.20 },
    'Flour': { name: 'Flour', type: 'resource', sellCoins: 50, sellFGM: 0.10 },
    'Bread': { name: 'Bread', type: 'food', sellCoins: 150, sellFGM: 0.30 },
    'Cake': { name: 'Fruit Cake', type: 'food', sellCoins: 800, sellFGM: 2.00 },
    'Veggie_Soup': { name: 'Veggie Soup', type: 'food', sellCoins: 400, sellFGM: 0.75 },
    'French_Fries': { name: 'French Fries', type: 'food', sellCoins: 120, sellFGM: 0.20 }
});

// ===============================================
// 🌱 بیج کا ڈیٹا (SEEDS)
// ===============================================
const SEEDS = {
    'Wheat Seed': {
        name: 'Wheat', 
        time: 5 * 60 * 1000, // 30 Seconds
        buyCoins: 2, 
        sellCoins: 7, 
        sellFGM: 0,
        product: 'Wheat', 
        emoji: '🌱',
        energyCost: 1,
        xpReward: 10,  // بنیادی فصل
        minLevel: 1    // لیول 1 سے دستیاب
    },
    'Corn Seed': {
        name: 'Corn', 
        time: 10 * 60 * 1000, // 1 Minute
        buyCoins: 4, 
        sellCoins: 12, 
        sellFGM: 0,
        product: 'Corn',
        emoji: '🌱',
        energyCost: 2,
        xpReward: 18,  // تھوڑی زیادہ محنت
        minLevel: 3    // لیول 3 پر کھلے گی
    },
    'Carrot Seed': {   
        name: 'Carrot', 
        time: 60 * 60 * 1000, // 15 Minutes
        buyCoins: 8, 
        sellCoins: 15, 
        sellFGM: 0,   
        product: 'Carrot',   
        emoji: '🌱',   
        energyCost: 3,
        xpReward: 35,  // زیادہ وقت، زیادہ XP
        minLevel: 5    // لیول 5 پر ان لاک
    },  
    'Potato Seed': {   
        name: 'Potato', 
        time: 120 * 60 * 1000, // 30 Minutes
        buyCoins: 15, 
        sellCoins: 25, 
        sellFGM: 0,   
        product: 'Potato',   
        emoji: '🌱',   
        energyCost: 5,
        xpReward: 60,  // لمبا انتظار، اچھا ریوارڈ
        minLevel: 8    // لیول 8 پر ان لاک
    },  
    'Onion Seed': {   
        name: 'Onion', 
        time: 180 * 60 * 1000, // 45 Minutes
        buyCoins: 30, 
        sellCoins: 45, 
        sellFGM: 2.5,   
        product: 'Onion',   
        emoji: '🌱',   
        energyCost: 8,
        xpReward: 100, // ایکسپرٹ فصل، سب سے زیادہ XP
        minLevel: 12   // لیول 12 پر ان لاک
    }
};

// ===============================================
// 🍎 FRUIT GARDEN DATA (Seeds & Products)
// ===============================================
const FRUITS = {
    // 🍋 LEMON (Level 1 سے دستیاب)
    'Lemon_Seed': {
        name: 'Lemon', 
        time: 5400 * 1000, 
        buyCoins: 100, 
        product: 'Lemon',
        emoji: '🍋',
        energyCost: 15,
        harvestLimit: 4,
        xpReward: 40,
        minLevel: 1, // شروع سے دستیاب
        stages: {
            plant: "images/lemon_stage1.png",
            tree: "images/lemon_stage2.png",
            fruit: "images/lemon_stage3.png"
        }
    },
    'Lemon': {
        name: 'Lemon', sellCoins: 80, sellFGM: 0.25, emoji: '🍋', type: 'fruit_product'
    },

    // 🍌 BANANA (Level 4 پر ان لاک ہوگا)
    'Banana_Seed': {
        name: 'Banana', 
        time: 6300 * 1000, 
        buyCoins: 120, 
        product: 'Banana',
        emoji: '🍌',
        energyCost: 18,
        harvestLimit: 4,
        xpReward: 50,
        minLevel: 4, // لیول 4 پر کھلے گا
        stages: {
            plant: "images/banana_stage1.png",
            tree: "images/banana_stage2.png",
            fruit: "images/banana_stage3.png"
        }
    },
    'Banana': {
        name: 'Banana', sellCoins: 100, sellFGM: 0.30, emoji: '🍌', type: 'fruit_product'
    },

    // 🍊 ORANGE (Level 8 پر ان لاک ہوگا)
    'Orange_Seed': {
        name: 'Orange', 
        time: 8100 * 1000, 
        buyCoins: 150, 
        product: 'Orange',
        emoji: '🍊',
        energyCost: 20,
        harvestLimit: 4,
        xpReward: 60,
        minLevel: 8, // لیول 8 پر کھلے گا
        stages: {
            plant: "images/orange_stage1.png",
            tree: "images/orange_stage2.png",
            fruit: "images/orange_stage3.png"
        }
    },
    'Orange': {
        name: 'Orange', sellCoins: 120, sellFGM: 0.35, emoji: '🍊', type: 'fruit_product'
    },

    // 🍎 APPLE (Level 15 پر ان لاک ہوگا)
    'Apple_Seed': {
        name: 'Apple', 
        time: 10800 * 1000, 
        buyCoins: 200, 
        product: 'Apple',
        emoji: '🍎',
        energyCost: 25,
        harvestLimit: 4,
        xpReward: 85,
        minLevel: 15, // لیول 15 پر کھلے گا
        stages: {
            plant: "images/apple_stage1.png",
            tree: "images/apple_stage2.png",
            fruit: "images/apple_stage3.png"
        }
    },
    'Apple': {
        name: 'Apple', sellCoins: 230, sellFGM: 0.50, emoji: '🍎', type: 'fruit_product'
    }
};




// ===============================================
// 🛠️ کرافٹنگ کی ترکیبیں (Updated with Time)
// ===============================================
const CRAFTING_RECIPES = {
    // --- بنیادی ٹولز (Tools) ---
    'Pickaxe': {
        name: "Stone Pickaxe",
        icon: '⛏️', 
        resultItem: 'Pickaxe',
        durability: 25,
        materials: { 'Wood': 5, 'Stone': 10 },
        energyCost: 20,
        timeSeconds: 500,
        xpReward: 25,
        minLevel: 1 // شروع سے دستیاب
    },
    'Axe': {
        name: "Stone Axe",
        icon: '🪓',
        resultItem: 'Axe',
        durability: 25,
        materials: { 'Wood': 3, 'Stone': 2 },
        energyCost: 15,
        timeSeconds: 400,
        xpReward: 20,
        minLevel: 1
    },
    'Shears': {
        name: "Basic Shears",
        icon: '✂️',
        resultItem: 'Shears',
        durability: 25,
        materials: { 'Stone': 15 },
        energyCost: 10,
        timeSeconds: 300,
        xpReward: 15,
        minLevel: 2 // لیول 2 پر ان لاک
    },

    // --- مٹیریل (Materials) ---
    'Plank': {
        name: "Wooden Plank",
        image: "images/plank_icon.png",
        resultItem: 'Plank',
        materials: { 'Wood': 3 },
        energyCost: 5,
        timeSeconds: 200,
        xpReward: 10,
        minLevel: 1
    },
    'Stone Powder': {
        name: "Stone Powder",
        image: "images/stone_powder_icon.png",
        resultItem: 'Stone Powder',
        materials: { 'Stone': 4 },
        energyCost: 8,
        timeSeconds: 300,
        xpReward: 12,
        minLevel: 3
    },
    'Brick': {
        name: "Stone Brick",
        image: "images/brick_icon.png",
        resultItem: 'Brick',
        materials: { 'Stone': 5, 'Stone Powder': 1 },
        energyCost: 12,
        timeSeconds: 600,
        xpReward: 30,
        minLevel: 5
    },

    // --- فرنیچر (Furniture) ---
    'Stool': {
        name: "Wooden Stool",
        image: "images/stool_icon.png",
        resultItem: 'Stool',
        materials: { 'Plank': 4 },
        energyCost: 15,
        timeSeconds: 500,
        xpReward: 45,
        minLevel: 6
    },
    'Bench': {
        name: "Garden Bench",
        image: "images/bench_icon.png",
        resultItem: 'Bench',
        materials: { 'Plank': 8, 'Brick': 2 },
        energyCost: 25,
        timeSeconds: 1200,
        xpReward: 100,
        minLevel: 10
    },

    // --- جوس (Juices) ---
    'Lemon_Juice': {
        name: "Lemon Juice", image: "images/lemon_juice.png", resultItem: 'Lemon_Juice',
        materials: { 'Lemon': 2 }, energyCost: 10, timeSeconds: 1500,
        xpReward: 40, minLevel: 2
    },
    'Orange_Juice': {
        name: "Orange Juice", image: "images/orange_juice.png", resultItem: 'Orange_Juice',
        materials: { 'Orange': 2 }, energyCost: 10, timeSeconds: 1500,
        xpReward: 65, minLevel: 9
    },
    'Apple_Juice': {
        name: "Apple Juice", image: "images/apple_juice.png", resultItem: 'Apple_Juice',
        materials: { 'Apple': 2 }, energyCost: 10, timeSeconds: 1500,
        xpReward: 90, minLevel: 16
    },
    'Banana_Juice': {
        name: "Banana Juice", image: "images/banana_juice.png", resultItem: 'Banana_Juice',
        materials: { 'Banana': 2 }, energyCost: 10, timeSeconds: 1500,
        xpReward: 55, minLevel: 5
    },

    // --- بیکری (Bakery) ---
    'Flour': {
        name: "Flour", image: "images/flour_icon.png", resultItem: 'Flour',
        materials: { 'Wheat': 5 }, energyCost: 12, timeSeconds: 200,
        xpReward: 15, minLevel: 1
    },
    'Bread': {
        name: "Fresh Bread", image: "images/bread_icon.png", resultItem: 'Bread',
        materials: { 'Flour': 2 }, energyCost: 15, timeSeconds: 3000,
        xpReward: 60, minLevel: 4
    },
    'Cake': {
        name: "Fruit Cake", image: "images/cake_icon.png", resultItem: 'Cake',
        materials: { 'Flour': 3, 'Apple': 2, 'Banana': 1 }, energyCost: 25, timeSeconds: 6000,
        xpReward: 200, minLevel: 18
    },

    // --- کھانے (Extra Suggestions) ---
    'Veggie_Soup': {
        name: "Vegetable Soup", image: "images/soup_icon.png", resultItem: 'Veggie_Soup',
        materials: { 'Carrot': 20, 'Potato': 20, 'Onion': 10 }, energyCost: 20, timeSeconds: 4500,
        xpReward: 120, minLevel: 14
    },
    'French_Fries': {
        name: "French Fries", image: "images/fries_icon.png", resultItem: 'French_Fries',
        materials: { 'Potato': 3 }, energyCost: 10, timeSeconds: 200,
        xpReward: 30, minLevel: 7
    }
};


// ===============================================
// 🛠️ TOOLS (Coins سے خریدے جانے والے ٹولز)
// ===============================================
const TOOLS = {
    'Shears': { 
        name: 'Shears',
        buyCoins: 150, 
        type: 'Crop Tool', 
        durability: 25, // 👈 براہ راست ویلیو لکھیں
        emoji: '✂️' 
    },
    'Water Can': { 
        name: 'Water Can',
        buyCoins: 150, 
        type: 'Water Tool', 
        durability: 25, 
        emoji: '💧' 
    },
    'Axe': { 
        name: 'Stone Axe', 
        emoji: '🪓', 
        buyCoins: 150, 
        durability: 25, 
        type: 'Axe' 
    },
    'Pickaxe': { 
        name: 'Stone Pickaxe', 
        emoji: '⛏️', 
        buyCoins: 150, 
        durability: 25, 
        type: 'Pickaxe' 
    }
};



/**
 * 🛒 مارکیٹ میں خرید و فروخت کا مرکزی فنکشن (درست شدہ)
 */
function processConfirmedAction(action, itemKey, quantity, currency) {
    itemKey = itemKey.trim();
    quantity = parseInt(quantity);

    if (isNaN(quantity) || quantity <= 0) return;

    // ڈیٹا تلاش کریں
    const itemData = TOOLS[itemKey] || FRUITS[itemKey] || SEEDS[itemKey] || 
                     NFT_TOOLS[itemKey] || CROPS[itemKey] || gameItems[itemKey];

    if (!itemData) {
        alert(`Error: Item data missing for ${itemKey}`);
        return;
    }

    // -----------------------------------------------------
    // 🛒 BUY LOGIC
    // -----------------------------------------------------
    if (action === "buy") {
        let costPerItem = parseFloat(itemData.buyCoins || itemData.seedPrice || 0);
        const totalCost = costPerItem * quantity;

        if (totalCost > 0) {
            if (currency === "coins" && coins < totalCost) {
                alert(`Not enough coins!`); return;
            }
            if (currency === "fgm" && fgm < totalCost) {
                alert(`Not enough FGM!`); return;
            }

            // رقم کاٹیں
            if (currency === "coins") coins -= totalCost;
            if (currency === "fgm") fgm -= totalCost;

            // انوینٹری اپ ڈیٹ (ٹولز کے لیے خاص لاجک)
            // 🛑 یہاں چیک کریں کہ کیا یہ ٹول ہے
            if (TOOLS[itemKey]) {
                // ٹول کی طاقت (Durability) حاصل کریں (ڈیفالٹ 25 اگر نہ ملے)
                const durabilityPerUnit = TOOLS[itemKey].durability || 25; 
                const totalDurabilityToAdd = durabilityPerUnit * quantity;
                
                // انوینٹری میں نمبر جمع کریں
                inventory[itemKey] = (inventory[itemKey] || 0) + totalDurabilityToAdd;
                console.log(`Tool Added: ${itemKey} + ${totalDurabilityToAdd} Durability`);
            } 
            else if (NFT_TOOLS[itemKey]) {
                if (!inventory[itemKey]) inventory[itemKey] = [];
                for (let i = 0; i < quantity; i++) {
                    inventory[itemKey].push({
                        currentDurability: itemData.durability,
                        maxDurability: itemData.durability
                    });
                }
            } else {
                // بیج اور دیگر اشیاء کے لیے صرف تعداد (1, 2, 5)
                inventory[itemKey] = (inventory[itemKey] || 0) + quantity;
            }
            alert(`Successfully bought ${quantity}x ${itemData.name || itemKey}`);
        }
    }

    // 💰 SELL LOGIC (پہلے جیسا ہی رہے گا)
    else if (action === "sell") {
        let revenuePerItem = parseFloat(itemData.sellCoins || 0);
        const invValue = inventory[itemKey] || 0;
        const actualOwned = Array.isArray(invValue) ? invValue.length : invValue;

        if (quantity > actualOwned) {
            alert(`Not enough items!`); return;
        }

        const totalRevenue = revenuePerItem * quantity;
        if (totalRevenue > 0) {
            coins += totalRevenue;
            if (Array.isArray(inventory[itemKey])) {
                inventory[itemKey].splice(0, quantity);
            } else {
                inventory[itemKey] -= quantity;
            }

            if (inventory[itemKey] <= 0 || (Array.isArray(inventory[itemKey]) && inventory[itemKey].length === 0)) {
                delete inventory[itemKey];
                if (selectedItem === itemKey) selectItem('Hand');
            }
            if (typeof playSound === 'function') playSound('coin.mp3', 0.5);
            alert(`Sold ${quantity}x for ${totalRevenue} Coins.`);
        }
    }

    saveGameData();
    updateUI();
}



// --- Global State ---
let isGameDataLoaded = false;


// ==========================================
// 🚀 گیم شروع کرنے کا مرکزی طریقہ (صرف آن لائن)
// ==========================================
function initGame() {
    console.log("🌐 Initializing Online Mode...");
    
    // فائر بیس اسٹیٹ چیکر
    auth.onAuthStateChanged((user) => {
        if (user) {
            console.log("✅ User authenticated:", user.email);
            document.getElementById('auth-overlay').style.display = 'none';
            loadDataFromCloud(user.uid);
        } else {
            console.log("❌ Authentication required.");
            document.getElementById('auth-overlay').style.display = 'flex';
            // اگر لاگ ان نہیں تو گیم کا باقی حصہ بلاک رہے گا
            isGameDataLoaded = false;
        }
    });

    // بنیادی سیٹنگز
    if (document.getElementById('background-music')) {
        document.getElementById('background-music').volume = 0.2;
    }

    // گیم لوپ صرف 1 سیکنڈ بعد شروع کریں
    setInterval(gameLoop, 1000); 
}

// ==========================================
// 🔄 گیم لوپ (ڈیٹا لوڈ ہونے کے بعد ہی چلے گا)
// ==========================================
function gameLoop() {
    // 🛑 انٹرنیٹ یا ڈیٹا نہ ہونے کی صورت میں گیم روک دیں
    if (!isGameDataLoaded || !navigator.onLine) {
        if (!navigator.onLine) console.warn("⚠️ Offline: Game Paused.");
        return;
    }

    handleCropGrowth(farmPlots, 'farm');
    
    if (currentScreen === 'fruit-garden') renderFruitGarden(); 
    if (currentScreen === 'trees') renderTrees();
    if (currentScreen === 'mining') renderRocks();

    // ⚡ انرجی ریکوری
    if (energy < 500) {
        energyRegenCounter++; 
        if (energyRegenCounter >= 60) { 
            energy = Math.min(500, energy + 1); 
            energyRegenCounter = 0; 
        }
    }
    
    updateUI();  
    
    // 💾 کلاؤڈ آٹو سیو
    saveCounter++;
    if (saveCounter >= 60) {
        saveGameData();
        saveCounter = 0;
    }
}

// ==========================================
// 📥 صرف کلاؤڈ سے ڈیٹا لوڈ کرنا
// ==========================================
function loadDataFromCloud(uid) {
    database.ref('users/' + uid).once('value').then((snapshot) => {
        const data = snapshot.val();
        
        if (data && data.inventory) {
            console.log("📦 Online Data Found. Applying...");
            applyLoadedData(data);
        } else {
            console.log("🎁 New Player. Creating Cloud Profile...");
            setupStarterPackOnCloud(uid);
        }
    }).catch(err => {
        alert("❌ Connection Error: Please check your internet.");
        console.error(err);
    });
}

function setupStarterPackOnCloud(uid) {
    // نیا اور مکمل ڈیٹا اسٹرکچر
    const starterPack = {
        coins: 500,
        fgm: 0,
        energy: 500,
        inventory: { 
            'Hand': 999999999, 
            'Axe': 25, 
            'Pickaxe': 25, 
            'Water Can': 25, 
            'Shears': 25,
            'Wheat Seed': 10,
            'Corn Seed': 5,
            'Lemon_Seed': 2 
        },
        farmSoilCount: 5,
        farmPlots: Array(5).fill(null).map(() => ({
            plantType: null, stage: 0, lastWatered: 0, isReady: false
        })),
        fruitGardenPlots: Array(6).fill(null).map(() => ({ 
            isEmpty: true, type: null, stage: 0, harvestCount: 0, lastGrowTime: 0 
        })),
        gameTrees: Array(3).fill(null).map(() => createNewTree()),
        mineRocks: Array(2).fill(null).map(() => createNewRock('Stone')),
        lastSaveTime: Date.now()
    };
    
    // براہ راست کلاؤڈ پر لکھیں
    database.ref('users/' + uid).set(starterPack).then(() => {
        applyLoadedData(starterPack);
    });
}

function applyLoadedData(gameData) {
    // 1. لوڈنگ ٹیکسٹ اپ ڈیٹ کریں
    const loadingText = document.getElementById('loading-text');
    const bar = document.getElementById('loading-bar-fill');
    if (loadingText) loadingText.textContent = "Syncing your farm assets...";
    if (bar) bar.style.width = "40%";

    // 2. تمام بنیادی ویری ایبلز کو کلاؤڈ ڈیٹا سے بھر دیں
    coins = gameData.coins ?? 500;
    fgm = gameData.fgm ?? 0;
    window.usdc = gameData.usdc ?? 0;
    inventory = gameData.inventory || { 'Hand': 999999 };

    // ⭐ VIP ڈیٹا لوڈ کریں
    window.isVIP = gameData.isVIP || false;
    window.vipExpiry = gameData.vipExpiry || 0;
    window.vipType = gameData.vipType || 0; 

    // 3. 🔋 انرجی اور ری جنریشن کا حساب (VIP کے مطابق)
    const maxEnergyLimit = window.isVIP ? 1000 : 500;
    const refillRateMinutes = window.isVIP ? 1 : 2; 

    let savedEnergy = gameData.energy ?? 500;
    let lastTime = gameData.lastSaveTime || 0;

    if (lastTime > 0) {
        const currentTime = Date.now();
        const secondsPassed = Math.floor((currentTime - lastTime) / 1000);
        const energyRecovered = Math.floor(secondsPassed / (refillRateMinutes * 60));
        
        energy = Math.min(maxEnergyLimit, savedEnergy + energyRecovered);
        if (energyRecovered > 0) console.log(`🔋 Offline Recovery: +${energyRecovered} Energy.`);
    } else {
        energy = savedEnergy;
    }
    
    // 4. کھلاڑی کی معلومات اور لیول
    playerLevel = gameData.playerLevel || 1;
    xp = gameData.xp || 0;
    window.username = gameData.username || "Farmer";

    // 5. فارم اور ریسورسز کا ڈیٹا
    farmSoilCount = gameData.farmSoilCount || 5;
    farmPlots = gameData.farmPlots || [];
    fruitGardenPlots = gameData.fruitGardenPlots || [];
    gameTrees = gameData.gameTrees || [];
    mineRocks = gameData.mineRocks || [];
    dailyTasks = gameData.dailyTasks || [];
    window.lastTaskReset = gameData.lastTaskReset || 0;

    // 🛠️ 6. کرافٹنگ سلاٹس
    window.craftingSlots = gameData.craftingSlots || [
        { id: 0, isBusy: false, activeRecipeId: null, endTime: 0 },
        { id: 1, isBusy: false, activeRecipeId: null, endTime: 0 }
    ];

    if (bar) bar.style.width = "80%";

    // 7. پروفائل UI اپ ڈیٹ کریں
    const user = auth.currentUser;
    if (user) {
        if (document.getElementById('prof-name')) document.getElementById('prof-name').textContent = window.username;
        if (document.getElementById('prof-email')) document.getElementById('prof-email').textContent = user.email;
        if (document.getElementById('vip-tag')) {
            document.getElementById('vip-tag').textContent = window.isVIP ? "⭐ VIP Member" : "Standard";
            document.getElementById('vip-tag').style.color = window.isVIP ? "#f1c40f" : "#fff";
        }
    }

    // 8. اسٹیٹس چیک کریں اور لسنرز شروع کریں
    if (typeof checkVIPStatus === 'function') checkVIPStatus();
    isGameDataLoaded = true;
    
    updateUI();
    if (typeof updateProfileUI === 'function') updateProfileUI();
    if (typeof renderCraftingRecipes === 'function') renderCraftingRecipes();

    // ✨ 9. لوڈنگ اسکرین ختم کرنے کی ہموار لاجک
    if (bar) bar.style.width = "100%";
    if (loadingText) loadingText.textContent = "Ready to Farm!";

setTimeout(() => {
        const loader = document.getElementById('loading-screen');
        if (loader) {
            loader.style.transition = "opacity 0.8s ease";
            loader.style.opacity = "0";
            setTimeout(() => {
                loader.style.display = "none";
                const lastScreen = localStorage.getItem('lastActiveScreen');
                showScreen(lastScreen && lastScreen !== 'null' ? lastScreen : 'farm');
            }, 800);
        }
    }, 1000);

    // 🎁 10. ایڈمن ریوارڈز سسٹم ایکٹو کریں
    // اسے بغیر کسی تاخیر کے کال کریں تاکہ ریفریش ہوتے ہی لائیو لسنر لگ جائے
    if (typeof checkForAdminRewards === 'function') {
        checkForAdminRewards(); 
        console.log("🔔 Reward system active and listening for updates.");
    }

    console.log("✅ Game Synced. Welcome, " + window.username);
}
// VIP اسٹیٹس چیک کرنے والا فنکشن
function checkVIPStatus() {
    if (window.isVIP && window.vipExpiry > 0) {
        if (Date.now() > window.vipExpiry) {
            window.isVIP = false;
            window.vipType = 0;
            window.vipExpiry = 0;
            alert("Your VIP Membership has expired!");
            if (typeof saveGameData === 'function') saveGameData();
        }
    }
}


// game.js میں نوٹیفکیشن چیک کرنے کا فنکشن
// game.js میں 'checkForAdminRewards' کو اس سے بدل دیں
function sendRewardWithCheck() {
    const uid = document.getElementById('reward-uid').value.trim();
    const type = document.getElementById('reward-type').value;
    const amountInput = document.getElementById('reward-amount').value;
    const amount = parseFloat(amountInput);
    let itemName = document.getElementById('reward-item-name').value.trim(); // Wheat جیسا لکھیں گے ویسا ہی رہے گا

    if (!uid || isNaN(amount)) { 
        alert("Fill all fields correctly!");
        return; 
    }

    // 🛑 آئٹم کی موجودگی کی تصدیق (Case Sensitive Check)
    if (type === 'item') {
        // یہاں وہ تمام نام لکھیں جو آپ کی گیم کی SEEDS یا TOOLS لسٹ میں ہیں
        const allGameItems = [
    // 🛠️ Tools
    "Shears", "Water Can", "Axe", "Pickaxe", "Hand",
    
    // 🌱 Seeds
    "Wheat Seed", "Corn Seed", "Carrot Seed", "Potato Seed", "Onion Seed",
    "Lemon_Seed", "Banana_Seed", "Orange_Seed", "Apple_Seed",
    
    // 🌾 Crops & Fruits
    "Wheat", "Corn", "Carrot", "Potato", "Onion",
    "Lemon", "Banana", "Orange", "Apple",
    
    // 🪵 Resources & Materials
    "Wood", "Stone", "Plank", "Stone Powder", "Brick", "Flour",
    
    // 🍹 Juices
    "Lemon_Juice", "Orange_Juice", "Apple_Juice", "Banana_Juice",
    
    // 🍞 Food & Bakery
    "Bread", "Cake", "Veggie_Soup", "French_Fries",
    
    // 🪑 Furniture
    "Stool", "Bench"
];

        
        if (!allGameItems.includes(itemName)) {
            alert(`❌ ERROR: '${itemName}' is not a valid game item! Please check spelling (e.g., Wheat instead of wheat).`);
            return;
        }
    }

    const reason = prompt("Enter reward reason:", "Official Admin Reward");
    if (reason === null) return;

    database.ref('users/' + uid).once('value').then(snap => {
        const data = snap.val();
        if (!data) throw new Error("Player not found!");

        let updates = {};
        let finalTypeForNotif = type === 'item' ? itemName : type;

        // 💰 ڈیٹا بیس اپ ڈیٹ (صرف ایک بار)
        if (type === 'coins') updates['coins'] = (Number(data.coins) || 0) + amount;
        else if (type === 'fgm') updates['fgm'] = (Number(data.fgm) || 0) + amount;
        else if (type === 'usdc') updates['usdc'] = (Number(data.usdc) || 0) + amount;
        else if (type === 'energy') updates['energy'] = (Number(data.energy) || 0) + amount;
        else if (type === 'item') {
            let inv = data.inventory || {};
            inv[itemName] = (Number(inv[itemName]) || 0) + amount;
            updates['inventory'] = inv;
        }

        // 🔔 نوٹیفکیشن (بغیر toUpperCase کے تاکہ Wheat 'WHEAT' نہ بنے)
        updates[`notifications/new_reward`] = {
            amount: amount,
            type: finalTypeForNotif, // یہاں سے .toUpperCase() ہٹا دیا گیا ہے
            reason: reason,
            timestamp: Date.now(),
            isRead: false 
        };

        return database.ref('users/' + uid).update(updates);
    }).then(() => {
        alert("✅ Success! Reward delivered correctly.");
    }).catch(err => alert("❌ Failed: " + err.message));
}


function showRewardPopup(amount, type, reason) {
    const oldPopup = document.getElementById('admin-reward-overlay');
    if (oldPopup) oldPopup.remove();

    const isVIPReward = type.toUpperCase().includes("VIP");
    const themeColor = isVIPReward ? "#f1c40f" : "#2ecc71"; 
    const icon = isVIPReward ? "⭐" : "🎁";
    const title = isVIPReward ? "VIP Activated!" : "Admin Gift!";

    const popupHtml = `
        <div id="admin-reward-overlay" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.9); display:flex; justify-content:center; align-items:center; z-index:999999; backdrop-filter: blur(5px);">
            <div style="background:#fff; width:85%; max-width:380px; padding:30px; border-radius:25px; text-align:center; border:4px solid ${themeColor}; box-shadow: 0 15px 35px rgba(0,0,0,0.5); animation: popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);">
                <div style="font-size:60px; margin-bottom:10px;">${icon}</div>
                <h2 style="color:#2c3e50; margin:0;">${title}</h2>
                
                <div style="background:${isVIPReward ? '#fffdf0' : '#f1f9f1'}; padding:20px; border-radius:15px; margin:20px 0; border:2px dashed ${themeColor};">
                    <h3 style="color:${isVIPReward ? '#d4ac0d' : '#27ae60'}; margin:0; font-size:26px;">+ ${amount} ${type.toUpperCase()}</h3>
                    <p style="margin:8px 0 0; font-size:14px; color:#34495e; font-style: italic;">"${reason || 'Enjoy your reward!'}"</p>
                </div>

                <button onclick="document.getElementById('admin-reward-overlay').remove(); if(typeof updateUI === 'function') updateUI(); if(typeof drawInventoryItems === 'function') drawInventoryItems();" 
                    style="background:linear-gradient(135deg, ${themeColor}, ${isVIPReward ? '#d4ac0d' : '#27ae60'}); color:white; border:none; padding:15px; border-radius:12px; font-size:18px; font-weight:bold; cursor:pointer; width:100%; box-shadow: 0 5px 15px rgba(0,0,0,0.2);">
                    ${isVIPReward ? 'AWESOME!' : 'CLAIM NOW'}
                </button>
            </div>
        </div>
        <style>
            @keyframes popIn {
                from { transform: scale(0.6); opacity: 0; }
                to { transform: scale(1); opacity: 1; }
            }
        </style>
    `;
    document.body.insertAdjacentHTML('beforeend', popupHtml);

    if (isVIPReward && sfx.levelup) playSFX(sfx.levelup);
    else if (sfx.reward) playSFX(sfx.reward);
}


// گیم شروع ہوتے ہی اسے کال کریں
auth.onAuthStateChanged((user) => {
    if (user) {
        setTimeout(checkForAdminRewards, 3000); // لاگ ان کے 3 سیکنڈ بعد چیک کریں
    }
});
function checkForAdminRewards() {
    const user = auth.currentUser;
    if (!user) return;

    database.ref(`users/${user.uid}/notifications/new_reward`).on('value', (snapshot) => {
        const rewardData = snapshot.val();

        if (rewardData && rewardData.isRead === false) {
            // 🚀 پاپ اپ سے پہلے ڈیٹا بیس سے تازہ ترین بیلنس حاصل کریں
            database.ref(`users/${user.uid}`).once('value').then((snap) => {
                const updatedData = snap.val();
                if (updatedData) {
                    // لوکل ویری ایبلز کو اپ ڈیٹ کریں
                    coins = updatedData.coins || 0;
                    window.fgm = updatedData.fgm || 0;
                    energy = updatedData.energy || 0;
                    inventory = updatedData.inventory || {};
                    window.isVIP = updatedData.isVIP || false;
                    
                    // اب پاپ اپ دکھائیں
                    showRewardPopup(rewardData.amount, rewardData.type, rewardData.reason);
                }
            });

            // نوٹیفکیشن کو پڑھا ہوا مارک کریں
            database.ref(`users/${user.uid}/notifications/new_reward`).update({ isRead: true });
        }
    });
}

// ==========================================
// 💾 کلاؤڈ سیونگ (حتمی اور مکمل ورژن)
// ==========================================
function saveGameData() {
    const user = auth.currentUser;
    if (!isGameDataLoaded || !user) return;

    // 📱 لوکل سٹوریج میں موجودہ اسکرین (Page) سیو کریں
    // اس سے ریفریش کرنے پر کھلاڑی اسی جگہ واپس آئے گا
    localStorage.setItem('lastActiveScreen', currentScreen);

    const gameState = {
        coins: coins,
        fgm: fgm,
        energy: energy,
        energyRegenCounter: energyRegenCounter,
        usdc: window.usdc,

        isVIP: window.isVIP || false,
        vipExpiry: window.vipExpiry || 0,
        vipType: window.vipType || 0,

        playerLevel: playerLevel,
        xp: xp,
        username: window.username || "Farmer",

        inventory: inventory,
        dailyTasks: dailyTasks,
        lastTaskReset: window.lastTaskReset || 0,

        farmSoilCount: farmSoilCount,
        farmPlots: farmPlots,
        fruitGardenPlots: fruitGardenPlots,
        gameTrees: gameTrees,
        mineRocks: mineRocks,

        // ⭐ نئے کرافٹنگ سلاٹس کا ڈیٹا (جو ہم نے پہلے بنایا تھا)
        craftingSlots: window.craftingSlots || [],

        lastSaveTime: Date.now()
    };

    database.ref('users/' + user.uid).update(gameState)
        .then(() => {
            console.log("☁️ Cloud Updated & Page Location Saved.");
        })
        .catch(e => {
            console.error("❌ Sync Failed:", e);
        });
}


// ==========================================
// 🚪 یوٹیلٹی فنکشنز
// ==========================================
function logoutPlayer() {
    // Show confirmation dialog to the player
    const confirmLogout = confirm("Are you sure you want to logout from the game?");

    if (confirmLogout) {
        // If player clicks 'OK', sign out from Firebase
        auth.signOut().then(() => {
            alert("Logged out successfully!");
            // Reload the page to bring back the login screen
            location.reload(); 
        }).catch((error) => {
            console.error("Logout Error:", error);
            alert("Something went wrong during logout.");
        });
    } else {
        // If player clicks 'Cancel', just log to console
        console.log("Logout cancelled by user.");
    }
}
// پروفائل کی تفصیلات اور XP بار کو اپ ڈیٹ کرنے کا فنکشن
function updateProfileUI() {
    const user = auth.currentUser;
    
    // 1. نام اور ای میل (فائر بیس ڈیٹا سے سنک کریں)
    if (user) {
        // window.username وہ ویری ایبل ہے جو applyLoadedData میں سیٹ ہوتا ہے
        const displayUserName = window.username || user.displayName || "Farmer";

        if (document.getElementById('prof-name')) {
            document.getElementById('prof-name').textContent = displayUserName; 
        }
        if (document.getElementById('prof-email')) {
            document.getElementById('prof-email').textContent = user.email;
        }
    }

    // 2. لیول اور XP بار (نئے 4-Phase فارمولے کے مطابق)
    const xpBarPop = document.getElementById('xp-bar-pop');
    const xpTextPop = document.getElementById('xp-text-pop');
    const levelDisplay = document.getElementById('level-display-pop');

    if (xpBarPop) {
        // 🎯 پرانے 'playerLevel * 100' کی جگہ نیا فنکشن استعمال کریں
        let nextLevelXP = getXPForNextLevel(playerLevel); 
        let xpPercent = (xp / nextLevelXP) * 100;
        
        // لیول ٹیکسٹ اپ ڈیٹ کریں
        if (levelDisplay) levelDisplay.textContent = playerLevel; 

        // بار کی چوڑائی اور اینیمیشن
        xpBarPop.style.width = `${Math.min(100, xpPercent)}%`; 
        xpBarPop.style.transition = "width 0.4s ease-out"; 

        // XP ٹیکسٹ اپ ڈیٹ کریں (مثال: 500 / 1200 XP)
        if (xpTextPop) {
            xpTextPop.textContent = `${Math.floor(xp)} / ${nextLevelXP} XP`;
        }
    }
}



// پروفائل پاپ اپ کھولنے کا فنکشن
function openProfileModal() {
    // مینیو بند کریں
    if (document.getElementById('menu-modal')) {
        document.getElementById('menu-modal').style.display = 'none';
    }
    
    // ڈیٹا اپ ڈیٹ کریں اور پاپ اپ دکھائیں
    updateProfileUI(); 
    document.getElementById('profile-modal').style.display = 'flex';
}
function buyVIP(months, price) {
    // 1. Check if the player has enough USDC balance
    if (window.usdc < price) {
        alert(`Insufficient Balance! You need ${price} USDC for this plan.`);
        return;
    }

    // 2. Ask for player confirmation
    const confirmBuy = confirm(`Do you want to buy a ${months} months VIP membership for ${price} USDC?`);
    
    if (confirmBuy) {
        // 3. Deduct the balance
        window.usdc -= price;

        // 4. Calculate VIP Expiry (30 days per month in milliseconds)
        const durationInMs = months * 30 * 24 * 60 * 60 * 1000;
        
        if (window.isVIP && window.vipExpiry > Date.now()) {
            // If already a VIP, extend the existing expiry time
            window.vipExpiry += durationInMs;
        } else {
            // If buying for the first time, start from the current time
            window.vipExpiry = Date.now() + durationInMs;
        }

        // 5. Activate VIP status
        window.isVIP = true;
        window.vipType = months;

        // 6. Save game data and update UI
        saveGameData(); 
        updateUI(); // To reflect the new USDC balance and VIP status
        
        // Trigger Success Modal
        showSuccessModal();
    }
}

        function showSuccessModal() {
    document.getElementById('vip-success-modal').style.display = 'flex';
    // یہاں آپ چاہیں تو تالیوں کی آواز (Sound Effect) بھی چلا سکتے ہیں
}

function closeSuccessModal() {
    document.getElementById('vip-success-modal').style.display = 'none';
    location.reload(); // گیم ریفریش کریں تاکہ تمام VIP مراعات فوری لاگو ہو جائیں
}
function openVIPShop() {
    const modal = document.getElementById('vip-shop-modal');
    if (modal) {
        modal.style.display = 'flex';
    }
}
function closeVIPShop() {
    const modal = document.getElementById('vip-shop-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}
// اگر کھلاڑی ونڈو سے باہر کلک کرے تو شاپ بند ہو جائے
window.onclick = function(event) {
    const modal = document.getElementById('vip-shop-modal');
    const successModal = document.getElementById('vip-success-modal');
    
    if (event.target == modal) {
        closeVIPShop();
    }
    if (event.target == successModal) {
        closeSuccessModal();
    }
}

// اپنے buyVIP فنکشن کے اندر alert کی جگہ یہ لکھیں:
// alert("Success!"); کی جگہ -> showSuccessModal();


function updateUI() {
    // 1. ہیڈر اسٹیٹس (Coins, FGM اور Level)
    const coinEl = document.getElementById('coins-display');
    const fgmEl = document.getElementById('fgm-display');
    const levelEl = document.getElementById('level-display'); 
    const exUsdcEl = document.getElementById('ex-usdc-val');
    const exFgmEl = document.getElementById('ex-fgm-val');

    // USDC بیلنس اپ ڈیٹ کریں
    if (exUsdcEl) {
        exUsdcEl.textContent = `$${(typeof window.usdc === 'number') ? window.usdc.toFixed(2) : "0.00"}`;
    }
    
    // بنیادی ویلیوز اپ ڈیٹ کریں
    if (coinEl) coinEl.textContent = (typeof coins === 'number') ? coins.toLocaleString() : "0"; 
    if (fgmEl) fgmEl.textContent = (typeof fgm === 'number') ? fgm.toFixed(2) : "0.00"; 
    if (levelEl) levelEl.textContent = playerLevel || 1;

    // ایکسچینج اسکرین پر FGM بیلنس
    if (exFgmEl) {
        exFgmEl.textContent = (typeof fgm === 'number') ? fgm.toFixed(2) : "0.00";
    }

    // ⭐ 2. VIP Status Update (Exchange Page)
    const vipBox = document.getElementById('ex-vip-status-box');
    const expiryText = document.getElementById('vip-expiry-display');

    if (vipBox && expiryText) {
        if (window.isVIP) {
            vipBox.style.display = 'block';
            const date = new Date(window.vipExpiry);
            expiryText.textContent = `Expires: ${date.toLocaleDateString()} at ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
        } else {
            vipBox.style.display = 'none';
        }
    }

    // 3. انرجی اور XP بار کی اپ ڈیٹ
    // (اب یہ فنکشن VIP کے 1000 انرجی رول کو خود ہینڈل کرے گا)
    updateStatBars(); 

    // 4. اسکرین کے مطابق اسمارٹ اپ ڈیٹس
    if (!isGameDataLoaded) return; 

    if (currentScreen === 'farm') {
        if (typeof drawPlots === 'function') drawPlots();
    } 
    else if (currentScreen === 'fruit-garden') {
        if (typeof renderFruitGarden === 'function') renderFruitGarden();
    } 
    else if (currentScreen === 'mining') {
        if (typeof renderRocks === 'function') renderRocks();
    } 
    else if (currentScreen === 'inventory') {
        if (typeof drawInventoryItems === 'function') drawInventoryItems();
    } 
    else if (currentScreen === 'exchange') {
        if (typeof renderTransactionHistory === 'function') renderTransactionHistory();
    }
    else if (currentScreen === 'shop') {
        const sellSection = document.getElementById('sell-section');
        if (sellSection && sellSection.style.display === 'block') {
            if (typeof renderSellShop === 'function') renderSellShop();
        } else {
            if (typeof renderBuyShop === 'function') renderBuyShop();
        }
    }
    else if (currentScreen === 'crafting') {
        // کرافٹنگ اسکرین پر سلاٹس اپ ڈیٹ کریں
        if (typeof renderCraftingRecipes === 'function') renderCraftingRecipes();
    }

    // 5. منتخب شدہ آئٹم ڈسپلے
    if (typeof updateSelectedDisplay === 'function') updateSelectedDisplay();
    
    // 6. مائننگ ٹول ڈسپلے
    const miningToolEl = document.getElementById('selected-tool-display-mining');
    if (miningToolEl) {
        miningToolEl.innerText = (selectedItem === 'Hand') ? "✋ Hand" : selectedItem;
    }
}


// بارز (Energy & XP) کو اپ ڈیٹ کرنے کا مددگار فنکشن
function updateStatBars() {
    // ⭐ VIP فائدہ نمبر 1: میکس انرجی کا تعین
    const maxEnergyLimit = window.isVIP ? 1000 : 500;

    // ⚡ Energy Bar
    const energyBar = document.getElementById('energy-bar'); // یا 'energy-bar-fill' جو بھی آپ کی ID ہے
    const energyDisplay = document.getElementById('energy-display');
    
    if (energyBar && energyDisplay) {
        // انرجی ٹیکسٹ اپ ڈیٹ کریں (مثال: 750 / 1000)
        energyDisplay.textContent = `${Math.floor(energy)} / ${maxEnergyLimit}`;
        
        // فیصد کا حساب (اب یہ 500 کے بجائے maxEnergyLimit پر تقسیم ہوگا)
        let energyPercent = (energy / maxEnergyLimit) * 100;
        energyBar.style.width = `${Math.min(100, Math.max(0, energyPercent))}%`;

        // ✨ VIP کے لیے انرجی بار کا رنگ سنہرا (Golden) کریں
        if (window.isVIP) {
            energyBar.style.background = "linear-gradient(90deg, #f1c40f, #f39c12)";
            energyBar.style.boxShadow = "0 0 10px rgba(241, 196, 15, 0.5)";
        } else {
            energyBar.style.background = "#2ecc71"; // عام پلیر کے لیے سبز
            energyBar.style.boxShadow = "none";
        }
    }

    // ✨ XP Bar (آپ کے نئے 4-Phase سسٹم کے مطابق)
    const xpBarFill = document.getElementById('xp-bar-fill') || document.getElementById('xp-bar');
    const xpText = document.getElementById('xp-text-display');
    const levelText = document.getElementById('player-level-display');

    if (xpBarFill) {
        // 🎯 پرانے 'playerLevel * 100' کی جگہ نیا فنکشن کال کریں
        let nextLevelXP = getXPForNextLevel(playerLevel); 
        let xpPercent = (xp / nextLevelXP) * 100;

        // بار کی چوڑائی اپ ڈیٹ کریں
        xpBarFill.style.width = `${Math.min(100, xpPercent)}%`;
        xpBarFill.style.transition = "width 0.3s ease-out"; // ہموار حرکت کے لیے

        // اگر XP ٹیکسٹ موجود ہے تو اسے بھی اپ ڈیٹ کریں
        if (xpText) {
            xpText.innerText = `${Math.floor(xp)} / ${nextLevelXP} XP`;
        }
        
        // لیول ٹیکسٹ اپ ڈیٹ کریں
        if (levelText) {
            levelText.innerText = `Level: ${playerLevel}`;
        }
    }
}
function adminGiveVIP() {
    const uid = document.getElementById('admin-vip-uid').value.trim();
    const months = parseInt(document.getElementById('admin-vip-months').value);
    
    if (!uid) { alert("Please enter Player UID!"); return; }

    const durationInMs = months * 30 * 24 * 60 * 60 * 1000;
    const expiry = Date.now() + durationInMs;

    // فائر بیس میں براہِ راست اپ ڈیٹ کریں
    database.ref('users/' + uid).update({
        isVIP: true,
        vipExpiry: expiry,
        vipType: months
    }).then(() => {
        alert(`✅ Successfully granted ${months} months VIP to player: ${uid}`);
    }).catch(e => {
        alert("❌ Error: " + e.message);
    });
}

// ایکس پی حاصل کرنے اور لیول چیک کرنے کا مین فنکشن
// 1️⃣ ہر لیول کے لیے درکار XP کا نیا فارمولا (1.5x, 1.2x, 1.1x)
// 1️⃣ ہر لیول کے لیے درکار XP کا حساب (4-Phase Formula)
function getXPForNextLevel(level) {
    let baseXP = 100;
    if (level <= 15) return Math.floor(baseXP * Math.pow(1.5, level - 1));
    
    let xpAtLevel15 = Math.floor(baseXP * Math.pow(1.5, 14));
    if (level <= 30) return Math.floor(xpAtLevel15 * Math.pow(1.2, level - 15));
    
    let xpAtLevel30 = Math.floor(xpAtLevel15 * Math.pow(1.2, 15));
    if (level <= 50) return Math.floor(xpAtLevel30 * Math.pow(1.1, level - 30));
    
    let xpAtLevel50 = Math.floor(xpAtLevel30 * Math.pow(1.1, 20));
    return Math.floor(xpAtLevel50 * Math.pow(1.05, level - 50));
}

// 2️⃣ XP حاصل کرنے کا مین فنکشن
function gainXP(amount) {
    xp += Number(amount); 
    let nextLevelXP = getXPForNextLevel(playerLevel);

    while (xp >= nextLevelXP) {
        xp -= nextLevelXP; 
        playerLevel++;
        levelUpEffect(); 
        nextLevelXP = getXPForNextLevel(playerLevel);
    }

    // ✨ ریفریش کے بغیر پروفائل بار اپ ڈیٹ کریں
    updateLevelBarUI();
    // مین گیم کی کرنسی وغیرہ اپ ڈیٹ کریں
    if (typeof updateUI === 'function') updateUI(); 
    saveGameData(); 
}
function updateLevelBarUI() {
    // آپ کے HTML کے مطابق IDs: xp-bar-pop, xp-text-pop, level-display-pop
    const xpBarPop = document.getElementById('xp-bar-pop'); 
    const xpTextPop = document.getElementById('xp-text-pop');
    const levelDisplayPop = document.getElementById('level-display-pop');

    let nextLevelXP = getXPForNextLevel(playerLevel);
    let percentage = (xp / nextLevelXP) * 100;

    if (xpBarPop) {
        xpBarPop.style.width = Math.min(100, percentage) + "%";
        xpBarPop.style.transition = "width 0.4s ease-out"; // ہموار حرکت
    }

    if (levelDisplayPop) levelDisplayPop.innerText = playerLevel;
    if (xpTextPop) xpTextPop.innerText = `${Math.floor(xp)} / ${nextLevelXP} XP`;
    
    console.log(`XP Updated: ${xp}/${nextLevelXP}`);
}


// 3️⃣ پروفائل بار اپ ڈیٹ کرنے کا فنکشن (صرف پروفائل پاپ اپ کے لیے)
function levelUpEffect() {
    // 1. انرجی کا تعین (VIP کے لیے 1000، عام کے لیے 500)
    // 'window.isVIP' استعمال کرنا زیادہ محفوظ ہے تاکہ گلوبل ویری ایبل تک رسائی ہو
    const maxEnergyForLevel = window.isVIP ? 1000 : 500; 
    energy = maxEnergyForLevel; 
    
    console.log(window.isVIP ? "⭐ VIP Level Up: Energy set to 1000" : "Normal Level Up: Energy set to 500");

    // 2. بونس سکے (Coins) کا حساب
    let bonus = playerLevel * 50; 
    coins += bonus;

    // 3. پاپ اپ دکھانا
    const popup = document.getElementById('level-up-modal');
    const levelText = document.getElementById('new-level-number');
    const rewardText = document.getElementById('level-reward-text');

    if (popup) {
        if (levelText) levelText.innerText = playerLevel;
        
        // ڈائنامک ریوارڈ میسج
        if (rewardText) {
            rewardText.innerText = `+${bonus} Coins & Full Energy (${energy} ⚡)`;
        }
        
        // پاپ اپ کو ڈسپلے کریں
        popup.style.display = 'flex';
        popup.style.opacity = '1';
        popup.style.visibility = 'visible';
    } else {
        console.error("Error: level-up-modal not found in HTML!");
        alert(`🎉 LEVEL UP! Level ${playerLevel}\nReward: +${bonus} Coins & ${energy} Energy`); 
    }

    // 4. ڈیٹا سنک اور UI اپ ڈیٹ
    updateUI();
    saveGameData();
}

function showLevelUpPopup(level, reward) {
    const popup = document.getElementById('level-up-modal');
    const levelText = document.getElementById('new-level-number');
    const rewardText = document.getElementById('level-reward-text');

    if (popup && levelText && rewardText) {
        levelText.innerText = level;
        
        // یہاں بھی VIP کے مطابق انرجی کی مقدار دکھائیں
        const energyValue = window.isVIP ? 1000 : 500;
        rewardText.innerText = `+${reward} Coins & Full Energy (${energyValue} ⚡)`;
        
        popup.style.display = 'flex';
    } else {
        alert(`🎉 LEVEL UP! Level ${level}\n🎁 Reward: ${reward} Coins`);
    }
}


function closeLevelUpPopup() {
    const popup = document.getElementById('level-up-modal');
    if (popup) popup.style.display = 'none';
}



function handleSignUp(email, password, name) {
    auth.createUserWithEmailAndPassword(email, password)
        .then((userCredential) => {
            const uid = userCredential.user.uid;
            
            // 🚫 بین سٹیٹس چیک کریں (تاکہ اکاؤنٹ بنتے ہی سیکیورٹی سسٹم لاگو ہو جائے)
            checkBanStatus(uid);

            const starterPack = {
                username: name,
                coins: 500,
                fgm: 0,
                usdc: 0,
                energy: 500,
                playerLevel: 1,
                xp: 0,
                inventory: { 
                    'Hand': 999999999, 
                    'Axe': 25, 
                    'Pickaxe': 25, 
                    'Water Can': 25, 
                    'Shears': 25,
                    'Wheat Seed': 10,
                    'Corn Seed': 5,
                    'Lemon_Seed': 2 
                },
                farmSoilCount: 5,
                farmPlots: Array(5).fill(null).map(() => ({ plantType: null, stage: 0, lastWatered: 0, isReady: false })),
                fruitGardenPlots: Array(6).fill(null).map(() => ({ isEmpty: true, type: null, stage: 0, harvestCount: 0, lastGrowTime: 0 })),
                gameTrees: Array(3).fill(null).map(() => createNewTree()),
                mineRocks: Array(2).fill(null).map(() => createNewRock('Stone')),
                lastSaveTime: Date.now()
            };

            // کلاؤڈ پر مکمل پروفائل سیٹ کریں
            database.ref('users/' + uid).set(starterPack).then(() => {
                alert("Welcome Farmer " + name + "! Account created.");

                // 🛠️ ایڈمن بٹن چیک (اگر آپ خود نیا اکاؤنٹ بنائیں)
                const adminBtn = document.getElementById('admin-btn');
                if (uid === "HCDjA2AimFdCLyIwBRQ7a71u7ey1") {
                    if (adminBtn) adminBtn.style.display = "block";
                }

                applyLoadedData(starterPack);
                document.getElementById('auth-overlay').style.display = 'none';
            });
        })
        .catch((error) => alert("Sign Up Error: " + error.message));
}

function handleLogin(email, password) {
    // 1. لاگ ان بٹن دباتے ہی لوڈنگ اسکرین دوبارہ دکھائیں
    const loadingScreen = document.getElementById('loading-screen');
    const authOverlay = document.getElementById('auth-overlay');
    const loadingText = document.getElementById('loading-text');

    if (authOverlay) authOverlay.style.display = 'none'; // فارم چھپا دیں
    if (loadingScreen) {
        loadingScreen.style.display = 'flex'; // لوڈنگ دکھائیں
        loadingScreen.style.opacity = '1';
    }
    if (loadingText) loadingText.textContent = "Authenticating Farmer...";

    // 2. فائر بیس لاگ ان عمل شروع کریں
    auth.signInWithEmailAndPassword(email, password)
        .then((userCredential) => {
            const uid = userCredential.user.uid;
            console.log("✅ Login Success, UID:", uid);

            if (loadingText) loadingText.textContent = "Fetching your farm data...";

            // 3. بین سٹیٹس چیک کریں
            if (typeof checkBanStatus === 'function') {
                checkBanStatus(uid);
            }

            // 4. ڈیٹا لوڈ کرنے کے لیے اصل فنکشن کو کال کریں
            // یہ فنکشن (loadDataFromCloud) ڈیٹا لوڈ ہونے کے بعد خود بخود 'applyLoadedData' کال کرے گا
            // اور وہیں سے لوڈنگ اسکرین ختم ہوگی۔
            if (typeof loadDataFromCloud === 'function') {
                loadDataFromCloud(uid);
            } else {
                // اگر فنکشن نہ ملے تو متبادل لاجک
                database.ref('users/' + uid).once('value').then((snapshot) => {
                    const data = snapshot.val();
                    if (data) {
                        applyLoadedData(data); // یہ فنکشن لوڈنگ ختم کرے گا
                    }
                });
            }

            // ایڈمن بٹن کی لاجک (صرف آپ کی UID کے لیے)
            const adminBtn = document.getElementById('admin-btn');
            if (uid === "HCDjA2AimFdCLyIwBRQ7a71u7ey1") {
                if (adminBtn) adminBtn.style.display = "block";
            }

        })
        .catch((error) => {
            // ❌ اگر لاگ ان فیل ہو جائے تو لوڈنگ ہٹا کر واپس فارم دکھائیں
            alert("Login Failed: " + error.message);
            if (loadingScreen) loadingScreen.style.display = 'none';
            if (authOverlay) authOverlay.style.display = 'flex';
        });
}


function checkBanStatus(uid) {
    database.ref(`users/${uid}/isBanned`).on('value', (snapshot) => {
        if (snapshot.val() === true) {
            // کھلاڑی کو گیم سے باہر نکال دیں اور کالی سکرین دکھائیں
            document.body.innerHTML = `
                <div style="background: #000; color: white; height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; font-family: sans-serif; padding: 20px;">
                    <h1 style="font-size: 80px; margin-bottom: 20px;">🚫</h1>
                    <h1 style="color: #ff4d4d;">Your Account is Banned</h1>
                    <p style="font-size: 18px; max-width: 500px;">You have been restricted from accessing FGM Farming Game due to a violation of our terms.</p>
                    <p style="margin-top: 20px; color: #aaa;">Contact the official Admin if you think this is a mistake.</p>
                </div>
            `;
            // فائر بیس سے لاگ آؤٹ کر دیں
            auth.signOut();
        }
    });
}
function syncWithCloud() {
    const user = auth.currentUser;
    // صرف تب سنک کریں جب کھلاڑی لاگ ان ہو اور انٹرنیٹ موجود ہو
    if (user && isGameDataLoaded && navigator.onLine) {
        const currentData = {
            coins: coins,
            fgm: fgm,
            usdc: usdc,
            energy: energy,
            inventory: inventory,
            playerLevel: playerLevel,
            xp: xp, // نیا: ایکس پی بھی سیو کریں
            farmSoilCount: farmSoilCount,
            farmPlots: farmPlots,
            gameTrees: gameTrees,
            fruitGardenPlots: fruitGardenPlots,
            mineRocks: mineRocks,
            lastSaveTime: Date.now()
        };
        
        database.ref('users/' + user.uid).update(currentData)
            .then(() => console.log("☁️ Auto-synced at: " + new Date().toLocaleTimeString()))
            .catch(err => console.error("Sync failed:", err));
    }
}
// ہر 60 سیکنڈ بعد آٹو سیو
setInterval(syncWithCloud, 60000);

function handleAuth(type) {
    if (type === 'signup') {
        const name = document.getElementById('signup-name').value.trim();
        const email = document.getElementById('signup-email').value.trim();
        const password = document.getElementById('signup-password').value;
        
        if(!name || !email) {
            alert("Please fill all fields!");
            return;
        }
        if(password.length < 6) {
            alert("Password must be at least 6 characters!");
            return;
        }
        handleSignUp(email, password, name);
    } else {
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        handleLogin(email, password);
    }
}
// لاگ ان اور سائن اپ فارمز کے درمیان سوئچ کرنے کا فنکشن
function switchAuthTab(tab) {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const loginTab = document.getElementById('tab-login');
    const signupTab = document.getElementById('tab-signup');

    if (tab === 'login') {
        loginForm.style.display = 'block';
        signupForm.style.display = 'none';
        loginTab.classList.add('active');
        signupTab.classList.remove('active');
    } else {
        loginForm.style.display = 'none';
        signupForm.style.display = 'block';
        loginTab.classList.remove('active');
        signupTab.classList.add('active');
    }
}

// پروفائل پاپ اپ کھولنے کا فنکشن
function openProfileModal() {
    // مینیو بند کریں (اگر کھلا ہے)
    if (typeof closeMenuModal === 'function') closeMenuModal();
    
    // پاپ اپ دکھائیں
    document.getElementById('profile-modal').style.display = 'flex';
}

// پروفائل پاپ اپ بند کرنے کا فنکشن
function closeProfileModal() {
    document.getElementById('profile-modal').style.display = 'none';
}

// applyLoadedData میں یہ حصہ پہلے سے موجود ہے، بس یقینی بنائیں کہ یہ ID استعمال ہو رہی ہیں
// یہ خود بخود ڈیٹا بھر دے گا جیسے ہی آپ لاگ ان کریں گے


// اگر ڈیٹا موجود نہیں ہے، تو transactionHistory[] خالی رہے گا، جو ٹھیک ہے۔


function handleCropGrowth(plotsArray, type) {

if (type !== 'farm') return;  

plotsArray.forEach(plot => {  
      
    if (plot.isGrowing && plot.isWatered && plot.readyTime > 0) {  
          
        if (Date.now() >= plot.readyTime) {  
            // تیار ہے، stage کو 4 پر سیٹ کر دیتے ہیں (Harvest Ready کے لیے)  
            plot.stage = 4;  
        } else {  
            const seedTime = SEEDS[plot.seed].time;  
            const timeElapsed = Date.now() - (plot.readyTime - seedTime);  
              
            if (seedTime > 0) {  
                const progressRatio = timeElapsed / seedTime;   
                  
                if (progressRatio >= 0.9) {  
                    plot.stage = 3;   
                } else if (progressRatio >= 0.5) {  
                    plot.stage = 2;   
                } else {  
                    plot.stage = 1;   
                }  
            }  
        }  
    }  
});

}

// 🛑 Plot Grid کو ڈرا کرنے والا فنکشن (صرف Farm کے لیے تبدیل کیا گیا)
function drawPlots(type = 'farm', plotsArray = null, soilCount = null) {
    if (type !== 'farm') return;

    // 🛑 اگر ڈیٹا نہیں بھیجا گیا تو گلوبل ویری ایبلز استعمال کریں
    const finalPlotsArray = plotsArray || farmPlots;
    const finalSoilCount = soilCount || farmSoilCount;

    const containerId = 'farm-plots-container';  
    const container = document.getElementById(containerId);  
    if (!container) return;  

    // PLOTS_PER_ROW اور PLOT_SIZE کا ڈیفالٹ چیک
    const perRow = (typeof PLOTS_PER_ROW !== 'undefined') ? PLOTS_PER_ROW : 3;
    const size = (typeof PLOT_SIZE !== 'undefined') ? PLOT_SIZE : 80;

    const rows = Math.ceil(finalSoilCount / perRow);  
      
    container.style.setProperty('--plot-size', `${size}px`);  
    container.style.gridTemplateRows = `repeat(${rows}, ${size}px)`;   
    container.style.gridTemplateColumns = `repeat(${perRow}, ${size}px)`;   
      
    container.innerHTML = '';  
      
    for (let index = 0; index < finalSoilCount; index++) {  
        const plot = finalPlotsArray[index];
        if (!plot) continue; // حفاظتی چیک

        const plotEl = document.createElement('div');  
        plotEl.classList.add('plot');  
        plotEl.id = `farmPlot_${index}`;

        plotEl.onclick = () => handlePlotInteraction(index, 'farm');   
          
        let icon = '';  
        let statusText = '';   
        let cropEmoji = '';

        if (plot.isGrowing) {  
            const seedData = SEEDS[plot.seed];  
            
            if (seedData && seedData.product) {
                const cropDefinition = CROPS[seedData.product];
                if (cropDefinition) cropEmoji = cropDefinition.emoji;
            }
              
            if (!plot.isWatered) {  
                plotEl.classList.add('needs-water');  
                icon = '💧';   
                statusText = "Needs Water!";   
            }   
            else if (plot.stage === 4) { 
                plotEl.classList.add('ready-to-harvest');  
                icon = `${cropEmoji || '✨'}`;   
                statusText = "Harvest!";   
            }   
            else { 
                const timeLeft = plot.readyTime - Date.now();  
                if (timeLeft > 0) {
                    const minutes = Math.floor(timeLeft / (1000 * 60));  
                    const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);  
                    icon = `${seedData ? seedData.emoji : '🌱'}`;
                    statusText = `${minutes}m ${seconds}s`;  
                } else {
                    plot.stage = 4; // وقت ختم ہونے پر خود بخود ہارویسٹ اسٹیج پر لائیں
                    icon = `${cropEmoji || '✨'}`;
                    statusText = "Ready!";
                }
            }
        } else {  
            icon = ''; 
            statusText = "";  
        }  

        plotEl.innerHTML = `  
            <span class="plot-icon">${icon}</span>  
            <span class="plot-status-text">${statusText}</span>  
        `;  
        container.appendChild(plotEl);  
    }
}

function updateFarmUpgradeUI() {
    const totalSoil = farmSoilCount;
    const isMax = totalSoil >= MAX_FARM_SOIL;

    document.getElementById('farm-soil-count').textContent = totalSoil;  
    const upgradeBtn = document.getElementById('farm-upgrade-btn');  
    const maxMsg = document.getElementById('farm-max-msg');  
    
    // لیول کی شرط والا ایلیمنٹ (اگر آپ کے HTML میں نہیں ہے تو یہ خود بنا دے گا)
    let levelMsg = document.getElementById('farm-level-req-msg');
    if (!levelMsg) {
        levelMsg = document.createElement('p');
        levelMsg.id = 'farm-level-req-msg';
        levelMsg.style.color = '#e74c3c';
        levelMsg.style.fontWeight = 'bold';
        upgradeBtn.parentNode.insertBefore(levelMsg, upgradeBtn);
    }

    if (isMax) {  
        upgradeBtn.style.display = 'none';  
        maxMsg.style.display = 'block';  
        levelMsg.style.display = 'none';
    } else {  
        const requiredLevel = getNextFarmLevelReq();
        
        if (playerLevel < requiredLevel) {
            // 🔒 اگر لیول کم ہے تو بٹن چھپا دیں اور میسج دکھائیں
            upgradeBtn.style.display = 'none';
            levelMsg.style.display = 'block';
            levelMsg.textContent = `🔒 Reaching Level ${requiredLevel} to unlock next upgrade!`;
            maxMsg.style.display = 'none';
        } else {
            // ✅ اگر لیول پورا ہے تو بٹن دکھائیں
            upgradeBtn.style.display = 'block';
            levelMsg.style.display = 'none';
            maxMsg.style.display = 'none';
            document.getElementById('farm-cost').textContent = `${FARM_UPGRADE_COST} FGM (Adds ${SOIL_PER_UPGRADE} Soil)`;  
        }
    }
}



function plantFruitTree(plotIndex, seedKey) {
    // ڈیٹا کی تلاش (FRUITS میں Lemon_Seed کے نام سے ڈیٹا موجود ہے)
    const fruitData = FRUITS[seedKey];

    if (!fruitData) {
        console.error("Fruit data missing for seed:", seedKey);
        return;
    }

    // چیک کریں کہ انوینٹری میں بیج ہے یا نہیں
    if ((inventory[seedKey] || 0) <= 0) {
        alert(`You don't have any ${fruitData.name} seeds!`);
        return;
    }

    // بیج استعمال کریں
    inventory[seedKey]--;
    if (inventory[seedKey] === 0) {
        delete inventory[seedKey];
        selectedItem = 'Hand'; // اگر بیج ختم ہو جائیں تو ہاتھ خالی کر دیں
        selectedItemType = 'Tool';
    }

    // پلاٹ ڈیٹا اپ ڈیٹ کریں
    fruitGardenPlots[plotIndex] = {
        isEmpty: false,
        type: seedKey,       // اب 'Lemon_Seed' ہی ٹائپ ہے
        stage: 1,            // چھوٹا پودا
        harvestCount: 0,
        lastGrowTime: Date.now()
    };

    saveGameData();
    renderFruitGarden();
    updateUI();
}
function renderFruitGarden() {
    const container = document.getElementById('fruit-garden-plots-container');
    if (!container) return;
    
    container.innerHTML = '';
    const now = Date.now();

    fruitGardenPlots.forEach((plot, index) => {
        const plotEl = document.createElement('div');
        plotEl.className = 'fruit-plot'; 

        if (plot.isEmpty) {
            plotEl.innerHTML = `<div class="empty-plot-content"><span style="font-size: 40px;">➕</span><p>Plant Tree</p></div>`;
            plotEl.onclick = () => {
                if (selectedItemType === 'Seed' && selectedItem.endsWith('_Seed')) plantFruitTree(index, selectedItem);
            };
        } else {
            const fruitData = FRUITS[plot.type];
            if (fruitData) {
                // ✨ آٹو اسٹیج اپ ڈیٹ لاجک (بیک گراؤنڈ گروتھ کے لیے)
                let stageTimeMS = fruitData.time; 
                while (plot.stage < 3) {
                    let timePassed = now - plot.lastGrowTime;
                    if (timePassed >= stageTimeMS) {
                        plot.stage++;
                        plot.lastGrowTime += stageTimeMS; 
                        saveGameData(); 
                    } else { break; }
                }

                // ⏳ ٹائمر اور پروگریس کا حساب
                let timePassedMS = now - plot.lastGrowTime;
                let remainingMS = Math.max(0, stageTimeMS - timePassedMS);
                let progressWidth = Math.min(100, (timePassedMS / stageTimeMS) * 100);
                
                let statusText = "";
                if (plot.stage === 1) {
                    statusText = `🌱 Growing: ${formatTime(remainingMS)}`; // ٹائمر یہاں شامل کیا گیا ہے
                } else if (plot.stage === 2) {
                    statusText = `🌳 Ripening: ${formatTime(remainingMS)}`; // ٹائمر یہاں شامل کیا گیا ہے
                } else {
                    statusText = "🍎 Ready to Harvest!";
                }

                let currentImg = (plot.stage === 1) ? fruitData.stages.plant : (plot.stage === 2) ? fruitData.stages.tree : fruitData.stages.fruit;

                plotEl.innerHTML = `
                    <div class="tree-icon-display">
                        <img src="${currentImg}" class="tree-main-img">
                    </div>
                    <h4 style="margin: 5px 0;">${fruitData.name}</h4>
                    <div class="fruit-progress-container">
                        <div class="fruit-progress-fill" style="width: ${plot.stage === 3 ? 100 : progressWidth}%"></div>
                    </div>
                    <p style="font-size: 0.8rem; margin: 2px 0;">Life: <b>${plot.harvestCount}/${fruitData.harvestLimit || 4}</b></p>
                    <p class="tree-status-text" style="color: ${plot.stage === 3 ? '#2e7d32' : '#666'}; font-weight: bold;">
                        ${statusText}
                    </p>
                    ${plot.stage === 3 ? `<button class="btn-harvest-fruit" onclick="harvestFruitTree(${index})">🍎 Harvest</button>` : ''}
                `;
            }
        }
        container.appendChild(plotEl);
    });
    renderFruitGardenUpgradeUI();
}


function harvestFruitTree(index) {
    const plot = fruitGardenPlots[index];
    
    if (!plot || plot.stage !== 3) {
        playSFX(sfx.alert); 
        return;
    }

    const fruitData = FRUITS[plot.type];
    if (!fruitData) return;

    const energyNeeded = fruitData.harvestEnergy || 5; 

    if (energy < energyNeeded) {
        playSFX(sfx.alert);
        alert(`Need ${energyNeeded} energy to harvest this fruit!`);
        return;
    }

    playSFX(sfx.collect); 
    energy -= energyNeeded;

    const harvestAmount = 1; 
    const fruitItemId = fruitData.product; 

    if (typeof updateInventory === 'function') {
        updateInventory(fruitItemId, harvestAmount);
    } else {
        inventory[fruitItemId] = (inventory[fruitItemId] || 0) + harvestAmount;
    }

    // --- 🆙 XP Logic Start ---
    // پھل کے ڈیٹا سے XP لیں، اگر وہاں نہیں ہے تو ڈیفالٹ 30 XP دیں
    let xpGain = fruitData.xpReward || 30; 
    
    // کٹائی کی تعداد (Harvest Count) میں اضافہ
    plot.harvestCount += 1;

    const maxHarvest = fruitData.harvestLimit || 4;

    if (plot.harvestCount >= maxHarvest) {
        // اگر درخت ختم ہو رہا ہے تو 20 بونس XP دیں
        xpGain += 20; 
        
        plot.isEmpty = true;
        plot.type = null;
        plot.stage = 0;
        plot.harvestCount = 0;
        
        playSFX(sfx.alert); 
        alert(`🌳 Tree removed! You gained ${xpGain} XP (including bonus).`);
    } else {
        plot.stage = 2; 
        plot.lastGrowTime = Date.now(); 
        console.log(`🍎 Harvested! Gained ${xpGain} XP.`);
    }

    // مرکزی فنکشن کو کال کریں جو لیول چیک کرے گا
    gainXP(xpGain); 
    // --- 🆙 XP Logic End ---

    saveGameData();
    updateUI();
    renderFruitGarden();
}





function renderFruitGardenUpgradeUI() {
    const upgradeContainer = document.getElementById('fruit-garden-upgrade-info');
    if (!upgradeContainer) return;

    const MAX_FRUIT_PLOTS = 20;
    const currentPlots = fruitGardenPlots.length;
    const cost = 15;
    const canAfford = fgm >= cost;

    if (currentPlots >= MAX_FRUIT_PLOTS) {
        upgradeContainer.innerHTML = `<div class="upgrade-card" style="border: 2px solid #2e7d32; background: #e8f5e9; padding: 15px; border-radius: 12px; text-align: center; margin-top: 20px;">
            <h4 style="color: #2e7d32; margin: 0;">🍎 Max Garden Size (20/20) Reached!</h4>
        </div>`;
        return;
    }

    upgradeContainer.innerHTML = `
        <div class="upgrade-card" style="border: 2px dashed #4CAF50; background: #f9fff9; padding: 20px; border-radius: 15px; text-align: center; margin-top: 20px; box-shadow: 0 4px 8px rgba(0,0,0,0.05);">
            <h3 style="margin-top: 0; color: #2c3e50;">Expand Your Garden</h3>
            <p style="margin-bottom: 5px;">Current Slots: <b>${currentPlots} / ${MAX_FRUIT_PLOTS}</b></p>
            <p style="color: #e67e22; font-weight: bold; font-size: 1.1em;">Cost: 🔥 ${cost} FGM</p>
            <button class="btn-upgrade" 
                    ${canAfford ? '' : 'disabled'} 
                    onclick="upgradeFruitGarden()"
                    style="padding: 12px 25px; background: ${canAfford ? '#4CAF50' : '#bdc3c7'}; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: bold; font-size: 1em; width: 100%; transition: 0.3s;">
                ${canAfford ? '➕ UNLOCK NEW SLOT' : '❌ NEED MORE FGM'}
            </button>
        </div>
    `;
}


function upgradeFruitGarden() {
    const MAX_FRUIT_PLOTS = 20;
    const cost = 15; // FGM قیمت

    if (fruitGardenPlots.length >= MAX_FRUIT_PLOTS) {
        alert("🎉 Maximum Garden slots reached!");
        return;
    }

    // تصدیق پوچھیں
    if (!confirm(`Do you want to buy 1 new Fruit Plot for ${cost} FGM?`)) return;

    if (fgm >= cost) {
        fgm -= cost;
        
        // ✅ نیا سلاٹ شامل کرنے کا صحیح طریقہ
        fruitGardenPlots.push(createNewFruitPlot());
        
        saveGameData();
        updateUI();
        renderFruitGarden(); // یہ خود بخود بٹن کو بھی ریفریش کرے گا
        alert("✅ New garden slot added!");
    } else {
        alert("❌ You don't have enough FGM!");
    }
}


// ===============================================
// 🛠️ کرافٹنگ اسکرین کو رینڈر کرنے کا فنکشن
// ===============================================
function renderCraftingRecipes() {
    const container = document.getElementById('crafting-recipes-container');
    if (!container) return;

    let html = '';
    const now = Date.now();

    // 1. VIP لاجک: چیک کریں کہ کتنے سلاٹس مصروف ہیں
    const busySlotsCount = window.craftingSlots.filter(slot => slot.isBusy).length;
    const maxAllowedSlots = window.isVIP ? 2 : 1;
    const isWorkshopFull = busySlotsCount >= maxAllowedSlots;

    for (const recipeId in CRAFTING_RECIPES) {
        const recipe = CRAFTING_RECIPES[recipeId];
        
        // چیک کریں کہ کیا یہ مخصوص ریسپی کسی بھی سلاٹ میں بن رہی ہے؟
        // ہم وہ سلاٹ ڈھونڈیں گے جہاں یہ recipeId موجود ہو
        const activeSlot = window.craftingSlots.find(slot => slot.activeRecipeId === recipeId && slot.isBusy);
        
        // 🔒 Level Lock Check
        const isLocked = playerLevel < (recipe.minLevel || 1);
        
        // Materials Check
        let materialText = "";
        let canCraft = true;
        for (const mat in recipe.materials) {
            const required = recipe.materials[mat];
            const owned = inventory[mat] || 0;
            const color = owned >= required ? "#28a745" : "#dc3545";
            materialText += `<span style="color: ${color}; font-size: 0.75rem; display: block;">● ${mat}: ${owned}/${required}</span>`;
            if (owned < required) canCraft = false;
        }

        const energyOk = energy >= recipe.energyCost;
        
        let btnText = isLocked ? `🔒 Level ${recipe.minLevel}` : `🛠️ Craft (${formatTime(recipe.timeSeconds * 1000)})`;
        let btnAction = isLocked ? `alert('🔒 Unlocks at Level ${recipe.minLevel}')` : `handleCraftItem('${recipeId}')`;
        let showBar = "none";
        let barWidth = "0%";
        let isDisabled = (isLocked || !canCraft || !energyOk) ? 'disabled' : '';

        // ⭐ اگر یہ آئٹم ابھی بن رہا ہے (In Progress or Ready to Collect)
        if (!isLocked && activeSlot) {
            if (now >= activeSlot.endTime) {
                btnText = "🎁 Collect Item";
                btnAction = `collectCraftedItem('${recipeId}')`;
                showBar = "block";
                barWidth = "100%";
                isDisabled = ""; // کلیکٹ کرنے کے لیے بٹن ان ایبل کر دیں
            } else {
                const timeLeftMs = activeSlot.endTime - now;
                btnText = `⏳ ${formatTime(timeLeftMs)}`;
                btnAction = `alert('This item is currently being crafted!')`;
                showBar = "block";
                const totalMs = recipe.timeSeconds * 1000;
                barWidth = `${Math.min(100, ((totalMs - timeLeftMs) / totalMs) * 100)}%`;
                isDisabled = "disabled";
            }
        } 
        // ⭐ اگر یہ آئٹم نہیں بن رہا لیکن ورکشاپ فل ہے
        else if (!isLocked && isWorkshopFull) {
            if (!window.isVIP && busySlotsCount === 1) {
                btnText = "⏳ Busy (Get VIP)";
                btnAction = `alert('Workshop is busy! Upgrade to VIP to use 2 slots simultaneously.')`;
            } else {
                btnText = "⏳ Workshop Full";
                btnAction = `alert('All crafting slots are currently occupied!')`;
            }
            isDisabled = "disabled";
        }

        // کارڈ کا HTML ڈیزائن
        html += `
            <div class="crafting-card" style="${isLocked ? 'filter: grayscale(1); opacity: 0.7; position: relative;' : ''}">
                ${isLocked ? `<div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 2; font-size: 30px;">🔒</div>` : ''}
                <div class="rock-display">
                    ${recipe.image ? `<img src="${recipe.image}" class="rock-img-icon">` : `<span>${recipe.icon || '📦'}</span>`}
                </div>
                <h4>${recipe.name} ${activeSlot ? '<span style="font-size:10px; color:#f1c40f;">(Active)</span>' : ''}</h4>
                
                <div class="recipe-materials" style="background: #f9f9f9; padding: 5px; border-radius: 5px; margin-bottom: 5px;">
                    ${isLocked ? '<p style="font-size: 0.7rem; color: #888;">Ingredients Hidden</p>' : materialText}
                </div>

                <div class="progress-bar-container" style="display: ${showBar}; height: 10px; background: #eee; border-radius: 5px; margin: 5px 0; overflow: hidden;">
                    <div class="progress-fill" style="width: ${barWidth}; height: 100%; background: #28a745; transition: width 0.1s linear;"></div>
                </div>

                <p style="font-size: 0.7rem; color: #666;">⚡ Energy: ${recipe.energyCost}</p>
                <button class="btn btn-success" ${isDisabled} onclick="${btnAction}" style="width: 100%; margin-top: 5px; background: ${isLocked ? '#6c757d' : (activeSlot ? '#28a745' : '')}">
                    ${btnText}
                </button>
            </div>`;
    }
    container.innerHTML = html;
}



// 🛠️ کرافٹ کرنے کا اصل عمل
// 🛠️ کرافٹ کرنے کا اصل عمل
function handleCraftItem(recipeId) {
    const recipe = CRAFTING_RECIPES[recipeId];
    if (!recipe) return;

    // 1. چیک کریں کہ کون سا سلاٹ خالی ہے
    let slotIndex = window.craftingSlots.findIndex(slot => !slot.isBusy);

    // 2. اگر کوئی سلاٹ خالی نہیں
    if (slotIndex === -1) {
        alert("Workshop is full!");
        return;
    }

    // 3. اگر سلاٹ 2 خالی ہے لیکن کھلاڑی VIP نہیں ہے
    if (slotIndex === 1 && !window.isVIP) {
        alert("🔒 Slot 2 is for VIP members only!");
        return;
    }

    // 4. انرجی اور میٹریریل چیک (وہی پرانی لاجک)
    if (energy < recipe.energyCost) {
        alert("Not enough energy!");
        return;
    }

    // میٹریریلز کاٹیں
    for (const mat in recipe.materials) {
        inventory[mat] -= recipe.materials[mat];
        if (inventory[mat] <= 0) delete inventory[mat];
    }

    // 5. سلاٹ کو ایکٹیو کریں
    energy -= recipe.energyCost;
    window.craftingSlots[slotIndex].activeRecipeId = recipeId;
    window.craftingSlots[slotIndex].endTime = Date.now() + (recipe.timeSeconds * 1000);
    window.craftingSlots[slotIndex].isBusy = true;

    saveGameData();
    updateUI();
    renderCraftingRecipes();
}


// 🎁 آئٹم کلیکٹ کرنے کا فنکشن (اضافی ساؤنڈ کے ساتھ)
function collectCraftedItem(recipeId) {
    let slotIndex = window.craftingSlots.findIndex(slot => slot.activeRecipeId === recipeId && slot.isBusy);
    if (slotIndex === -1) return;

    const recipe = CRAFTING_RECIPES[recipeId];
    
    // انوینٹری میں چیز شامل کریں
    inventory[recipeId] = (inventory[recipeId] || 0) + 1;

    // سلاٹ خالی کر دیں
    window.craftingSlots[slotIndex].activeRecipeId = null;
    window.craftingSlots[slotIndex].isBusy = false;
    window.craftingSlots[slotIndex].endTime = 0;

    saveGameData();
    updateUI();
    renderCraftingRecipes();
    alert(`Received: ${recipe.name}`);
}



function startBackgroundCraftingTimer() {
    if (!isCraftingNow || !activeRecipeId) return;

    const checkInterval = setInterval(() => {
        const now = Date.now();
        if (now >= craftingEndTime) {
            clearInterval(checkInterval);
            // کرافٹنگ مکمل ہو گئی، اب UI خود بخود 'Collect' بٹن دکھائے گا
            if (currentScreen === 'crafting') renderCraftingRecipes();
        } else {
            // اگر آپ کرافٹنگ اسکرین پر ہیں تو بٹن اپ ڈیٹ کریں
            if (currentScreen === 'crafting') renderCraftingRecipes();
        }
    }, 1000);
}
function resumeCraftingTimer() {
    if (window.craftInterval) clearInterval(window.craftInterval);
    if (!isCraftingNow || !activeRecipeId) return;

    // ایک بار فوراً رینڈر کریں تاکہ ریفریش پر خالی جگہ نظر نہ آئے
    if (currentScreen === 'crafting') renderCraftingRecipes();

    window.craftInterval = setInterval(() => {
        const now = Date.now();
        const timeLeft = craftingEndTime - now;

        if (timeLeft <= 0) {
            clearInterval(window.craftInterval);
            // کرافٹنگ مکمل ہو گئی، اسٹیٹ برقرار رکھیں تاکہ 'Collect' بٹن نظر آئے
            if (currentScreen === 'crafting') renderCraftingRecipes();
        } else {
            if (currentScreen === 'crafting') renderCraftingRecipes();
        }
    }, 1000);
}

// ==========================================
// 🕒 GLOBAL UI UPDATE TIMER (1 SECOND)
// ==========================================
setInterval(() => {
    // یقینی بنائیں کہ یہاں وہی نام ہو جو آپ اسکرین لوڈ کرتے وقت استعمال کرتے ہیں
    if (currentScreen === 'tasks' || currentScreen === 'task-board') {
        updateTasksUI(); 
    }
    
    if (currentScreen === 'fruit-garden') {
        renderFruitGarden();
    }
    
    if (currentScreen === 'crafting') {
        renderCraftingRecipes();
    }
}, 1000);


// ===============================================
// ⛏️ A. renderRocks() فنکشن: Mining UI کو رینڈر کرتا ہے (تصاویر کے ساتھ)
// ===============================================

// 💡 مددگار متغیر: آئیکن کا راستہ (آپ کے gameItems سے لیا گیا)
// میں فرض کرتا ہوں کہ آپ کے پاس Stone اور ٹوٹے ہوئے پتھر کی تصاویر ہیں۔
const STONE_ICON_IMG = gameItems['Stone']?.icon_img || 'images/stone_icon.png';
const MINED_ROCK_ICON_IMG = 'images/mined_rock_icon.png'; // اگر آپ کے پاس ٹوٹا ہوا پتھر ہے

function renderRocks() {
    const container = document.getElementById('mining-list-container');
    if (!container) return;
    
    let html = '';
    const currentTime = Date.now();
    const STONE_ICON_IMG = gameItems['Stone']?.icon_img || 'images/stone_icon.png';
    const rockXP = gameItems['Stone']?.xpReward || 12; // Stone کا XP ریوارڈ

    if (!mineRocks || mineRocks.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #888;">No rocks available.</p>';
        renderMiningUpgradeUI(); 
        return;
    }

    mineRocks.forEach((rock, index) => {
        let cardClass = '';
        let statusText = '';
        let iconHtml = `<img src="${STONE_ICON_IMG}" class="rock-img-icon">`; 
        
        let buttonText = '❌ Select Pickaxe';
        let buttonDisabled = 'disabled';
        
        if (rock.isMined && currentTime < rock.respawnTime) {
            const timeRemainingMS = rock.respawnTime - currentTime;
            cardClass = 'regrowing';
            statusText = `Respawning: ${formatTime(timeRemainingMS)}`; 
            iconHtml = `<img src="${STONE_ICON_IMG}" class="rock-img-icon rock-faded">`; 
            buttonText = '⏳ Respawning...';
        }
        else if (rock.isMined && currentTime >= rock.respawnTime) {
            rock.isMined = false;
            rock.hitsLeft = ROCK_HITS_REQUIRED;
        }
        
        if (!rock.isMined) {
            // سٹیٹس میں XP کی معلومات دکھائیں
            statusText = `Hits: ${rock.hitsLeft} / ${ROCK_HITS_REQUIRED} | ✨ ${rockXP} XP`;
            const isPickaxe = (selectedItem === 'Pickaxe');
            const hasEnergy = energy >= (ENERGY_COSTS.mine || 2);
            const hasTool = (inventory['Pickaxe'] || 0) > 0;

            if (isPickaxe && hasTool) {
                buttonText = `Mine (${ENERGY_COSTS.mine || 2} Energy)`;
                buttonDisabled = hasEnergy ? '' : 'disabled';
            } else if (isPickaxe && !hasTool) {
                buttonText = `❌ Pickaxe Broken`;
            } else {
                buttonText = `❌ Select Pickaxe`;
            }
        }

        html += `
            <div class="rock-card ${cardClass}">
                <div class="rock-display">${iconHtml}</div>
                <div class="rock-info">
                    <h4>Rock #${index + 1}</h4>
                    <p class="status">${statusText}</p>
                </div>
                <button class="btn btn-mine" ${buttonDisabled} onclick="handleRockClick(${index})">
                    ${buttonText}
                </button>
            </div>`;
    });

    container.innerHTML = html;
    renderMiningUpgradeUI();
}


function handleRockClick(rockIndex) {
    const rock = mineRocks[rockIndex];
    const currentTime = Date.now();
    const MINE_ENERGY_COST = ENERGY_COSTS.mine || 2; 

    if (rock.isMined && currentTime < rock.respawnTime) return;
    
    if (selectedItem !== 'Pickaxe') {
        playSFX(sfx.alert);
        alert("Select Pickaxe first!");
        return;
    }
    if ((inventory['Pickaxe'] || 0) <= 0) {
        playSFX(sfx.alert);
        alert("Pickaxe is broken!");
        return;
    }
    if (energy < MINE_ENERGY_COST) {
        playSFX(sfx.alert);
        alert("Not enough energy!");
        return;
    }

    playSFX(sfx.mine); 

    energy -= MINE_ENERGY_COST; 
    rock.hitsLeft--;
    inventory['Pickaxe']--; 

    if (rock.hitsLeft <= 0) {
        // پتھر ٹوٹنے پر XP دیں
        const rockXP = gameItems['Stone']?.xpReward || 12;
        
        inventory['Stone'] = (inventory['Stone'] || 0) + 1; 
        rock.isMined = true;
        rock.respawnTime = currentTime + (typeof ROCK_RESPAWN_TIME !== 'undefined' ? ROCK_RESPAWN_TIME : 300000);
        
        // XP سسٹم کو کال کریں
        if (typeof gainXP === 'function') {
            gainXP(rockXP);
        }

        alert(`Success! You got 1 Stone and ✨ ${rockXP} XP.`);
    }

    saveGameData();
    updateUI();
    renderRocks(); 
}


function renderMiningUpgradeUI() {
    const upgradeContainer = document.getElementById('mining-upgrade-info');
    if (!upgradeContainer) return;

    if (rockCount >= MAX_ROCKS) {
        upgradeContainer.innerHTML = '<h4>💎 Max Slots Reached!</h4>';
        return;
    }
    
    // لیول لاک لاجک: ہر اگلے سلاٹ کے لیے لیول کی ضرورت (مثلاً: 5، 10، 15)
    const requiredLevel = (rockCount - 4) * 5; 
    const isLevelOk = playerLevel >= requiredLevel;
    const requiredFGM = MINING_UPGRADE_COST_FGM;
    const canUpgrade = fgm >= requiredFGM && isLevelOk;
    
    upgradeContainer.innerHTML = `
        <div class="upgrade-card">
            <h3>Upgrade Mining Area</h3>
            <p>Rocks: ${rockCount} / ${MAX_ROCKS}</p>
            <p>Cost: 🔥 ${requiredFGM.toFixed(2)} FGM</p>
            ${!isLevelOk ? `<p style="color:red;">🔒 Requires Level ${requiredLevel}</p>` : ''}
            <button class="btn btn-upgrade" ${canUpgrade ? '' : 'disabled'} onclick="upgradeMiningArea()">
                ${canUpgrade ? 'PURCHASE SLOT' : isLevelOk ? '❌ Not Enough FGM' : '🔒 Level Too Low'}
            </button>
        </div>`;
}


function upgradeMiningArea() {
    if (rockCount >= MAX_ROCKS) return;

    const requiredLevel = (rockCount - 4) * 5;
    if (playerLevel < requiredLevel) {
        alert(`🔒 You need to reach Level ${requiredLevel} to expand the mining area!`);
        return;
    }

    const requiredFGM = MINING_UPGRADE_COST_FGM;

    if (!confirm(`Upgrade Mining Area for ${requiredFGM} FGM?`)) return;

    if (fgm < requiredFGM) {
        alert("Not enough FGM!");
        return;
    }

    fgm -= requiredFGM;
    rockCount += MINING_UPGRADE_PER_PURCHASE; 
    mineRocks.push(createNewRock('Stone')); 
    
    saveGameData();
    updateUI();
    renderRocks(); 
}


// =========================================================
// ⚡ Energy Consumption Function (Updated to accept Number cost)
// =========================================================
function consumeEnergy(cost) {
    // 💡 یہ فنکشن 'cost' کو قبول کرتا ہے جو SEEDS یا ٹولز کے استعمال پر انرجی گھٹاتا ہے
    
    // اگر cost فراہم نہ ہو تو ڈیفالٹ لاگت 1 رکھی گئی ہے
    const energyCost = typeof cost === 'number' && cost > 0 ? cost : 1; 

    if (energy >= energyCost) {
        energy -= energyCost;
        
        updateUI();
        saveGameData(); 
        
        return true; // ✅ انرجی کامیابی سے استعمال ہوئی
        
    } else {
        // ⭐ VIP چیک کریں تاکہ صحیح وقت کا مشورہ دیا جا سکے
        // (یہاں فرض کیا گیا ہے کہ آپ کے پاس isVIP کا ویری ایبل موجود ہے)
        const regenTime = (typeof isVIP !== 'undefined' && isVIP) ? "1-minute" : "2-minute";

        // 🛑 الرٹ پیغام جو پلیئر کی نوعیت (VIP یا Normal) کے مطابق وقت دکھاتا ہے
        const alertMessage = 
            `❌ Not enough Energy! This action costs ${energyCost} ⚡.\n\n` +
            `Wait for ${regenTime} regeneration or watch an ad to instantly refill energy.`;
            
        playSound('alert.mp3', 0.3);
        alert(alertMessage);
        return false; // ❌ انرجی کم ہے
    }
}

function deliverDailyTask(taskId) {
    const numericId = parseInt(taskId);
    const taskIndex = dailyTasks.findIndex(t => t.id === numericId);
    
    if (taskIndex === -1) return; 

    const task = dailyTasks[taskIndex];

    // ⭐ VIP فائدہ نمبر 4: اگر VIP نہیں ہے تو چیک کریں کہ کیا ٹاسک پہلے ہو چکا ہے
    // اگر کھلاڑی VIP ہے، تو یہ چیک (Return) کام نہیں کرے گا اور وہ دوبارہ ٹاسک کر سکے گا
    if (!window.isVIP && (task.isComplete === true || task.isComplete === "true")) {
        alert("This task is already finished for today! Upgrade to VIP for unlimited tasks.");
        return; 
    }

    // انوینٹری چیک
    const requirementsMet = Object.entries(task.requirements).every(([item, amount]) => {
        return (inventory[item] || 0) >= amount;
    });

    if (!requirementsMet) {
        alert("❌ Not enough materials!");
        return;
    }

    // ✅ ٹاسک مکمل کریں (عام کھلاڑی کے لیے یہ بلاک ہو جائے گا، VIP کے لیے صرف ریکارڈ رہے گا)
    task.isComplete = true; 

    // سامان کاٹیں
    for (const item in task.requirements) {
        inventory[item] -= task.requirements[item];
        if (inventory[item] <= 0) delete inventory[item];
    }

    // ⭐ VIP فائدہ نمبر 2: ڈبل انعامات (Double Rewards)
    let rewardMultiplier = window.isVIP ? 2 : 1;
    let finalRewardValue = task.rewardValue * rewardMultiplier;

    if (task.rewardType === 'coins') coins += finalRewardValue;
    else if (task.rewardType === 'fgm') fgm += finalRewardValue;

    const taskXP = (task.xpReward || 20) * rewardMultiplier; // XP بھی ڈبل
    if (typeof gainXP === 'function') gainXP(taskXP);

    saveGameData();
    updateUI();
    updateTasksUI();

    let msg = window.isVIP ? `👑 VIP Double Reward: ${finalRewardValue} Received!` : `✅ Task delivered! Received: ${finalRewardValue}`;
    alert(msg);
}


// game.js میں updateTasksUI() فنکشن:

function updateTasksUI() {
    const container = document.getElementById('tasks-list-container');
    const timeInfoSpan = document.getElementById('reset-time-info'); 
    if (!container) return;
    
    // ... (ٹائمر والا کوڈ وہی رہے گا) ...
    const now = new Date(); 
    const tomorrow = new Date();
    tomorrow.setHours(24, 0, 0, 0); 
    const timeUntilReset = tomorrow.getTime() - now.getTime(); 
    let timeString = "0h 0m 0s";
    if (timeUntilReset > 0) {
        const h = Math.floor(timeUntilReset / 3600000);
        const m = Math.floor((timeUntilReset % 3600000) / 60000);
        const s = Math.floor((timeUntilReset % 60000) / 1000);
        timeString = `${h}h ${m}m ${s}s`;
    }
    if (timeInfoSpan) timeInfoSpan.textContent = `⏰ Resets in: ${timeString}`;

    let html = '';
    dailyTasks.forEach(task => {
        let isReady = true;
        const reqHtml = Object.entries(task.requirements).map(([item, amount]) => {
            const owned = inventory[item] || 0;
            if (owned < amount) isReady = false;
            return `<span class="${owned >= amount ? 'req-met' : 'req-unmet'}">● ${item.replace(/_/g, ' ')}: ${owned}/${amount}</span>`;
        }).join('<br>');

        const fgmIcon = `<img src="images/fgm_token_icon.png" style="width:18px; height:18px; vertical-align:middle; margin-right:4px;">`;
        
        // ⭐ UI پر ڈبل ریوارڈ دکھائیں اگر کھلاڑی VIP ہے
        let displayReward = window.isVIP ? task.rewardValue * 2 : task.rewardValue;
        const rewardText = task.rewardType === 'coins' 
            ? `💰 ${displayReward}` 
            : `${fgmIcon} ${displayReward.toFixed(2)}`;

        const xpText = `✨ ${(task.xpReward || 20) * (window.isVIP ? 2 : 1)} XP`;

        let actionArea = '';
        // ⭐ VIP فائدہ نمبر 4: اگر VIP ہے تو کارڈ کبھی "Complete" دھندلا نہیں ہوگا
        let cardClass = (task.isComplete && !window.isVIP) ? 'task-complete' : (isReady ? 'task-ready' : '');

        if (task.isComplete && !window.isVIP) {
            actionArea = `<div class="task-done-status" style="color: #28a745; font-weight: bold; padding: 10px;">✅ Delivered Today</div>`;
        } else {
            // اگر VIP ہے اور ٹاسک ایک بار ہو چکا ہے، تب بھی بٹن دکھائیں
            let btnLabel = (task.isComplete && window.isVIP) ? '📦 DELIVER AGAIN' : (isReady ? '📦 DELIVER' : '❌ NOT READY');
            actionArea = `<button class="btn ${isReady ? 'btn-deliver' : 'btn-disabled'}" ${!isReady ? 'disabled' : ''} onclick="deliverDailyTask(${task.id})">
                            ${btnLabel}
                          </button>`;
        }

        html += `
            <div class="task-card ${cardClass}" style="${(task.isComplete && !window.isVIP) ? 'opacity: 0.7; pointer-events: none;' : ''}">
                <div class="task-header">
                    <h4>Task #${task.id} ${window.isVIP ? '<span style="color:#f1c40f;">👑</span>' : ''}</h4>
                    <p>${task.text}</p>
                </div>
                <div class="requirements" style="background: #f0f0f0; border-radius: 5px; padding: 5px;">${reqHtml}</div>
                <div class="reward-section" style="margin-top: 10px; display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-weight: bold; display: flex; align-items: center; color: ${window.isVIP ? '#f1c40f' : 'inherit'}">${rewardText} <small style="margin-left:8px;">+ ${xpText}</small></span>
                    ${actionArea}
                </div>
            </div>`;
    });
    container.innerHTML = html;
}




function processTaskBoardScreen() {
    const now = new Date();
    const todayMidnight = new Date(now).setHours(0, 0, 0, 0); 

    // 1️⃣ پہلے چیک کریں کہ کیا دن بدل گیا ہے؟ اگر ہاں تو سب ری سیٹ کر دیں
    const isNewDay = todayMidnight > (window.lastTaskReset || 0);

    if (isNewDay) {
        console.log("🌞 New Day! Refreshing all tasks from pool...");
        dailyTasks = DAILY_TASKS_POOL.map(task => ({ ...task, isComplete: false }));
        window.lastTaskReset = todayMidnight;
    } else {
        // 2️⃣ اگر دن نہیں بدلا، تب بھی پول (POOL) کی تبدیلیوں کو چیک کریں
        console.log("🔄 Syncing tasks with POOL for any updates...");
        
        dailyTasks = DAILY_TASKS_POOL.map(poolTask => {
            // چیک کریں کہ کیا یہ ٹاسک پہلے سے کھلاڑی کی لسٹ میں موجود ہے؟
            const existingTask = dailyTasks ? dailyTasks.find(t => t.id === poolTask.id) : null;

            if (existingTask) {
                // اگر ٹاسک موجود ہے، تو پول سے ڈیٹا (Reward/Req) اپ ڈیٹ کریں لیکن Status (isComplete) وہی رکھیں
                return { 
                    ...poolTask, 
                    isComplete: existingTask.isComplete 
                };
            } else {
                // اگر پول میں کوئی بالکل نیا ٹاسک شامل ہوا ہے
                return { ...poolTask, isComplete: false };
            }
        });
    }

    // ڈیٹا محفوظ کریں اور UI اپ ڈیٹ کریں
    saveGameData();
    updateTasksUI(); 
}


// game.js میں شامل کریں، تاکہ ٹائمر چلتا رہے:

// اس بات کو یقینی بنائیں کہ ٹاسک بورڈ UI فنکشن کو کال کریں صرف اس صورت میں جب وہ کھلا ہو
function checkTaskResetTimer() {
    if (currentScreen === 'task-board') {
        updateTasksUI(); // صرف ٹائمر کے لیے کال کریں
    }
}

// game.js
// 🌳 مکمل renderTrees() فنکشن
function renderTrees() {
    const container = document.getElementById('woodcutting-list-container');
    if (!container) return;
    
    let html = '';
    const currentTime = Date.now();
    const woodXP = gameItems['Wood']?.xpReward || 10; // Wood کا XP ریوارڈ

    if (gameTrees.length < treeCount) {
        while (gameTrees.length < treeCount) {
            gameTrees.push(createNewTree());
        }
        saveGameData();
    }

    gameTrees.forEach((tree, index) => {
        let cardClass = '';
        let statusText = '';
        let iconHtml = '<span class="tree-icon">🌳</span>'; 
        let buttonText = '❌ Select Axe';
        let buttonDisabled = 'disabled';
        
        const maxHits = typeof TREE_HITS_REQUIRED !== 'undefined' ? TREE_HITS_REQUIRED : 3;
        let hitsLeft = tree.hitsLeft !== undefined ? tree.hitsLeft : maxHits;

        if (tree.isChopped && currentTime < tree.respawnTime) {
            const timeRemainingMS = tree.respawnTime - currentTime;
            cardClass = 'growing';
            statusText = `Regrowing: ${formatTime(timeRemainingMS)}`; 
            iconHtml = '<span class="tree-icon">🌱</span>'; 
            buttonText = '⏳ Growing...';
        }
        else if (tree.isChopped && currentTime >= tree.respawnTime) {
            tree.isChopped = false;
            tree.hitsLeft = maxHits;
            hitsLeft = maxHits;
        }
        
        if (!tree.isChopped) {
            // سٹیٹس میں کٹائی پر ملنے والے XP کا ذکر
            statusText = `Hits: ${hitsLeft} / ${maxHits} | ✨ ${woodXP} XP`;
            cardClass = (hitsLeft < maxHits) ? 'partial-chop' : ''; 
            
            const isAxeSelected = selectedItem === 'Axe';
            const axeDura = inventory['Axe'] || 0;
            const energyNeeded = (ENERGY_COSTS.chop || 5);

            if (isAxeSelected && axeDura > 0) {
                buttonText = `🪓 Chop (${energyNeeded} Energy)`;
                buttonDisabled = (energy >= energyNeeded) ? '' : 'disabled';
            } else if (isAxeSelected && axeDura <= 0) {
                buttonText = `❌ Axe Broken`;
            } else {
                buttonText = `❌ Select Axe`;
            }
        }

        html += `
            <div class="tree-card ${cardClass}" data-index="${index}">
                <div class="tree-display">${iconHtml}</div>
                <div class="tree-info">
                    <h4>Tree #${index + 1}</h4>
                    <p class="tree-status-text">${statusText}</p>
                </div>
                <button class="btn btn-chop" ${buttonDisabled} onclick="handleTreeClick(${index})">
                    ${buttonText}
                </button>
            </div>
        `;
    });

    container.innerHTML = html;
    if (typeof renderWoodcuttingUpgradeUI === 'function') renderWoodcuttingUpgradeUI();
}




// B. `handleTreeClick()` فنکشن:
function handleTreeClick(treeIndex) {
    const tree = gameTrees[treeIndex];
    if (!tree || tree.isChopped) return;

    if (isNaN(tree.hitsLeft)) tree.hitsLeft = 3;

    const energyNeeded = (ENERGY_COSTS.chop || 5);

    if (selectedItem !== 'Axe') { 
        playSFX(sfx.alert);
        alert("Select Axe!"); 
        return; 
    }
    if ((inventory['Axe'] || 0) <= 0) { 
        playSFX(sfx.alert);
        alert("Axe is broken!"); 
        return; 
    }
    if (energy < energyNeeded) { 
        playSFX(sfx.alert);
        alert("Need energy!"); 
        return; 
    }

    playSFX(sfx.chop); 

    energy -= energyNeeded;
    inventory['Axe'] -= 1; 
    tree.hitsLeft -= 1; 

    if (tree.hitsLeft <= 0) {
        // لکڑی حاصل ہونے پر XP دیں
        const woodXP = gameItems['Wood']?.xpReward || 10;
        
        inventory['Wood'] = (inventory['Wood'] || 0) + 1;
        tree.isChopped = true;
        tree.respawnTime = Date.now() + (typeof TREE_RESPAWN_TIME !== 'undefined' ? TREE_RESPAWN_TIME : 300000);
        tree.hitsLeft = 3; 
        
        // XP سسٹم کو کال کریں
        if (typeof gainXP === 'function') {
            gainXP(woodXP);
        }
        
        alert(`🌳 Wood collected! Gained ✨ ${woodXP} XP.`);
    }

    saveGameData();
    updateUI();
    renderTrees();
}




// ===================================
// 🛠️ Woodcutting Area اپ گریڈ UI رینڈر کریں 🛠️
// ===================================
function renderWoodcuttingUpgradeUI() {
    const upgradeContainer = document.getElementById('woodcutting-upgrade-info');
    if (!upgradeContainer) return;

    const requiredFGM = TREE_UPGRADE_COST_FGM;
    const isMaxLevel = treeCount >= MAX_TREES;
    
    if (isMaxLevel) {
        upgradeContainer.innerHTML = '<h4>🌲 Max Level Reached! All slots unlocked.</h4>';
        return;
    }
    
    // لیول لاک لاجک: ہر نئے درخت کے لیے لیول کی ضرورت (مثلاً: 3 درختوں کے بعد ہر سلاٹ پر لیول 3، 6، 9...)
    const requiredLevel = Math.max(1, (treeCount - 2) * 3); 
    const isLevelOk = playerLevel >= requiredLevel;
    const canUpgrade = fgm >= requiredFGM && isLevelOk;
    
    upgradeContainer.innerHTML = `
        <div class="upgrade-card">
            <h3>Wood Slot Upgrade</h3>
            <p>Current Trees: ${treeCount} / ${MAX_TREES}</p>
            <p>Cost: 🔥 ${requiredFGM.toFixed(2)} FGM</p>
            ${!isLevelOk ? `<p style="color:red; font-weight:bold;">🔒 Requires Level ${requiredLevel}</p>` : ''}
            <button class="btn btn-upgrade" ${canUpgrade ? '' : 'disabled'} 
                    onclick="upgradeWoodcuttingArea()">
                ${canUpgrade ? 'PURCHASE NEW SLOT' : isLevelOk ? '❌ Not Enough FGM' : '🔒 Level Too Low'}
            </button>
        </div>
    `;
}

function upgradeWoodcuttingArea() {
    if (treeCount >= MAX_TREES) return;

    // لیول چیک کریں
    const requiredLevel = Math.max(1, (treeCount - 2) * 3);
    if (playerLevel < requiredLevel) {
        alert(`🔒 You need to reach Level ${requiredLevel} to unlock more tree slots!`);
        return;
    }

    const cost = TREE_UPGRADE_COST_FGM;
    if (fgm < cost) {
        alert(`❌ Need ${cost} FGM to upgrade.`);
        return;
    }

    if (confirm(`Do you want to buy a new tree slot for ${cost} FGM?`)) {
        fgm -= cost;
        treeCount++; 
        gameTrees.push(createNewTree()); 
        
        saveGameData();
        updateUI();
        renderTrees();
        alert("✅ New tree slot unlocked!");
    }
}

// ---------------------------------------------------------
// 🚜 handlePlotInteraction() (NFT ٹولز کے لیے درست)
// ---------------------------------------------------------

function handlePlotInteraction(index, type) {
    if (type !== 'farm') return;

    const plots = farmPlots;  
    const plot = plots[index];  
    const selectedItemName = selectedItem;  

    const currentToolDurability = inventory[selectedItemName] || 0;  

    if (TOOLS[selectedItemName] && selectedItemName !== 'Hand' && currentToolDurability <= 0) {  
        playSFX(sfx.alert);
        alert(`Your tool (${selectedItemName}) is broken!`);  
        selectItem('Hand');  
        updateUI();  
        return;
    }  

    switch (selectedItemName) {  
        
        case 'Wheat Seed': 
        case 'Corn Seed':  
        case 'Carrot Seed':
        case 'Potato Seed':
        case 'Onion Seed':
        case 'Lemon_Seed':   
        case 'Orange_Seed':  
        case 'Apple_Seed':   
        case 'Banana_Seed':  
            if (!plot.isGrowing && inventory[selectedItemName] > 0) {  
                const seedData = SEEDS[selectedItemName] || FRUITS[selectedItemName];
                if (!seedData) return;

                if (playerLevel < (seedData.minLevel || 1)) {
                    playSFX(sfx.alert);
                    alert(`🔒 Level ${seedData.minLevel} required for ${seedData.name}!`);
                    return;
                }

                const cost = seedData.energyCost || 1; 
                if (!consumeEnergy(cost)) return; 

                plot.isGrowing = true;  
                plot.seed = selectedItemName;  
                plot.readyTime = Date.now() + seedData.time;   
                plot.isWatered = false;   
                plot.stage = 0;   
                
                inventory[selectedItemName] -= 1;  
                if (inventory[selectedItemName] <= 0) delete inventory[selectedItemName];

                playSFX(sfx.seed);
                updateUI();  
            }
            break;  

        case 'Water Can':          
            if (plot.isGrowing && !plot.isWatered) {  
                if (!consumeEnergy(1)) return; 
                plot.isWatered = true;  
                if (typeof gainXP === 'function') gainXP(2);
                inventory[selectedItemName] -= 1;   
                playSFX(sfx.watering);
                updateUI();  
            }
            break;  

        case 'Shears':  
            if (plot.isGrowing && plot.stage === 4) {   
                if (!consumeEnergy(1)) return; 

                const seedData = SEEDS[plot.seed] || FRUITS[plot.seed];
                const productKey = seedData.product;  
                const harvestXP = seedData.xpReward || 10;
                
                // 🆙 XP حاصل کریں (بغیر پاپ اپ کے)
                if (typeof gainXP === 'function') gainXP(harvestXP);

                inventory[productKey] = (inventory[productKey] || 0) + 1;  
                plots[index] = { plantType: null, stage: 0, lastWatered: 0, isReady: false, isGrowing: false };
                inventory[selectedItemName] -= 1;  
                  
                playSFX(sfx.harvest);
                // ❌ Alert ہٹا دیا گیا ہے تاکہ گیم ڈسٹرب نہ ہو
                console.log(`✅ Harvested! Gained ${harvestXP} XP.`); 
                updateUI();  
            }
            break;  

        case 'Spade':  
            if (plot.isGrowing) {  
                if (confirm(`Remove ${plot.seed}?`)) {  
                    if (!consumeEnergy(2)) return; 
                    plots[index] = { plantType: null, stage: 0, lastWatered: 0, isReady: false, isGrowing: false };
                    inventory[selectedItemName] -= 1;  
                    updateUI();  
                    playSFX(sfx.harvest);
                }  
            }
            break;  

        case 'Hand':  
        default:  
            if (plot.isGrowing) {
                const timeLeft = Math.floor((plot.readyTime - Date.now()) / 1000);
                if (!plot.isWatered) alert("Needs water 💧");
                else if (plot.stage === 4) alert("Ready! ✂️");
                else alert(`Growing: ${timeLeft > 0 ? timeLeft : 0}s left.`);
            }
            break;  
    }  

    drawPlots('farm', farmPlots, farmSoilCount);  
    saveGameData();
}



// ===============================================
// 🛒 خرید و فروخت کا مرکزی فنکشن
// ===============================================
function handleTransaction(action, itemId, quantity, currency) {
    // 1. ڈیٹا تلاش کریں (NFT_TOOLS یہاں سے نکال دیا گیا ہے)
    const itemData = SEEDS[itemId] || FRUITS[itemId] || TOOLS[itemId] || CROPS[itemId] || gameItems[itemId];

    if (!itemData) {
        console.error("Transaction Error: Item data is undefined for:", itemId);
        playSFX(sfx.alert); // 🔔 الرٹ ساؤنڈ
        alert(`Error: Item data is missing for ${itemId}.`);
        return;
    }
    
    // ===============================================
    // 2. خریداری (BUY) کا عمل
    // ===============================================
    if (action === 'buy') {
        let costPerUnit = 0;
        let currentBalance = 0;

        if (currency === 'coins') {
            costPerUnit = itemData.buyCoins || 0;
            currentBalance = coins;
        } else if (currency === 'fgm') {
            costPerUnit = itemData.buyFGM || 0;
            currentBalance = fgm;
        }

        const totalCost = costPerUnit * quantity;

        if (totalCost <= 0 || totalCost > currentBalance) {
            playSFX(sfx.alert); // 🔔 الرٹ ساؤنڈ
            alert(`Insufficient ${currency.toUpperCase()}. Need ${totalCost.toFixed(2)} ${currency.toUpperCase()}.`);
            return;
        }

        // رقم کاٹیں
        if (currency === 'coins') {
            coins -= totalCost;
        } else if (currency === 'fgm') {
            fgm -= totalCost;
        }

        // انوینٹری میں اضافہ (updateInventory خود بخود سادہ لاجک استعمال کرے گا)
        updateInventory(itemId, quantity, itemData);

        playSFX(sfx.coin); // 💰 خریداری پر سکے کی آواز
        alert(`Successfully bought ${quantity} x ${itemData.name} for ${totalCost.toFixed(2)} ${currency.toUpperCase()}.`);
    }

    // ===============================================
    // 3. فروخت (SELL) کا عمل 
    // ===============================================
    if (action === 'sell') {
        let gainPerUnit = 0;
        const availableAmount = inventory[itemId] || 0;

        // انوینٹری چیک (اب یہ صرف سادہ نمبر چیک کرے گا)
        if (quantity <= 0 || quantity > availableAmount) {
            playSFX(sfx.alert); // 🔔 الرٹ ساؤنڈ
            alert(`Insufficient items. You only have ${availableAmount} x ${itemData.name}.`);
            return;
        }

        if (currency === 'coins') {
            gainPerUnit = itemData.sellCoins || 0;
        } else if (currency === 'fgm') {
            gainPerUnit = itemData.sellFGM || 0;
        }
        
        const totalGain = gainPerUnit * quantity;
        
        if (totalGain <= 0) {
             playSFX(sfx.alert);
             alert(`This item cannot be sold for ${currency.toUpperCase()}.`);
             return;
        }

        // انوینٹری سے کمی
        inventory[itemId] -= quantity;
        
        // رقم میں اضافہ
        if (currency === 'coins') {
            coins += totalGain;
        } else if (currency === 'fgm') {
            fgm += totalGain;
        }
        
        playSFX(sfx.coin); // 💰 سکے ملنے کی آواز
        
        // انوینٹری کی صفائی اگر مقدار 0 ہو جائے
        if (inventory[itemId] <= 0) {
            delete inventory[itemId];
            if (selectedItem === itemId) selectItem('Hand');
        }

        alert(`Successfully sold ${quantity} x ${itemData.name} for ${totalGain.toFixed(2)} ${currency.toUpperCase()}.`);
    }

    // 4. UI اور ڈیٹا محفوظ کریں
    updateUI();
    saveGameData();
    if (typeof drawInventoryItems === 'function') drawInventoryItems();
}

// ---------------------------------------------------------
// 🔨 Tool Durability Logic
// ---------------------------------------------------------

function deductToolDurability(toolName, amount) {
if (toolName === 'Hand') return;

const toolInInventory = inventory[toolName];  
  
// Null Check: اگر ٹول انوینٹری میں موجود ہی نہیں تو خاموش رہیں  
if (!toolInInventory) return;   

let isBroken = false;  
  
// 🛑 1. NFT ٹول (Array of Objects) - ✅ نیا اور درست  
if (Array.isArray(toolInInventory) && toolInInventory.length > 0) {  
      
    // Array میں موجود پہلے (منتخب) ٹول کی پائیداری کو کم کریں  
    const firstTool = toolInInventory[0];  
    firstTool.currentDurability -= amount;  
      
    if (firstTool.currentDurability <= 0) {  
        isBroken = true;  
          
        // 🛑 Array سے ٹوٹے ہوئے ٹول کو نکال دیں (Array کا پہلا عنصر)  
        toolInInventory.shift();   
          
        // اگر Array خالی ہو جائے تو Inventory سے Key ہی ختم کر دیں  
        if (toolInInventory.length === 0) {  
            delete inventory[toolName];  
        }  
    }  
      
}   
// 🛑 2. نارمل ٹول (Count) - اگر یہ Object/Array نہیں تو اسے Number سمجھیں  
else if (typeof toolInInventory === 'number') {  
      
    inventory[toolName] -= amount;  
      
    if (inventory[toolName] <= 0) {  
        isBroken = true;  
        inventory[toolName] = 0;  
        delete inventory[toolName];   
    }  
      
}   
// 🛑 3. پچھلا NFT ٹول فارمیٹ (Object) - پرانے محفوظ شدہ گیم کو سپورٹ کرنے کے لیے  
// یہ ضروری ہے تاکہ وہ صارفین جن کے پاس Array logic سے پہلے کے NFT ٹولز ہیں،   
// ان کے گیم کریش نہ ہوں اور وہ ٹولز استعمال کرنے کے بعد ختم ہو جائیں۔  
else if (typeof toolInInventory === 'object' && toolInInventory.currentDurability !== undefined) {  
      
    toolInInventory.currentDurability -= amount;  
      
    if (toolInInventory.currentDurability <= 0) {  
        isBroken = true;  
        toolInInventory.currentDurability = 0;  
        delete inventory[toolName];   
    }  
}  
  
// 🛑 4. ٹوٹنے کے بعد کی کارروائی  
if (isBroken) {  
      
    // اگر ٹوٹا ہوا آئٹم منتخب تھا، تو اسے Hand پر سیٹ کریں  
    if (selectedItem === toolName) {  
        selectedItem = 'Hand';  
          
        playSound('alert.mp3', 0.3); // حجم کم کیا گیا  
        alert(`${toolName} is broken! Please replace or buy a new one.`);  
    }  
}  
  
// یہ دونوں ہر استعمال کے بعد Inventory اور Top Bar کو اپ ڈیٹ کرتے ہیں  
updateUI();  
saveGameData();

}

function switchShopTab(tab) {
    const buySection = document.getElementById('buy-section');
    const sellSection = document.getElementById('sell-section');
    const buyBtn = document.getElementById('buy-tab-btn');
    const sellBtn = document.getElementById('sell-tab-btn');

    if (tab === 'buy') {
        buySection.style.display = 'block';
        sellSection.style.display = 'none';
        buyBtn.classList.add('active');
        sellBtn.classList.remove('active');
        renderBuyShop(); // خریدنے والی اشیاء لوڈ کریں
    } else {
        buySection.style.display = 'none';
        sellSection.style.display = 'block';
        buyBtn.classList.remove('active');
        sellBtn.classList.add('active');
        renderSellShop(); // بیچنے والی اشیاء لوڈ کریں
    }
}
function renderBuyShop() {
    drawShopSeeds();         // فارمنگ بیج
    drawShopFruitSeeds();    // فروٹ گارڈن بیج
    drawShopTools();         // ٹولز
}

function drawShopSeeds() {
    const container = document.getElementById('buy-seeds-container');
    if (!container) return;
    container.innerHTML = '';

    for (const id in SEEDS) {
        const data = SEEDS[id];
        const owned = inventory[id] || 0;
        
        // 🔒 لیول لاک چیک
        const isLocked = playerLevel < (data.minLevel || 1);
        
        container.innerHTML += `
            <div class="shop-item" style="${isLocked ? 'filter: grayscale(1); opacity: 0.8; position: relative;' : ''}">
                ${isLocked ? `<div style="position: absolute; top: 10px; right: 10px; font-size: 20px;">🔒</div>` : ''}
                <span class="item-icon" style="font-size:35px;">${data.emoji || '🌱'}</span>
                <b class="item-name">${data.name} Seed</b>
                <p class="item-owned">In Inventory: x${owned}</p>
                <p class="item-price">${data.buyCoins} 💰</p>
                
                ${isLocked ? 
                    `<button class="buy-btn" style="background: #666;" onclick="alert('🔒 You need Level ${data.minLevel} to buy this!')">Locked (Lvl ${data.minLevel})</button>` : 
                    `<button onclick="openQuantityModal('buy', '${id}', 'coins')" class="buy-btn">Buy (Q)</button>`
                }
            </div>`;
    }
}


function drawShopFruitSeeds() {
    const container = document.getElementById('buy-fruit-seeds-container');
    if (!container) return;
    container.innerHTML = '';

    for (const id in FRUITS) {
        if (id.endsWith('_Seed')) {
            const data = FRUITS[id];
            const owned = inventory[id] || 0;
            
            // 🔒 لیول لاک چیک
            const isLocked = playerLevel < (data.minLevel || 1);

            container.innerHTML += `
                <div class="shop-item" style="${isLocked ? 'filter: grayscale(1); opacity: 0.8; position: relative;' : ''}">
                    ${isLocked ? `<div style="position: absolute; top: 10px; right: 10px; font-size: 20px;">🔒</div>` : ''}
                    <span class="item-icon" style="font-size:35px;">${data.emoji}</span>
                    <b class="item-name">${data.name} Seed</b>
                    <p class="item-owned">In Inventory: x${owned}</p>
                    <p class="item-price">${data.buyCoins} 💰</p>

                    ${isLocked ? 
                        `<button class="buy-btn" style="background: #666;" onclick="alert('🔒 You need Level ${data.minLevel} to buy this!')">Locked (Lvl ${data.minLevel})</button>` : 
                        `<button onclick="openQuantityModal('buy', '${id}', 'coins')" class="buy-btn">Buy (Q)</button>`
                    }
                </div>`;
        }
    }
}


function drawShopTools() {
    const container = document.getElementById('buy-tools-container');
    if (!container) return;
    container.innerHTML = '';

    for (const id in TOOLS) {
        if (id === 'Hand') continue;
        const data = TOOLS[id];
        const durability = inventory[id] || 0;
        container.innerHTML += `
            <div class="shop-item">
                <span class="item-icon" style="font-size:35px;">${data.emoji}</span>
                <b class="item-name">${data.name || id}</b>
                <p class="item-owned">Durability: ${durability}/${data.durability}</p>
                <p class="item-price">${data.buyCoins} 💰</p>
                <button onclick="openQuantityModal('buy', '${id}', 'coins')" class="buy-btn">Buy New (Q)</button>
            </div>`;
    }
}
// game.js میں موجود buy-logic یا buyItem فنکشن کے اندر یہ لاجک شامل کریں
window.buyEnergy = function(currency, quantity) {
    const maxLimit = window.isVIP ? 1000 : 500; // VIP لاجک
    const amount = parseFloat(quantity);
    
    if (isNaN(amount) || amount <= 0) return;

    // 🛑 اگر انرجی پہلے سے فل ہے
    if (energy >= maxLimit) {
        if (sfx.alert) playSFX(sfx.alert); // 🔔 الرٹ ساؤنڈ
        alert(`⚡ Your energy is already full (${maxLimit})!`);
        return;
    }

    let success = false;

    if (currency === 'coins') {
        // 💰 1 Energy = 5 Coins
        const totalCost = amount * 5;
        if (coins >= totalCost) {
            coins -= totalCost;
            energy = Math.min(maxLimit, energy + amount);
            success = true;
        } else {
            if (sfx.alert) playSFX(sfx.alert); // 🔔 ناکافی بیلنس ساؤنڈ
            alert(`❌ Not enough Coins! Need ${totalCost} 💰`);
            return;
        }

    } else if (currency === 'fgm') {
        // 💎 1 FGM = 25 Energy
        const energyGain = amount * 25;
        if (window.fgm >= amount) {
            window.fgm -= amount;
            energy = Math.min(maxLimit, energy + energyGain);
            success = true;
        } else {
            if (sfx.alert) playSFX(sfx.alert); // 🔔 ناکافی FGM ساؤنڈ
            alert(`❌ Not enough FGM! Need ${amount} 💎`);
            return;
        }
    }

    // 🎉 کامیابی کی صورت میں ساؤنڈ اور اپ ڈیٹس
    if (success) {
        if (sfx.coin) playSFX(sfx.coin); // 🔊 خریداری کی کامیاب ساؤنڈ
        console.log(`✅ Energy purchased successfully using ${currency}`);
        
        saveGameData(); // کلاؤڈ سنک
        updateUI();    // اسکرین اپ ڈیٹ
    }
};


function renderSellShop() {
    const container = document.getElementById('sell-for-coins-container');
    if (!container) return;
    container.innerHTML = '';

    let hasItems = false;

    // 1. Crops, Fruits, and Resources کی فروخت
    const allSellables = { ...CROPS, ...FRUITS, ...gameItems };

    for (const id in inventory) {
        if (inventory[id] <= 0 || id === 'Hand' || id.endsWith('_Seed')) continue;

        const data = allSellables[id];
        if (data && data.sellCoins > 0) {
            hasItems = true;
            const icon = data.icon_img ? 
                `<img src="${data.icon_img}" style="width:35px; height:35px; vertical-align:middle;">` : 
                `<span style="font-size:30px;">${data.emoji || '📦'}</span>`;

            container.innerHTML += `
                <div class="shop-item sell-item" style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 45%; margin: 5px;">
                    ${icon}
                    <div style="text-align:center; margin-bottom:5px;">
                        <b style="font-size:14px; display:block;">${data.name || id}</b>
                        <small>(Owned: x${inventory[id]})</small>
                    </div>
                    <button onclick="openQuantityModal('sell', '${id}', 'coins')" class="buy-btn" style="width:100%; background:#3498db;">
                        Sell: ${data.sellCoins} 💰
                    </button>
                </div>`;
        }
    }

    if (!hasItems) {
        container.innerHTML = '<p style="text-align:center; color:#999; width:100%;">Your inventory is empty or has no sellable items.</p>';
    }
}



function renderNFTCollection() {
    const toolsContainer = document.getElementById('nft-tools-container');
    if (!toolsContainer) return;

    toolsContainer.innerHTML = '';
    
    // فرض کریں کہ NFT ٹولز انوینٹری میں اب بھی موجود ہیں
    const nftToolKeys = ['Axe', 'Pickaxe']; // مستقبل میں مزید ٹولز یہاں شامل کریں
    
    let hasNFT = false;

    nftToolKeys.forEach(toolName => {
        const tools = inventory[toolName];
        
        // اگر کھلاڑی کے پاس یہ ٹول موجود ہے اور وہ ایک ایرے ہے (NFT logic)
        if (Array.isArray(tools) && tools.length > 0) {
            hasNFT = true;
            tools.forEach((tool, index) => {
                const toolCard = `
                    <div class="nft-card">
                        <div class="nft-icon">${toolName === 'Axe' ? '🪓' : '⛏️'}</div>
                        <h4>${toolName} #${index + 1}</h4>
                        <p>Durability: ${tool.durability}/${tool.maxDurability}</p>
                        <div class="durability-bar">
                            <div class="fill" style="width: ${(tool.durability / tool.maxDurability) * 100}%"></div>
                        </div>
                    </div>`;
                toolsContainer.innerHTML += toolCard;
            });
        }
    });

    if (!hasNFT) {
        toolsContainer.innerHTML = '<p class="empty-msg">No NFT Tools found in your collection.</p>';
    }
}



function drawInventoryItems() {
    const seedContainer = document.getElementById('inventory-seeds-container');
    const cropContainer = document.getElementById('inventory-crops-container');
    const toolContainer = document.getElementById('inventory-tools-container');

    if(seedContainer) seedContainer.innerHTML = '';
    if(cropContainer) cropContainer.innerHTML = '';
    if(toolContainer) toolContainer.innerHTML = '';

    for (const itemId in inventory) {
        const count = inventory[itemId];
        // اگر مقدار نہیں ہے تو اسے نہ دکھائیں
        if (!count || count <= 0) continue;

        // ڈیٹا کی تلاش
        let itemData = SEEDS[itemId] || FRUITS[itemId] || CROPS[itemId] || TOOLS[itemId] || 
                       CRAFTING_RECIPES[itemId] || gameItems[itemId];

        if (!itemData) {
            for (let key in FRUITS) {
                if (FRUITS[key].product === itemId) {
                    itemData = FRUITS[key];
                    break;
                }
            }
        }

        // عارضی ڈیٹا (وسائل کے لیے)
        if (!itemData) {
            itemData = { name: itemId.replace(/_/g, ' '), icon: '📦' };
        }

        const icon = itemData.image || itemData.icon_img || itemData.emoji || itemData.icon || '📦';
        const isImage = (typeof icon === 'string' && (icon.startsWith('images/') || icon.startsWith('http')));
        let name = itemData.name || itemId.replace(/_/g, ' ');
        let displayDetail = `x${count}`;
        let targetContainer = null;
        let isSelectable = false;

        // 1. بیج
        if (itemId.endsWith('_Seed') || SEEDS[itemId]) {
            targetContainer = seedContainer;
            isSelectable = true;
        } 
        // 2. ٹولز (Axe, Pickaxe وغیرہ)
        else if (TOOLS && TOOLS[itemId]) {
            targetContainer = toolContainer;
            isSelectable = true;
            displayDetail = `D: ${count}`; // ڈوریبلٹی شو کرے گا
        } 
        // 3. دیگر اشیاء (جوس، لکڑی، پتھر)
        else {
            targetContainer = cropContainer;
            isSelectable = false; 
        }

        if (targetContainer) {
            const itemEl = createInventoryItem(
                itemId,
                icon,
                name,
                displayDetail,
                isSelectable ? () => selectItem(itemId) : null,
                selectedItem === itemId,
                isImage
            );
            targetContainer.appendChild(itemEl);
        }
    }
}


function updateInventory(itemId, quantityChange, itemData) {
    const data = itemData || {};

    // چیک کریں کہ کیا یہ ٹول ہے (Axe, Pickaxe وغیرہ)
    const isNormalTool = (typeof TOOLS !== 'undefined' && TOOLS[itemId] !== undefined);

    if (inventory[itemId] === undefined || inventory[itemId] === null) {
        inventory[itemId] = 0;
    }

    if (isNormalTool && quantityChange > 0) {
        // ٹولز کے لیے ڈوریبلٹی شامل کریں (مثلاً 25 ہٹس فی کلہاڑی)
        inventory[itemId] += ((data.durability || 25) * quantityChange);
    } else {
        // عام اشیاء، بیج، اور جوس کی مقدار میں اضافہ
        inventory[itemId] += quantityChange;
    }

    // اگر مقدار ختم ہو جائے تو انوینٹری سے مٹا دیں
    if (inventory[itemId] <= 0) {
        delete inventory[itemId];
        if (selectedItem === itemId) selectItem('Hand'); 
    }
    
    saveGameData();
    updateUI(); 
    if (typeof drawInventoryItems === 'function') drawInventoryItems(); 
}


function createInventoryItem(itemId, iconContent, name, count, onClickHandler, isSelected, isImage = false) {
    const itemEl = document.createElement('div');
    itemEl.className = `inventory-item ${isSelected ? 'selected' : ''}`;
    
    if (onClickHandler) itemEl.onclick = onClickHandler;

    let iconHtml = isImage ? 
        `<img src="${iconContent}" class="item-icon-img" style="width:30px; height:30px; object-fit:contain;">` : 
        `<span class="item-emoji-icon" style="font-size:24px;">${iconContent}</span>`;

    itemEl.innerHTML = `  
        <div class="icon-wrapper">${iconHtml}</div>
        <span class="item-name" style="font-size:11px; display:block;">${name}</span>  
        <span class="item-count" style="font-weight:bold;">${count}</span>  
    `;  
    
    return itemEl;
}


// ---------------------------------------------------------
// 🎒 Item Selection (NFT Array Logic and Animation Included)
// ---------------------------------------------------------

// ===============================================
// 🖱️ آئٹم سلیکشن لاجک
// ===============================================
// فرض کریں کہ 'selectedItem' ویری ایبل کو گلوبلی ڈیفائن کیا گیا ہے: let selectedItem = 'Hand';

function selectItem(itemId) {
    const itemInInventory = inventory[itemId];
    
    // 1. اگر آئٹم 'Hand' نہیں ہے اور انوینٹری میں بھی نہیں ہے، تو 'Hand' پر سوئچ کریں
    if (itemId !== 'Hand' && !itemInInventory) {
        console.warn(`Attempted to select missing item: ${itemId}. Switching to Hand.`);
        itemId = 'Hand';
    }

    // 2. NFT Array کی حفاظت
    if (Array.isArray(itemInInventory) && itemInInventory.length === 0) {
        delete inventory[itemId];
        itemId = 'Hand';
    }
    
    // 3. Deselection Logic (اگر دوبارہ اسی پر کلک ہو تو ان-سلیکٹ کر دیں)
    if (selectedItem === itemId) {
        selectedItem = 'Hand'; 
    } else {
        selectedItem = itemId; 
    }
    
    // 4. ٹائپ کا تعین (تاکہ گیم کو پتہ ہو کہ یہ بیج ہے یا ٹول)
    const isSeed = SEEDS[selectedItem] || (selectedItem.endsWith('_Seed') && FRUITS[selectedItem]);
    if (isSeed) {
        selectedItemType = 'Seed';
    } else if (TOOLS[selectedItem] || NFT_TOOLS[selectedItem] || selectedItem === 'Hand') {
        selectedItemType = 'Tool';
    } else {
        selectedItemType = 'Resource';
    }
    
    updateUI();   
    saveGameData();
    console.log(`Item selected: ${selectedItem} (${selectedItemType})`);
}

// ---------------------------------------------------------
// 🛠️ Selected Item UI Update (NFT Fix)
// ---------------------------------------------------------

// game.js میں شامل کریں یا تبدیل کریں:
// یہ فنکشن منتخب آئٹم کی تفصیلات ہیڈر میں دکھاتا ہے
function updateSelectedDisplay() {
    const displayElement = document.getElementById('selected-item-display');
    if (!displayElement) return;  

    const itemKey = selectedItem;

    // 1. اگر ہاتھ (Hand) منتخب ہے
    if (!itemKey || itemKey === 'Hand') {  
        displayElement.innerHTML = `<span>✋ Hand ∞</span>`;  
        return;  
    }  
      
    // 🛑 NFT_TOOLS کو یہاں سے نکال دیا گیا ہے
    const itemData = SEEDS[itemKey] || 
                     FRUITS[itemKey] || 
                     TOOLS[itemKey] || 
                     CROPS[itemKey] || 
                     CRAFTING_RECIPES[itemKey] || // کرافٹڈ آئٹمز بھی شامل کریں
                     gameItems[itemKey];   
    
    const itemInInventory = inventory[itemKey];   

    // اگر ڈیٹا نہ ملے
    if (!itemData) {   
        // متبادل تلاش (اگر صرف آئی ڈی ہو)
        const fallbackName = itemKey.replace(/_/g, ' ');
        displayElement.innerHTML = `<span>📦 ${fallbackName}</span> <span style="font-size: 0.9em; font-weight: bold; margin-left:5px;">x${itemInInventory || 0}</span>`;
        return;  
    }  
      
    // آئیکن اور نام کا تعین
    let emoji = itemData.image || itemData.icon_img || itemData.emoji || itemData.icon || '📦';  
    let name = itemData.name || itemKey.replace(/_/g, ' ');  
    let details = '';  

    // 2. اگر نارمل Tool ہے (Axe, Pickaxe, Shears وغیرہ)
    if (TOOLS && TOOLS[itemKey]) {  
        const maxDura = itemData.durability || 25;
        details = `D: ${itemInInventory || 0} / ${maxDura}`;  
    }  

    // 3. اگر بیج، فصل، یا ریسورس (Wood/Stone/Juice) ہے
    else {  
        // نام کی درستگی (بیجوں کے لیے)
        if (itemKey.endsWith('ـSeed') && !name.toLowerCase().includes('seed')) {
            name += " Seed";
        }
        details = `x${itemInInventory || 0}`;  
    }  

    // UI میں آئیکن دکھانے کا طریقہ (Image یا Emoji)
    const isImage = (typeof emoji === 'string' && (emoji.startsWith('images/') || emoji.startsWith('http')));
    const iconHTML = isImage 
                     ? `<img src="${emoji}" style="width:20px; height:20px; vertical-align:middle; object-fit:contain;">` 
                     : emoji;

    displayElement.innerHTML = `  
        <span>${iconHTML} ${name}</span>   
        <span style="font-size: 0.9em; font-weight: bold; margin-left:5px;">${details}</span>  
    `;
}

// ---------------------------------------------------------
// 🌐 Utility Functions (Menu, Wallet, etc.)
// ---------------------------------------------------------
// game.js (حصہ 5: Utility Functions کے اندر شامل کریں)

function toggleInventory() {
const inventoryScreen = document.getElementById('inventory-screen');
const allScreens = ['farm', 'shop', 'nft-shop', 'exchange', 'inventory'];

// 1. دیکھیں کہ انوینٹری اسکرین کھلی ہے یا نہیں  
if (inventoryScreen.style.display === 'block') {  
    // اگر کھلی ہے، تو اسے بند کریں اور پچھلی اسکرین پر واپس جائیں  
    showScreen(previousScreen);   
} else {  
    // اگر بند ہے، تو اسے کھولیں  
      
    // موجودہ اسکرین کو محفوظ کریں (اگر وہ فارم نہ ہو تو)  
    if (currentScreen !== 'inventory') {  
         previousScreen = currentScreen;  
    }  

    // تمام دیگر اسکرینوں کو بند کریں  
    allScreens.forEach(id => {  
        const el = document.getElementById(`${id}-screen`);  
        if (el) el.style.display = 'none';  
    });  

    // انوینٹری کو کھولیں  
    inventoryScreen.style.display = 'block';  
    currentScreen = 'inventory';  
      
    // Inventory کا ڈیٹا ڈرا کریں  
    drawInventoryItems();   
}

}
// ===============================================
// AUDIO EFFECTS فنکشن
// ===============================================

// ✅ Corrected playSound function
// game.js میں لائن 1444 کی درستگی
function playSound(fileName, volume = 1.0) {
    // 🛑 یہاں ڈبل کوٹس کے بجائے Backticks (` `) استعمال کریں
    const audio = new Audio(`music/${fileName}`); 
    audio.volume = volume;
    // ... باقی کوڈ ...

// والیوم سیٹ کریں  
audio.volume = volume;  
  
// 🛑 یہاں پر پلے بیک شروع ہوتا ہے  
audio.play()  
    .then(() => {  
        // Success: Playback started successfully  
        // console.log(`Sound played successfully: ${fileName}`);  
    })  
    .catch(error => {  
        // Failure: اگر کوئی براؤزر Error ہو  
        console.error(`Sound playback FAILED for ${fileName}. Check file integrity or path: music/${fileName}`, error);  
        // یہاں ایک بار پھر play کی کوشش کر سکتے ہیں، لیکن زیادہ تر browsers بلاک کر دیتے ہیں۔  
    });  
  
// چلنے کے بعد میموری صاف کرنے کی ضرورت نہیں، JS اسے ہینڈل کر لیتا ہے۔

}

// game.js میں شامل کریں (Utility Functions کے پاس)
// 🛑 یہ ویری ایبل game.js کے سب سے اوپر ہونا چاہیے، کسی بھی فنکشن سے باہر
let musicIsPlaying = false;

// game.js

function toggleMusic() {
    const music = document.getElementById('background-music');
    const btn = document.getElementById('menu-play-music-btn'); // 👈 ID کو تبدیل کیا گیا

    if (music.paused) {
        music.play();
        isMusicPlaying = true;
        btn.textContent = '⏸️ Pause Music';
    } else {
        music.pause();
        isMusicPlaying = false;
        btn.textContent = '▶️ Play Music';
    }
    saveGame();
}

/* اب openMenuModal() یا handlePlotClick() میں toggleMusic() کو کال نہ کریں۔
کیونکہ بٹن ہمیشہ موجود ہے، یوزر خود اسے کنٹرول کر سکتا ہے۔
اگر آپ پھر بھی چاہتے ہیں کہ پہلا کلک (جیسے Menu) اسے شروع کرے، تو یہ کریں:
*/

function openMenuModal() {
// صرف اس صورت میں چلائیں اگر ابھی تک میوزک شروع نہ ہوا ہو
if (!musicIsPlaying) {

}

// ... (باقی openMenuModal کوڈ)  
const modal = document.getElementById('menu-modal');  
if (modal) modal.style.display = 'flex';

}
// game.js میں شامل کریں:

// Function showScreen(screenId)
function showScreen(screenId) {
    // 1. پچھلی اسکرین کو محفوظ کریں 
    if (currentScreen && 
        currentScreen !== 'inventory' && 
        currentScreen !== 'exchange') 
    {
        previousScreen = currentScreen;
    }
    
    // 2. 🛑 تمام اسکرین IDs (ایڈمن پینل کو یہاں شامل کیا گیا ہے تاکہ وہ چھپ سکے)
    const allScreens = [
        'farm', 'fruit-garden', 'shop', 'nft-collection', 'exchange', 
        'inventory', 'task-board', 'trees', 'mining', 'crafting', 
        'admin-panel-screen' // 👈 اب ایڈمن پینل بھی دوسری اسکرینز کے ساتھ ہینڈل ہوگا
    ];
      
    // 3. تمام اسکرینز کو چھپا دیں
    allScreens.forEach(id => {  
        const el = document.getElementById(id.includes('-screen') ? id : `${id}-screen`);  
        if (el) {  
            el.style.display = 'none';  
        }  
    });  

    // 4. ٹارگٹ اسکرین کو دکھائیں
    const targetId = screenId.endsWith('-screen') ? screenId : `${screenId}-screen`;
    const targetScreen = document.getElementById(targetId);
    
    if (targetScreen) {
        targetScreen.style.display = 'block'; 
        currentScreen = screenId.replace('-screen', '');
        
        // 📱 لوکل سٹوریج میں موجودہ اسکرین کو فوراً سیو کریں
        localStorage.setItem('lastActiveScreen', currentScreen);
    } else {
        console.error(`Error: Screen ID '${targetId}' not found.`);
        return; 
    }
    
    // 5. مخصوص اسکرینوں کے لیے رینڈرنگ لاجک
    if (currentScreen === 'shop') renderBuyShop();
    if (currentScreen === 'fruit-garden') renderFruitGarden(); 
    if (currentScreen === 'nft-collection') renderNFTCollection();
    if (currentScreen === 'exchange') renderTransactionHistory();   
    if (currentScreen === 'inventory') drawInventoryItems(); 
    if (currentScreen === 'task-board') processTaskBoardScreen(); 
    if (currentScreen === 'trees') renderTrees(); 
    if (currentScreen === 'mining') renderRocks(); 
    if (currentScreen === 'crafting') renderCraftingRecipes();
    
    // ایڈمن پینل کے اعدادوشمار لوڈ کریں اگر وہ کھلا ہو
    if (currentScreen === 'admin-panel') {
        if (typeof loadAdminStats === 'function') loadAdminStats();
    }
    
    // 6. UI اپ ڈیٹ کریں
    updateUI();
}


// 🛑 اہم: Inventory کے لیے toggle فنکشن جو پچھلی سکرین کو بحال کرتا ہے

function toggleInventory() {
    // اگر ہم Inventory Screen پر ہیں، تو اسے بند کریں اور پچھلی محفوظ شدہ سکرین پر واپس جائیں
    if (currentScreen === 'inventory') {
        if (previousScreen && previousScreen !== 'inventory') {
            showScreen(previousScreen); // پچھلی سکرین پر واپس جائیں
        } else {
            // ڈیفالٹ کے طور پر Farm پر واپس جائیں
            showScreen('farm'); 
        }
    } 
    // اگر ہم کسی اور سکرین پر ہیں، تو Inventory Screen کھولیں
    else {
        showScreen('inventory');
    }
}




// game.js میں شامل کریں:
let pendingModalAction = {
action: null, // 'buy', 'sell'
itemKey: null,
quantity: 0,
currency: null // 'coins' or 'fgm'
};

function openModal(action, itemKey, quantity, currency) {
    closeModal('quantity-modal');  
    
    pendingModalAction = { action, itemKey, quantity, currency };

    // ڈیٹا تلاش کریں
    const item = SEEDS[itemKey] || TOOLS[itemKey] || FRUITS[itemKey] || CROPS[itemKey] || gameItems[itemKey];  
    
    if (!item) return;

    let currencyIcon = currency === 'fgm' ? '💎 FGM' : '💰 Coins';
    // قیمت کا حساب (بیجوں کے لیے seedPrice یا buyCoins)
    let price = (item.buyCoins || item.seedPrice || item.sellCoins || 0);
  
    document.getElementById('modal-title').innerText = `Confirm ${action.toUpperCase()}`;  
    document.getElementById('modal-message').innerHTML = `Are you sure you want to ${action} **${quantity}x ${item.name}** for **${(price * quantity).toFixed(2)} ${currencyIcon}**?`;  
  
    document.getElementById('confirmation-modal').style.display = 'flex';
}


function closeModal(modalId) {
document.getElementById(modalId).style.display = 'none';
}

// game.js میں شامل کریں:
// یہ فنکشن Modal پر 'Yes' بٹن دبانے پر کال ہوتا ہے۔

function confirmModalAction() {
    closeModal('confirmation-modal'); // Modal کو بند کریں

    // pendingModalAction آبجیکٹ سے تفصیلات نکالیں
    const { action, itemKey, quantity, currency } = pendingModalAction;  

    if (action && itemKey && quantity > 0 && currency) {  
        // 🛑 تبدیلی: یہاں handleTransaction کو کال کریں کیونکہ ہم نے NFT نکال دیا ہے
        if (typeof handleTransaction === 'function') {
            handleTransaction(action, itemKey, quantity, currency);
        } else {
            console.error("handleTransaction function not found!");
        }
    } else {  
        console.error("Modal action data is incomplete or invalid.");  
    }  
  
    // Data کو ری سیٹ کریں
    pendingModalAction = { action: null, itemKey: null, quantity: 0, currency: null };
}

// ===============================================
// موڈل ہینڈلنگ فنکشنز
// ===============================================

// ایک فنکشن جو کسی بھی موڈل کو بند کرتا ہے
function closeModal(modalId) {
document.getElementById(modalId).style.display = 'none';
}

// game.js میں شامل کریں:
// یہ فنکشن Modal پر 'Yes' بٹن دبانے پر کال ہوتا ہے۔

function confirmModalAction() {
    closeModal('confirmation-modal'); // Modal کو بند کریں

    // pendingModalAction آبجیکٹ سے تفصیلات نکالیں
    const { action, itemKey, quantity, currency } = pendingModalAction;  

    if (action && itemKey && quantity > 0 && currency) {  
        // 🛑 تبدیلی: یہاں handleTransaction کو کال کریں کیونکہ ہم نے NFT نکال دیا ہے
        if (typeof handleTransaction === 'function') {
            handleTransaction(action, itemKey, quantity, currency);
        } else {
            console.error("handleTransaction function not found!");
        }
    } else {  
        console.error("Modal action data is incomplete or invalid.");  
    }  
  
    // Data کو ری سیٹ کریں
    pendingModalAction = { action: null, itemKey: null, quantity: 0, currency: null };
}

function openQuantityModal(action, itemId, currency) {
    const modal = document.getElementById('quantity-modal');
    if (!modal) return;
    
    modal.style.display = 'flex';
    
    let finalId = itemId.trim().replace('_Seed_Seed', '_Seed');

    // ⚡ انرجی کے لیے ورچوئل ڈیٹا (تاکہ ایرر نہ آئے)
    let energyData = null;
    if (finalId === 'EnergyCoins') {
        energyData = { name: "Energy (via Coins)", emoji: "⚡", buyCoins: 5 };
    } else if (finalId === 'EnergyFGM') {
        energyData = { name: "Energy (via FGM)", emoji: "⚡", buyFGM: 1 };
    }

    // انرجی ڈیٹا کو ترجیح دیں، ورنہ باقی آئٹمز چیک کریں
    const itemData = energyData || TOOLS[finalId] || FRUITS[finalId] || SEEDS[finalId] || CROPS[finalId] || gameItems[finalId];
    
    if (!itemData) {
        if (sfx.alert) playSFX(sfx.alert);
        alert("Transaction Error: Data not found for " + finalId);
        modal.style.display = 'none';
        return;
    }
    
    // 🛑 قیمت کا درست تعین
    let priceValue = 0;
    if (action === 'buy') {
        // انرجی کے لیے مخصوص چیکنگ
        if (finalId === 'EnergyCoins') priceValue = 5;
        else if (finalId === 'EnergyFGM') priceValue = 1;
        else {
            priceValue = (currency === 'coins') ? (itemData.buyCoins || itemData.seedPrice || 0) : (itemData.buyFGM || 0);
        }
    } else {
        priceValue = (currency === 'coins') ? (itemData.sellCoins || 0) : (itemData.sellFGM || 0);
    }

    // UI اپ ڈیٹ
    const baseName = itemData.name || finalId.replace(/_/g, ' ');
    const itemName = finalId.endsWith('_Seed') && !baseName.toLowerCase().includes('seed') ? baseName + " Seed" : baseName;
    const itemIcon = itemData.image || itemData.icon_img || itemData.emoji || itemData.icon || "📦";
    
    const isImage = (typeof itemIcon === 'string' && (itemIcon.startsWith('images/') || itemIcon.startsWith('http')));
    const iconHTML = isImage ? `<img src="${itemIcon}" style="width:60px; height:60px; object-fit:contain;">` : `<div style="font-size: 50px;">${itemIcon}</div>`;

    document.getElementById('modal-item-info').innerHTML = `
        <div style="text-align:center; padding: 10px;">
            <div style="margin-bottom: 10px;">${iconHTML}</div>
            <div style="font-size: 18px; font-weight: bold;">${action.toUpperCase()}: ${itemName}</div>
            <div style="color:#27ae60; font-size: 16px; font-weight:bold;">Price: ${priceValue} ${currency.toUpperCase()}</div>
        </div>
    `;

    currentModalAction = { action, itemId: finalId, currency };
    currentBuyingItemPrice = priceValue;
    currentBuyingItemCurrency = currency;
    
    document.getElementById('quantity-input').value = 1;
    document.getElementById('confirm-button').onclick = confirmQuantityAction;
}



// مقدار کو ایڈجسٹ کرنے کا فنکشن (+ / - بٹنوں کے لیے)
function adjustQuantity(change) {
    const quantityInput = document.getElementById('quantity-input');
    let currentValue = parseInt(quantityInput.value);
    
    if (isNaN(currentValue)) {
        currentValue = 1;
    }
    
    let newValue = currentValue + change;
    
    if (newValue < 1) { // 1 سے کم نہ جانے دیں۔
        newValue = 1;
    }
    
    // یہاں MAX قیمت کی حد بھی لگائی جا سکتی ہے، لیکن MAX بٹن اسے بہتر طریقے سے سنبھالے گا۔
    quantityInput.value = newValue;
}

// MAX بٹن کے لیے فنکشن
// ===============================================
// 🔢 MAX بٹن لاجک کو ہینڈل کریں (خریداری اور فروخت)
// ===============================================
function setMaxQuantity() {
    const quantityInput = document.getElementById('quantity-input');
    const actionData = currentModalAction; 

    if (!actionData) return;

    let maxQuantity = 0;
    
    // 🛑 1. فروخت (SELL) کی لاجک - صرف نمبر چیک کریں
    if (actionData.action === 'sell') {
        const itemInInventory = inventory[actionData.itemId];
        // اب یہاں Array.isArray چیک کرنے کی ضرورت نہیں کیونکہ NFT ختم ہو چکا ہے
        maxQuantity = (typeof itemInInventory === 'number') ? itemInInventory : 0;
    } 
    
    // 🛑 2. خریداری (BUY) کی لاجک
    else { 
        const pricePerUnit = currentBuyingItemPrice; 
        
        if (pricePerUnit <= 0) {
            maxQuantity = 1;
        } else {
            let availableBalance = (currentBuyingItemCurrency === 'coins') ? coins : fgm;
            if (availableBalance > 0) {
                maxQuantity = Math.floor(availableBalance / pricePerUnit);
            }
        }
    }
    
    // 3. ان پٹ فیلڈ اپ ڈیٹ کریں
    quantityInput.value = (actionData.action === 'buy') ? Math.max(1, maxQuantity) : maxQuantity;
}

// مقدار کنفرم ہونے پر اصل کارروائی کرنے کا فنکشن
function confirmQuantityAction() {
    const quantityInput = document.getElementById('quantity-input');
    const quantity = parseInt(quantityInput.value);

    // 1. مقدار کا چیک
    if (isNaN(quantity) || quantity <= 0) {
        if (sfx.alert) playSFX(sfx.alert); // 🔔 الرٹ ساؤنڈ
        alert("Please enter a valid quantity.");
        return;
    }

    const { action, itemId, currency } = currentModalAction;

    // ✨ 2. انرجی کی خریداری کا مخصوص چیک
    // اگر کھلاڑی انرجی خرید رہا ہے تو اسے براہ راست handleTransaction کے بجائے buyEnergy پر بھیجیں
    if (itemId === 'EnergyCoins' || itemId === 'EnergyFGM') {
        if (typeof buyEnergy === 'function') {
            buyEnergy(currency, quantity);
            closeModal('quantity-modal');
            return; // فنکشن یہیں ختم کر دیں تاکہ ٹرانزیکشن ڈبل نہ ہو
        }
    }

    // 🛑 3. فروٹس اور بیجوں کے لیے ڈیٹا کی تصدیق
    let finalId = itemId.trim().replace('_Seed_Seed', '_Seed');
    let itemData = SEEDS[finalId] || TOOLS[finalId] || FRUITS[finalId] || CROPS[finalId] || gameItems[finalId];

    if (!itemData && action === 'buy') {
        if (sfx.alert) playSFX(sfx.alert);
        alert("Error: Item data not found. Cannot complete purchase.");
        return;
    }

    // 4. باقی ٹرانزیکشنز (Seeds, Tools وغیرہ) پروسیس کریں
    if (typeof handleTransaction === 'function') {
        handleTransaction(action, finalId, quantity, currency);
    } else if (typeof processConfirmedAction === 'function') {
        processConfirmedAction(action, finalId, quantity, currency);
    }

    // 5. ماڈل بند کریں اور UI اپ ڈیٹ کریں
    closeModal('quantity-modal');
    
    if (typeof drawInventoryItems === 'function') drawInventoryItems();
    if (typeof updateUI === 'function') updateUI();
}



// 🛒 NFT خریدنے کا مخصوص فنکشن
function handleNFTStorePurchase(itemId, quantity) {
    const itemData = NFT_TOOLS[itemId];
    const totalCost = itemData.buyFGM * quantity;

    if (fgm < totalCost) {
        alert("❌ Not enough FGM tokens!");
        return;
    }

    // پیسے کاٹیں
    fgm -= totalCost;

    // 🛑 انوینٹری اپ ڈیٹ کریں (یاد رہے ہم نے updateInventory کو ایرے کے لیے سیٹ کیا تھا)
    if (typeof updateInventory === 'function') {
        updateInventory(itemId, quantity, itemData);
    }

    alert(`✅ Purchased ${quantity}x ${itemData.name}!`);
    saveGameData();
    updateUI();
    if (typeof drawNFTShopItems === 'function') drawNFTShopItems();
}



// ⚠️ نوٹ: آپ کو 'handleTransaction' فنکشن کو بھی ڈیفائن کرنا ہوگا!

// اس کوڈ کو کاپی کریں اور اپنی فائل کے بالکل آخر میں پیسٹ کریں تاکہ پرانے غلط کوڈ سے ٹکراؤ نہ ہو

  function handleFarmExpansion() {
    // 1. لاگت اور لیول کی شرط معلوم کریں
    const cost = (typeof FARM_UPGRADE_COST !== 'undefined') ? FARM_UPGRADE_COST : 5;
    
    // لیول کی شرط معلوم کرنے کے لیے پہلے سے بنایا گیا فارمولا استعمال کریں
    const requiredLevel = getNextFarmLevelReq();

    // 2. فارم کی حد (Maximum Limit) کی جانچ
    if (farmSoilCount >= MAX_FARM_SOIL) {
        playSound('alert.mp3');
        alert("Farm capacity reached its maximum limit.");
        return;
    }

    // 3. ⭐ لیول کی جانچ (Level Requirement Check)
    if (playerLevel < requiredLevel) {
        playSound('alert.mp3');
        alert(`🔒 Level Too Low!\n\nYou need to reach Level ${requiredLevel} to unlock this farm expansion.`);
        return;
    }

    // 4. FGM بیلنس کی جانچ
    if (fgm < cost) {
        playSound('alert.mp3');
        alert(`You need ${cost.toFixed(2)} FGM to buy more Soil.`);
        return;
    }

    // 5. تصدیقی ڈائیلاگ (اب اس میں لیول کی معلومات بھی ہے)
    const confirmUpgrade = confirm(
        `Farm Expansion (Level ${requiredLevel} Unlocked)\n\n` +
        `Cost: ${cost.toFixed(2)} FGM\n` +
        `Benefit: +${SOIL_PER_UPGRADE} New Soil Plots\n\n` +
        `Do you want to proceed?`
    );

    // 6. اگر یوزر Yes دباتا ہے
    if (confirmUpgrade) {
        fgm -= cost;

        // مٹی کی نئی تعداد اور پلاٹس شامل کرنا
        const newSoilCount = farmSoilCount + SOIL_PER_UPGRADE;
        for (let i = 0; i < SOIL_PER_UPGRADE; i++) {
            farmPlots.push(createNewPlot());
        }
        
        farmSoilCount = newSoilCount;

        // آواز، ڈیٹا سیو اور UI اپ ڈیٹ
        playSound('upgrade.mp3');
        saveGameData();
        updateUI();
        updateFarmUpgradeUI(); // اسکرین پر لیول میسج اور بٹن اپ ڈیٹ کرے گا
        drawPlots('farm', farmPlots, farmSoilCount); 

        alert(`🎉 Success! Your farm is now level ${requiredLevel} size.`);
    } else {
        console.log("Farm upgrade cancelled by user.");
    }
}
// یہ فنکشن بتائے گا کہ اگلے اپگریڈ کے لیے کتنا لیول چاہیے
function getNextFarmLevelReq() {
    // 🏠 شروع میں پلیئر کو 5 مٹی (Soil) ملتی ہے
    const initialSoil = 5; 
    
    // اب تک کتنے اپگریڈ ہو چکے ہیں اس کا حساب
    const upgradesDone = Math.floor((farmSoilCount - initialSoil) / SOIL_PER_UPGRADE);
    
    // پہلا اپگریڈ (جب مٹی 5 ہو) لیول 3 پر کھلے گا
    // اگلا اپگریڈ (جب مٹی 5 + SOIL_PER_UPGRADE ہو) لیول 4 پر، اور اسی طرح آگے
    return 3 + upgradesDone;
}

function handleAdsClick() {
    
    // 🛑 یہاں آپ کا Adsterra Direct Link آ گیا ہے
    const ADSTERRA_LINK = 'https://www.effectivegatecpm.com/utztkwhw?key=b947aa20a78c6edb9f6ce15463e5c73c'; 
    const REWARD_TOKENS = 0.5; 
    
    // 1. کھلاڑی کو الرٹ دیں
    alert("Please watch the ad in the new window to receive your reward tokens.");
    
    // 2. نیا ونڈو کھولیں 
    const adWindow = window.open(ADSTERRA_LINK, '_blank');
    
    // 3. انتظار کی سمیولیشن (15 سیکنڈ)
    setTimeout(() => {
        
        if (adWindow) { 
            
            fgm += REWARD_TOKENS; 
            
            // 🛑 کنفرمیشن میسج
            alert(`🎉 Success! You received ${REWARD_TOKENS} FGM tokens for watching the ad.`);
            
            updateUI(); 
            saveGameData(); 
            
        } else {
            alert("Reward failed. Could not open ad window. Please ensure pop-ups are allowed.");
        }
        
    }, 15000); // 15 سیکنڈ انتظار
}

// game.js - Helper Functions کے حصے میں شامل کریں

// 💡 انعام کی مقدار: 500 کی حد کے لیے، 50 انرجی ایک اچھی مقدار ہے۔
// game.js: انرجی کے لیے اشتہار دیکھیں

// 💡 انعام کی مقدار: 50 انرجی
const ENERGY_REWARD_FROM_AD = 5; 

function handleAdForEnergy() {
    
    // 🛑 Adsterra Direct Link
    const ADSTERRA_LINK = 'https://www.effectivegatecpm.com/utztkwhw?key=b947aa20a78c6edb9f6ce15463e5c73c'; 
    
    // 1. عارضی طور پر اشتہار دیکھنے کے عمل کی نقل کریں
    playSound('select.mp3', 0.2);
    closeModal('menu-modal'); // مینو بند کریں

    // 2. کھلاڑی کو الرٹ دیں
    alert("Please watch the ad in the new window to receive your reward energy.");
    
    // 3. نیا ونڈو کھولیں 
    const adWindow = window.open(ADSTERRA_LINK, '_blank');

    // 4. انتظار کی سمیولیشن (15 سیکنڈ)
    setTimeout(() => {
        
        if (adWindow) { 
            
            // انرجی میں اضافہ کریں
            energy += ENERGY_REWARD_FROM_AD;
            
            // یقینی بنائیں کہ یہ MAX_ENERGY (500) سے تجاوز نہ کرے
            if (energy > MAX_ENERGY) {
                energy = MAX_ENERGY;
            }
            
            // 🛑 کنفرمیشن میسج
            alert(`⚡ Success! You gained ${ENERGY_REWARD_FROM_AD} Energy for watching the ad.`);
            
            // UI اور ڈیٹا محفوظ کریں
            updateUI();
            saveGameData(); 
            
        } else {
            alert("Reward failed. Could not open ad window. Please ensure pop-ups are allowed.");
        }
        
    }, 15000); // 15 سیکنڈ انتظار
}

// game.js کے آخر میں یہ یقینی بنائیں
function startAdminRewardListener() {
    const user = auth.currentUser;
    if (!user) return;

    // '.on' کا استعمال لازمی ہے تاکہ لائیو تبدیلی نظر آئے
    database.ref(`users/${user.uid}/notifications/new_reward`).on('value', (snapshot) => {
        const rewardData = snapshot.val();

        // چیک کریں کہ ریوارڈ موجود ہے اور ابھی تک پڑھا نہیں گیا
        if (rewardData && rewardData.isRead === false) {
            
            // پاپ اپ دکھائیں (z-index 999999 کے ساتھ)
            showRewardPopup(rewardData.amount, rewardData.type || 'Gift', rewardData.reason);

            // بیلنس اپ ڈیٹ کریں
            updateUI(); 

            // اسے 'Read' کر دیں تاکہ دوبارہ پاپ اپ نہ آئے
            database.ref(`users/${user.uid}/notifications/new_reward`).update({ isRead: true });
        }
    });
}

// اسے لاگ ان ہونے کے بعد کال کریں
auth.onAuthStateChanged((user) => {
    if (user) {
        startAdminRewardListener();
    }
});



// 🛑 گیم شروع کریں
initGame();