(function(){
"use strict";

var DB_URL = "https://judah-games-jheck-default-rtdb.firebaseio.com/logs_8f3k9a2m.json";
var PENDING_KEY = "judah-pending-logs-v1";
var LOCAL_KEY = "judah-local-logs-v1";

var active = null;

function localDateStr(d){
  var y = d.getFullYear();
  var m = String(d.getMonth() + 1).padStart(2, "0");
  var day = String(d.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + day;
}

function readArr(key){
  try {
    var v = JSON.parse(localStorage.getItem(key));
    return Array.isArray(v) ? v : [];
  } catch(e){ return []; }
}
function writeArr(key, arr){
  try { localStorage.setItem(key, JSON.stringify(arr)); } catch(e){}
}

function flushPending(){
  var pending = readArr(PENDING_KEY);
  if(!pending.length) return;
  if(typeof fetch !== "function") return;
  var remaining = [];
  var idx = 0;
  function sendNext(){
    if(idx >= pending.length){
      writeArr(PENDING_KEY, remaining);
      return;
    }
    var item = pending[idx++];
    fetch(DB_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item)
    }).then(function(r){
      if(!r.ok) remaining.push(item);
      sendNext();
    }).catch(function(){
      remaining.push(item);
      for(var k=idx; k<pending.length; k++) remaining.push(pending[k]);
      writeArr(PENDING_KEY, remaining);
    });
  }
  sendNext();
}

window.judahTrackStart = function(game, levelNum, levelName){
  active = {
    game: game,
    levelNum: levelNum,
    levelName: levelName,
    startedAt: Date.now()
  };
};

window.judahTrackFinish = function(score, correctCount, totalCount){
  if(!active) return;
  var now = new Date();
  var sec = Math.max(5, Math.min(3600, Math.round((now.getTime() - active.startedAt) / 1000)));
  var entry = {
    id: now.getTime() + "-" + Math.random().toString(36).slice(2,7),
    ts: now.getTime(),
    date: localDateStr(now),
    game: active.game,
    levelNum: active.levelNum,
    levelName: active.levelName,
    score: score,
    correct: correctCount,
    total: totalCount,
    seconds: sec
  };
  active = null;

  var local = readArr(LOCAL_KEY);
  local.push(entry);
  if(local.length > 500) local = local.slice(-500);
  writeArr(LOCAL_KEY, local);

  var pending = readArr(PENDING_KEY);
  pending.push(entry);
  writeArr(PENDING_KEY, pending);

  flushPending();
};

window.addEventListener("online", flushPending);
if(document.readyState === "loading"){
  document.addEventListener("DOMContentLoaded", flushPending);
}else{
  flushPending();
}
})();
