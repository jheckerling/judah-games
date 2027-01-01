(function(){
"use strict";

var LOGS_URL = "https://judah-games-jheck-default-rtdb.firebaseio.com/logs_8f3k9a2m.json";
var DEALS_URL = "https://judah-games-jheck-default-rtdb.firebaseio.com/deals_8f3k9a2m";
var GAME_GOAL_SEC = 1800; /* 30 minutes */

function localDateStr(d){
  return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
}
function parseNoon(ds){
  var p = ds.split("-");
  return new Date(parseInt(p[0],10), parseInt(p[1],10)-1, parseInt(p[2],10), 12, 0, 0);
}
function addDays(ds, n){
  var d = parseNoon(ds);
  d.setDate(d.getDate() + n);
  return localDateStr(d);
}
function isWeekday(ds){
  var day = parseNoon(ds).getDay();
  return day >= 1 && day <= 5;
}

function readLocalLogs(){
  try {
    var v = JSON.parse(localStorage.getItem("judah-local-logs-v1"));
    return Array.isArray(v) ? v : [];
  } catch(e){ return []; }
}

function fetchAll(){
  return Promise.all([
    fetch(DEALS_URL + ".json?t=" + Date.now()).then(function(r){ return r.json(); }).catch(function(){ return {}; }),
    fetch(LOGS_URL + "?t=" + Date.now()).then(function(r){ return r.json(); }).catch(function(){ return {}; })
  ]).then(function(res){
    var deals = (res[0] && typeof res[0] === "object") ? res[0] : {};
    var logsObj = (res[1] && typeof res[1] === "object") ? res[1] : {};
    var seenIds = {};
    var logs = [];
    Object.keys(logsObj).forEach(function(k){
      var it = logsObj[k];
      if(it && it.date){
        if(it.id) seenIds[it.id] = true;
        logs.push(it);
      }
    });
    readLocalLogs().forEach(function(it){
      if(it && it.date && (!it.id || !seenIds[it.id])) logs.push(it);
    });
    return { deals: deals, logs: logs };
  });
}

function setDayFlag(kind, dateStr, val){
  /* kind: 'meds' or 'hw' */
  var url = DEALS_URL + "/" + kind + "/" + encodeURIComponent(dateStr) + ".json";
  if(val){
    return fetch(url, { method:"PUT", headers:{"Content-Type":"application/json"}, body:"true" });
  }
  return fetch(url, { method:"DELETE" });
}

function addSpend(amount, note){
  var now = new Date();
  var entry = {
    ts: now.getTime(),
    date: localDateStr(now),
    amount: Number(amount),
    note: String(note || "").trim()
  };
  return fetch(DEALS_URL + "/spends.json", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(entry)
  });
}

function deleteSpend(id){
  return fetch(DEALS_URL + "/spends/" + encodeURIComponent(id) + ".json", { method:"DELETE" });
}

function compute(deals, logs){
  var today = localDateStr(new Date());
  var meds = (deals && deals.meds) || {};
  var hw = (deals && deals.hw) || {};
  var spendsObj = (deals && deals.spends) || {};

  var gameSecByDay = {};
  for(var i=0;i<logs.length;i++){
    var l = logs[i];
    if(l && l.date){
      gameSecByDay[l.date] = (gameSecByDay[l.date] || 0) + (l.seconds || 0);
    }
  }

  var allDates = Object.keys(meds).concat(Object.keys(hw)).concat(Object.keys(gameSecByDay));
  allDates.sort();
  var start = allDates.length ? allDates[0] : today;
  if(start > today) start = today;

  var medStreak = 0, medCycles = 0, earnedMeds = 0;
  var hwStreak = 0, hwCycles = 0, earnedHw = 0;

  var cur = start;
  var guard = 0;
  while(cur <= today && guard < 2000){
    guard++;
    /* Medicine */
    if(meds[cur]){
      medStreak++;
      if(medStreak >= 14){
        earnedMeds += 25;
        medCycles++;
        medStreak = 0;
      }
    }else if(cur < today){
      medStreak = 0;
    }

    /* Homework (manual OR >=30m games) */
    var hwDone = !!(hw[cur] || (gameSecByDay[cur] || 0) >= GAME_GOAL_SEC);
    if(hwDone){
      hwStreak++;
      if(hwStreak >= 5){
        earnedHw += 16;
        hwCycles++;
        hwStreak = 0;
      }
    }else if(cur < today && isWeekday(cur)){
      hwStreak = 0;
    }

    cur = addDays(cur, 1);
  }

  var spends = [];
  var totalSpent = 0;
  Object.keys(spendsObj).forEach(function(k){
    var s = spendsObj[k];
    if(s && typeof s.amount === "number"){
      totalSpent += s.amount;
      spends.push({ id:k, ts:s.ts||0, date:s.date||"", amount:s.amount, note:s.note||"" });
    }
  });
  spends.sort(function(a,b){ return b.ts - a.ts; });

  var hwPot = hwStreak === 0 ? 0 : Math.pow(2, hwStreak - 1);
  var totalEarned = earnedMeds + earnedHw;
  var balance = totalEarned - totalSpent;

  var recentDays = [];
  for(var d=0; d<7; d++){
    var ds = addDays(today, -d);
    var gSec = gameSecByDay[ds] || 0;
    recentDays.push({
      date: ds,
      weekday: isWeekday(ds),
      med: !!meds[ds],
      hwManual: !!hw[ds],
      gameSec: gSec,
      hwAuto: gSec >= GAME_GOAL_SEC,
      hwDone: !!(hw[ds] || gSec >= GAME_GOAL_SEC)
    });
  }

  return {
    today: today,
    medStreak: medStreak,
    medCycles: medCycles,
    earnedMeds: earnedMeds,
    hwStreak: hwStreak,
    hwPot: hwPot,
    hwCycles: hwCycles,
    earnedHw: earnedHw,
    totalEarned: totalEarned,
    totalSpent: totalSpent,
    balance: balance,
    todayMed: !!meds[today],
    todayHwManual: !!hw[today],
    todayGameSec: gameSecByDay[today] || 0,
    todayHwDone: !!(hw[today] || (gameSecByDay[today] || 0) >= GAME_GOAL_SEC),
    recentDays: recentDays,
    spends: spends
  };
}

window.JudahDeals = {
  GAME_GOAL_SEC: GAME_GOAL_SEC,
  localDateStr: localDateStr,
  fetchAll: fetchAll,
  compute: compute,
  setDayFlag: setDayFlag,
  addSpend: addSpend,
  deleteSpend: deleteSpend
};
})();
