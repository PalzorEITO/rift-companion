/* ==========================================
   RIFT COMPANION
   SCRIPT.JS
   PART 1 - CORE VARIABLES
========================================== */

// ===============================
// DOM REFERENCES
// ===============================

const playerLevel = document.getElementById("playerLevel");
const maxHPInput = document.getElementById("maxHPInput");

const createCharacterBtn = document.getElementById("createCharacterBtn");
const resetCharacterBtn = document.getElementById("resetCharacterBtn");

const hpText = document.getElementById("hpText");
const fpText = document.getElementById("fpText");
const chargeText = document.getElementById("chargeText");

const hpBar = document.getElementById("hpBar");
const fpBar = document.getElementById("fpBar");
const chargeBar = document.getElementById("chargeBar");

const enemyAttackType = document.getElementById("enemyAttackType");
const damageRoll = document.getElementById("damageRoll");
const proficiencyInput = document.getElementById("proficiencyInput");
const applyDamageBtn = document.getElementById("applyDamageBtn");

const healingRoll = document.getElementById("healingRoll");
const magicModifier = document.getElementById("magicModifier");
const skillTier = document.getElementById("skillTier");
const applyHealingBtn = document.getElementById("applyHealingBtn");

const basicAttackBtn = document.getElementById("basicAttackBtn");
const heavyAttackBtn = document.getElementById("heavyAttackBtn");
const coreSkillBtn = document.getElementById("coreSkillBtn");
const ultimateBtn = document.getElementById("ultimateBtn");

const combatLog = document.getElementById("combatLog");
const clearLogBtn = document.getElementById("clearLogBtn");

// ===============================
// LOCAL STORAGE KEY
// ===============================

const STORAGE_KEY = "riftCompanionSave";

// ===============================
// DAMAGE TABLE
// ===============================

const damageTable = {

    "BA": {
        80: 4,
        100: 6,
        120: 7,
        150: 9
    },

    "HA": {
        80: 6,
        100: 8,
        120: 9,
        150: 12
    },

    "Skill A": {
        80: 9,
        100: 12,
        120: 14,
        150: 18
    },

    "Skill B": {
        80: 9,
        100: 12,
        120: 14,
        150: 18
    },

    "Ultimate": {
        80: 21,
        100: 26,
        120: 31,
        150: 39
    }

};

// ===============================
// LEVEL MULTIPLIERS
// ===============================

const levelMultipliers = {

    1: 1.08,
    2: 1.16,
    3: 1.24,
    4: 1.32,
    5: 1.40,
    6: 1.48,
    7: 1.56,
    8: 1.64,
    9: 1.72,
    10: 1.80,
    11: 1.88,
    12: 1.96,
    13: 2.04,
    14: 2.12,
    15: 2.20,
    16: 2.28,
    17: 2.36,
    18: 2.44,
    19: 2.52,
    20: 2.60

};

// ===============================
// GAME STATE
// ===============================

let gameState = {

    level: 1,

    maxHP: 0,
    currentHP: 0,

    maxFP: 55,
    currentFP: 55,

    ultimateCharge: 0

};

// ===============================
// CONSTANTS
// ===============================

const MAX_CHARGE = 100;

const BASIC_FP_RECOVERY = 0.04;
const HEAVY_FP_RECOVERY = 0.04;

const CORE_SKILL_COST = 0.16;
const ULTIMATE_COST = 0.45;

const BASIC_CHARGE_GAIN = 10;
const HEAVY_CHARGE_GAIN = 10;
const DAMAGE_CHARGE_GAIN = 10;
const CORE_CHARGE_GAIN = 15;
const ULTIMATE_RESET = 20;

// ===============================
// HEALING TABLE
// ===============================

const healingTable = {

    80: 0.20,
    100: 0.25,
    120: 0.30,
    150: 0.38

};

// ===============================
// END OF PART 1
// Append Part 2 below this line.
// ===============================
/* ==========================================
   RIFT COMPANION
   SCRIPT.JS
   PART 2 - UTILITY FUNCTIONS
========================================== */

// ===============================
// VALUE CLAMPING
// ===============================

function clamp(value, min, max){

    return Math.min(Math.max(value, min), max);

}


// ===============================
// NUMBER VALIDATION
// ===============================

function safeNumber(value, fallback = 0){

    const number = Number(value);

    return Number.isFinite(number)
        ? number
        : fallback;

}


// ===============================
// CALCULATE MAX FP
// ===============================

function calculateMaxFP(level){

    return 50 + (level * 5);

}


// ===============================
// GET LEVEL MULTIPLIER
// ===============================

function getLevelMultiplier(){

    return levelMultipliers[gameState.level] || 1.08;

}


// ===============================
// UPDATE STATUS DISPLAY
// ===============================

function updateStatus(){

    gameState.currentHP = clamp(
        gameState.currentHP,
        0,
        gameState.maxHP
    );

    gameState.currentFP = clamp(
        gameState.currentFP,
        0,
        gameState.maxFP
    );

    gameState.ultimateCharge = clamp(
        gameState.ultimateCharge,
        0,
        MAX_CHARGE
    );


    hpText.textContent =
        `${gameState.currentHP} / ${gameState.maxHP}`;


    fpText.textContent =
        `${Math.round(gameState.currentFP)} / ${gameState.maxFP}`;


    chargeText.textContent =
        `${gameState.ultimateCharge} / ${MAX_CHARGE}`;


    updateBars();

}


// ===============================
// UPDATE PROGRESS BARS
// ===============================

function updateBars(){

    let hpPercent = 0;
    let fpPercent = 0;


    if(gameState.maxHP > 0){

        hpPercent =
            (gameState.currentHP / gameState.maxHP) * 100;

    }


    if(gameState.maxFP > 0){

        fpPercent =
            (gameState.currentFP / gameState.maxFP) * 100;

    }


    const chargePercent =
        (gameState.ultimateCharge / MAX_CHARGE) * 100;



    hpBar.style.width =
        `${clamp(hpPercent,0,100)}%`;


    fpBar.style.width =
        `${clamp(fpPercent,0,100)}%`;


    chargeBar.style.width =
        `${clamp(chargePercent,0,100)}%`;

}


// ===============================
// ADD COMBAT LOG ENTRY
// ===============================

function addLog(message){

    const entry =
        document.createElement("div");

    entry.className = "logEntry";


    const time =
        document.createElement("span");

    time.className = "logTime";


    time.textContent =
        new Date().toLocaleTimeString();


    const text =
        document.createElement("span");

    text.className = "logText";


    text.textContent = message;


    entry.appendChild(time);

    entry.appendChild(text);


    combatLog.prepend(entry);

}


// ===============================
// GET DAMAGE TIER
// ===============================

function getDamageTier(roll){

    roll = safeNumber(roll);


    if(roll >= 1 && roll <= 4){

        return 80;

    }


    if(roll >= 5 && roll <= 16){

        return 100;

    }


    if(roll >= 17 && roll <= 19){

        return 120;

    }


    if(roll === 20){

        return 150;

    }


    return null;

}


// ===============================
// GET HEALING TIER
// ===============================

function getHealingTier(roll){

    return getDamageTier(roll);

}


// ===============================
// CHANGE ULTIMATE CHARGE
// ===============================

function addUltimateCharge(amount){

    gameState.ultimateCharge =
        clamp(
            gameState.ultimateCharge + amount,
            0,
            MAX_CHARGE
        );

}


// ===============================
// RESTORE FP
// ===============================

function restoreFP(percent){

    const amount =
        gameState.maxFP * percent;


    gameState.currentFP =
        clamp(
            gameState.currentFP + amount,
            0,
            gameState.maxFP
        );

}


// ===============================
// SPEND FP
// ===============================

function spendFP(percent){

    const cost =
        gameState.maxFP * percent;


    if(gameState.currentFP < cost){

        return false;

    }


    gameState.currentFP -= cost;


    return true;

}


// ===============================
// END OF PART 2
// Append Part 3 below this line.
// ===============================
/* ==========================================
   RIFT COMPANION
   SCRIPT.JS
   PART 3 - CHARACTER CREATION
   SAVE / LOAD SYSTEM
========================================== */

// ===============================
// CREATE CHARACTER
// ===============================

function createCharacter(){

    const level =
        safeNumber(playerLevel.value, 1);


    const hp =
        safeNumber(maxHPInput.value, 0);


    if(hp <= 0){

        addLog("Invalid Max HP. Character creation failed.");

        return;

    }


    gameState.level =
        clamp(level, 1, 20);


    gameState.maxHP =
        hp;


    gameState.currentHP =
        hp;


    gameState.maxFP =
        calculateMaxFP(gameState.level);


    gameState.currentFP =
        gameState.maxFP;


    gameState.ultimateCharge =
        0;


    updateStatus();

    saveGame();


    addLog(
        `Character created. Level ${gameState.level} with ${gameState.maxHP} HP.`
    );

}


// ===============================
// RESET CHARACTER
// ===============================

function resetCharacter(){

    gameState = {

        level: 1,

        maxHP: 0,
        currentHP: 0,

        maxFP: 55,
        currentFP: 55,

        ultimateCharge: 0

    };


    playerLevel.value = 1;

    maxHPInput.value = "";


    updateStatus();


    combatLog.innerHTML = "";


    localStorage.removeItem(STORAGE_KEY);


    addLog("Character data has been reset.");

}


// ===============================
// SAVE SYSTEM
// ===============================

function saveGame(){

    const saveData = {

        level: gameState.level,

        maxHP: gameState.maxHP,

        currentHP: gameState.currentHP,

        maxFP: gameState.maxFP,

        currentFP: gameState.currentFP,

        ultimateCharge: gameState.ultimateCharge

    };


    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(saveData)
    );

}


// ===============================
// LOAD SYSTEM
// ===============================

function loadGame(){

    const savedData =
        localStorage.getItem(STORAGE_KEY);


    if(!savedData){

        updateStatus();

        return;

    }


    try{

        const data =
            JSON.parse(savedData);


        gameState.level =
            clamp(
                safeNumber(data.level,1),
                1,
                20
            );


        gameState.maxHP =
            safeNumber(data.maxHP,0);


        gameState.currentHP =
            clamp(
                safeNumber(data.currentHP,0),
                0,
                gameState.maxHP
            );


        gameState.maxFP =
            calculateMaxFP(gameState.level);


        gameState.currentFP =
            clamp(
                safeNumber(data.currentFP,gameState.maxFP),
                0,
                gameState.maxFP
            );


        gameState.ultimateCharge =
            clamp(
                safeNumber(data.ultimateCharge,0),
                0,
                MAX_CHARGE
            );


        playerLevel.value =
            gameState.level;


        maxHPInput.value =
            gameState.maxHP;


        updateStatus();


        addLog("Saved character data loaded.");

    }

    catch(error){

        localStorage.removeItem(STORAGE_KEY);

        addLog("Save data corrupted. Resetting save.");

        updateStatus();

    }

}


// ===============================
// AUTO SAVE CURRENT STATE
// ===============================

function autoSave(){

    saveGame();

}


// ===============================
// END OF PART 3
// Append Part 4 below this line.
// ===============================
/* ==========================================
   RIFT COMPANION
   SCRIPT.JS
   PART 4 - DAMAGE SYSTEM
========================================== */

// ===============================
// CALCULATE DAMAGE
// ===============================

function calculateDamage(){

    const attackType =
        enemyAttackType.value;


    const roll =
        safeNumber(damageRoll.value, 0);


    const proficiency =
        clamp(
            safeNumber(proficiencyInput.value,0),
            0,
            3
        );


    const tier =
        getDamageTier(roll);


    if(!tier){

        addLog("Invalid damage roll. Use a d20 value from 1-20.");

        return 0;

    }


    const baseDamage =
        damageTable[attackType][tier];


    const multiplier =
        getLevelMultiplier();


    const finalDamage =
        Math.round(
            (baseDamage + proficiency) *
            multiplier
        );


    return finalDamage;

}


// ===============================
// APPLY DAMAGE
// ===============================

function applyDamage(){

    if(gameState.maxHP <= 0){

        addLog("Create a character before taking damage.");

        return;

    }


    const damage =
        calculateDamage();


    if(damage <= 0){

        return;

    }


    gameState.currentHP =
        clamp(
            gameState.currentHP - damage,
            0,
            gameState.maxHP
        );


    addUltimateCharge(
        DAMAGE_CHARGE_GAIN
    );


    updateStatus();

    saveGame();


    addLog(
        `${enemyAttackType.value} dealt ${damage} damage.`
    );


    if(gameState.currentHP === 0){

        addLog("Character has fallen.");

    }

}


// ===============================
// PREVIEW DAMAGE TEXT
// ===============================

function getDamageDescription(){

    const tier =
        getDamageTier(
            safeNumber(damageRoll.value,0)
        );


    if(!tier){

        return "Invalid roll";

    }


    const damage =
        calculateDamage();


    return `${tier}% tier damage: ${damage}`;

}


// ===============================
// END OF PART 4
// Append Part 5 below this line.
// ===============================
/* ==========================================
   RIFT COMPANION
   SCRIPT.JS
   PART 5 - HEALING SYSTEM
========================================== */

// ===============================
// CALCULATE HEALING
// ===============================

function calculateHealing(){

    const roll =
        safeNumber(healingRoll.value,0);


    const magic =
        safeNumber(magicModifier.value,0);


    const tier =
        getHealingTier(roll);


    if(!tier){

        addLog("Invalid healing roll. Use a d20 value from 1-20.");

        return 0;

    }


    const healPercent =
        healingTable[tier];


    const baseHealing =
        gameState.maxHP * healPercent;


    const skill =
        Math.max(
            safeNumber(skillTier.value,1),
            1
        );


    const finalHealing =
        Math.round(
            baseHealing +
            (magic * skill)
        );


    return finalHealing;

}


// ===============================
// APPLY HEALING
// ===============================

function applyHealing(){

    if(gameState.maxHP <= 0){

        addLog("Create a character before healing.");

        return;

    }


    const healing =
        calculateHealing();


    if(healing <= 0){

        return;

    }


    const previousHP =
        gameState.currentHP;


    gameState.currentHP =
        clamp(
            gameState.currentHP + healing,
            0,
            gameState.maxHP
        );


    const actualHealing =
        gameState.currentHP - previousHP;


    updateStatus();

    saveGame();


    addLog(
        `Healed ${actualHealing} HP.`
    );


    if(actualHealing < healing){

        addLog(
            "Healing exceeded maximum HP and was reduced."
        );

    }

}


// ===============================
// GET HEAL DESCRIPTION
// ===============================

function getHealingDescription(){

    const tier =
        getHealingTier(
            safeNumber(healingRoll.value,0)
        );


    if(!tier){

        return "Invalid roll";

    }


    const healing =
        calculateHealing();


    return `${tier}% healing tier: ${healing} HP`;

}


// ===============================
// END OF PART 5
// Append Part 6 below this line.
// ===============================
/* ==========================================
   RIFT COMPANION
   SCRIPT.JS
   PART 6 - PLAYER ACTIONS
   FP SYSTEM
========================================== */

// ===============================
// BASIC ATTACK
// ===============================

function useBasicAttack(){

    if(gameState.maxHP <= 0){

        addLog("Create a character before acting.");

        return;

    }


    restoreFP(BASIC_FP_RECOVERY);


    addUltimateCharge(
        BASIC_CHARGE_GAIN
    );


    updateStatus();

    saveGame();


    addLog(
        "Basic Attack used. Restored 4% FP and gained 10 Ultimate Charge."
    );

}


// ===============================
// HEAVY ATTACK
// ===============================

function useHeavyAttack(){

    if(gameState.maxHP <= 0){

        addLog("Create a character before acting.");

        return;

    }


    restoreFP(HEAVY_FP_RECOVERY);


    addUltimateCharge(
        HEAVY_CHARGE_GAIN
    );


    updateStatus();

    saveGame();


    addLog(
        "Heavy Attack used. Restored 4% FP and gained 10 Ultimate Charge."
    );

}


// ===============================
// CORE SKILL
// ===============================

function useCoreSkill(){

    if(gameState.maxHP <= 0){

        addLog("Create a character before acting.");

        return;

    }


    const success =
        spendFP(CORE_SKILL_COST);


    if(!success){

        addLog(
            "Not enough FP to use Core Skill."
        );

        return;

    }


    addUltimateCharge(
        CORE_CHARGE_GAIN
    );


    updateStatus();

    saveGame();


    addLog(
        "Core Skill used. Spent 16% FP and gained 15 Ultimate Charge."
    );

}


// ===============================
// RECOVER FP AFTER ACTION
// ===============================

function getCurrentFPPercent(){

    if(gameState.maxFP <= 0){

        return 0;

    }


    return (
        gameState.currentFP /
        gameState.maxFP
    ) * 100;

}


// ===============================
// END OF PART 6
// Append Part 7 below this line.
// ===============================
/* ==========================================
   RIFT COMPANION
   SCRIPT.JS
   PART 7 - ULTIMATE SYSTEM
========================================== */

// ===============================
// USE ULTIMATE
// ===============================

function useUltimate(){

    if(gameState.maxHP <= 0){

        addLog("Create a character before acting.");

        return;

    }


    if(gameState.ultimateCharge < MAX_CHARGE){

        addLog(
            "Ultimate is not fully charged."
        );

        return;

    }


    const success =
        spendFP(ULTIMATE_COST);


    if(!success){

        addLog(
            "Not enough FP to use Ultimate."
        );

        return;

    }


    gameState.ultimateCharge =
        ULTIMATE_RESET;


    updateStatus();

    saveGame();


    addLog(
        "Ultimate used. Spent 45% FP and Ultimate Charge reset to 20."
    );

}


// ===============================
// CHECK ULTIMATE STATUS
// ===============================

function canUseUltimate(){

    return (
        gameState.ultimateCharge === MAX_CHARGE &&
        gameState.currentFP >=
        (gameState.maxFP * ULTIMATE_COST)
    );

}


// ===============================
// UPDATE ULTIMATE BUTTON
// ===============================

function updateUltimateButton(){

    if(canUseUltimate()){

        ultimateBtn.disabled = false;

    }

    else{

        ultimateBtn.disabled = true;

    }

}


// ===============================
// OVERRIDE STATUS UPDATE SUPPORT
// ===============================

const originalUpdateStatus =
    updateStatus;


updateStatus = function(){

    originalUpdateStatus();

    updateUltimateButton();

};


// ===============================
// END OF PART 7
// Append Part 8 below this line.
// ===============================
/* ==========================================
   RIFT COMPANION
   SCRIPT.JS
   PART 8 - EVENT LISTENERS
   INITIALIZATION
========================================== */

// ===============================
// CHARACTER EVENTS
// ===============================

createCharacterBtn.addEventListener(
    "click",
    createCharacter
);


resetCharacterBtn.addEventListener(
    "click",
    resetCharacter
);


// ===============================
// DAMAGE EVENTS
// ===============================

applyDamageBtn.addEventListener(
    "click",
    applyDamage
);


// ===============================
// HEALING EVENTS
// ===============================

applyHealingBtn.addEventListener(
    "click",
    applyHealing
);


// ===============================
// PLAYER ACTION EVENTS
// ===============================

basicAttackBtn.addEventListener(
    "click",
    useBasicAttack
);


heavyAttackBtn.addEventListener(
    "click",
    useHeavyAttack
);


coreSkillBtn.addEventListener(
    "click",
    useCoreSkill
);


ultimateBtn.addEventListener(
    "click",
    useUltimate
);


// ===============================
// CLEAR LOG
// ===============================

clearLogBtn.addEventListener(
    "click",
    function(){

        combatLog.innerHTML = "";

        addLog(
            "Combat log cleared."
        );

    }
);


// ===============================
// LEVEL CHANGE
// ===============================

playerLevel.addEventListener(
    "change",
    function(){

        const newLevel =
            clamp(
                safeNumber(
                    playerLevel.value,
                    1
                ),
                1,
                20
            );


        gameState.level =
            newLevel;


        gameState.maxFP =
            calculateMaxFP(newLevel);


        gameState.currentFP =
            clamp(
                gameState.currentFP,
                0,
                gameState.maxFP
            );


        updateStatus();

        saveGame();


        addLog(
            `Level updated to ${newLevel}. Max FP recalculated.`
        );

    }
);


// ===============================
// AUTO SAVE BEFORE CLOSING
// ===============================

window.addEventListener(
    "beforeunload",
    function(){

        saveGame();

    }
);


// ===============================
// INITIAL STARTUP
// ===============================

loadGame();

updateStatus();
if ("serviceWorker" in navigator) {

    navigator.serviceWorker.register("service-worker.js")
        .then(() => {
            console.log("Service Worker registered.");
        })
        .catch(error => {
            console.error("Service Worker registration failed:", error);
        });

}