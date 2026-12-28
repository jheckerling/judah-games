/* Judah's Games — 10/10 sports celebration.
   window.sportsCelebrationHTML() returns a self-contained SVG + CSS keyframe
   animation (one of 5 random sports scenes). No external assets; works offline.
   All animated SVG groups rotate/translate around their local 0,0 so they work
   reliably in iPad Safari. Every scene loops on the same 3s clock. */
(function(){
"use strict";

var D = 3;          // master loop length (seconds)
var uid = 0;

/* ---------- tiny helpers ---------- */
var TF = { i:'ease-in', o:'ease-out', s:'ease-in-out', l:'linear', b:'cubic-bezier(.2,.8,.3,1.25)' };

function an(name, tf, dur, delay){
  return ' style="animation:' + name + ' ' + (dur || D) + 's ' + (tf || 'ease-in-out')
    + (delay ? ' ' + delay + 's' : '') + ' infinite"';
}
function anim(v){ if(!v) return ''; return typeof v === 'string' ? an(v) : an.apply(null, v); }
function G(st, inner){ return st ? '<g' + st + '>' + inner + '</g>' : inner; }
function dk(h){
  var n = parseInt(h.slice(1), 16);
  var r = ((n >> 16) * 0.72) | 0, g = (((n >> 8) & 255) * 0.72) | 0, b = ((n & 255) * 0.72) | 0;
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
function kt(p){
  var m = /^([\d.|]+)([a-z]?)$/.exec(p);
  return [m[1].split('|').join('%,') + '%', m[2] ? ';animation-timing-function:' + TF[m[2]] : ''];
}
/* rotation keyframes: "0:-30 9i:25 ..." -> pct[timing]:deg */
function rk(name, spec){
  return '@keyframes ' + name + '{' + spec.trim().split(/\s+/).map(function(it){
    var a = it.split(':'), t = kt(a[0]);
    return t[0] + '{transform:rotate(' + a[1] + 'deg)' + t[1] + '}';
  }).join('') + '}';
}
/* transform keyframes: "pct[timing]:x,y[,rot[,opacity[,sx[,sy]]]]"  ('_' = default) */
function tk(name, spec){
  return '@keyframes ' + name + '{' + spec.trim().split(/\s+/).map(function(it){
    var a = it.split(':'), t = kt(a[0]), v = a[1].split(',');
    function d(i, def){ return (v[i] === undefined || v[i] === '_' || v[i] === '') ? def : v[i]; }
    var sx = d(4, 1), sy = d(5, Math.abs(parseFloat(sx)));
    var op = d(3, null);
    return t[0] + '{transform:translate(' + d(0,0) + 'px,' + d(1,0) + 'px) rotate(' + d(2,0) + 'deg) scale(' + sx + ',' + sy + ')'
      + (op !== null ? ';opacity:' + op : '') + t[1] + '}';
  }).join('') + '}';
}
/* opacity keyframes: "0:1 86:1 88:0" */
function ok(name, spec){
  return '@keyframes ' + name + '{' + spec.trim().split(/\s+/).map(function(it){
    var a = it.split(':'), t = kt(a[0]);
    return t[0] + '{opacity:' + a[1] + t[1] + '}';
  }).join('') + '}';
}
/* radial confetti burst keyframes starting at pct s (s <= 66) */
function burstCSS(k, s){
  var e1 = s + 12, e2 = Math.min(s + 30, 95), e3 = Math.min(s + 42, 99), out = '';
  [['a', 26], ['b', 40], ['c', 56]].forEach(function(v){
    out += '@keyframes ' + k + v[0] + '{0%,' + s + '%{transform:translate(0,0) scale(.1);opacity:0}'
      + (s + 1) + '%{opacity:1}'
      + e1 + '%{transform:translate(0,-' + v[1] + 'px) scale(1);opacity:1}'
      + e2 + '%{transform:translate(0,-' + (v[1] + 6) + 'px) scale(1);opacity:1}'
      + e3 + '%,100%{transform:translate(0,-' + (v[1] + 8) + 'px) scale(.5);opacity:0}}';
  });
  out += '@keyframes ' + k + 'G{0%,' + (s + 8) + '%{transform:translate(0,0)}' + e3 + '%,100%{transform:translate(0,34px)}}';
  return out;
}
/* pop-in text keyframes, visible s..e */
function popCSS(name, s, e){
  return '@keyframes ' + name + '{0%,' + s + '%{transform:scale(0) rotate(-12deg);opacity:0}'
    + (s + 4) + '%{transform:scale(1.25) rotate(5deg);opacity:1}'
    + (s + 8) + '%{transform:scale(.95) rotate(-3deg);opacity:1}'
    + (s + 12) + '%{transform:scale(1.05) rotate(0deg);opacity:1}'
    + (e - 3) + '%{transform:scale(1) rotate(0deg);opacity:1}'
    + e + '%,100%{transform:scale(.4) rotate(0deg);opacity:0}}';
}

/* ---------- shared drawing pieces ---------- */
var CONF = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93', '#ff7aa2', '#ffffff', '#00e5ff'];
var SKINS = ['#f6d2b5', '#f2c09a', '#d9a074', '#a8724a', '#7a4b2a'];
var SHIRTS = ['#e63946', '#ffd23f', '#3a86ff', '#ffffff', '#06d6a0', '#ff7aa2', '#8338ec', '#fb8500'];
var FONT = 'Arial Black,Arial,Helvetica,sans-serif';
var SPARK = 'M0 -6 Q.9 -.9 6 0 Q.9 .9 0 6 Q-.9 .9 -6 0 Q-.9 -.9 0 -6Z';

function piece(c, i){
  var t = i % 4;
  if(t === 0) return '<rect x="-1.8" y="-3.4" width="3.6" height="6.8" rx=".8" fill="' + c + '"/>';
  if(t === 1) return '<circle r="2.4" fill="' + c + '"/>';
  if(t === 2) return '<path d="M0 -4 L1.2 -1.2 L4 0 L1.2 1.2 L0 4 L-1.2 1.2 L-4 0 L-1.2 -1.2Z" fill="' + c + '"/>';
  return '<rect x="-3" y="-1.2" width="6" height="2.4" rx="1" fill="' + c + '"/>';
}
function burst(x, y, n, k, cols, a0, a1, snow){
  var s = '<g transform="translate(' + x + ' ' + y + ')"><g' + an(k + 'G', 'ease-in') + '>';
  var full = (a1 - a0) >= 360;
  for(var i = 0; i < n; i++){
    var f = n > 1 ? i / (full ? n : n - 1) : 0.5;
    var ang = (a0 + (a1 - a0) * f + (Math.random() * 10 - 5)).toFixed(1);
    var c = cols[i % cols.length];
    var sh = snow ? '<circle r="' + (1.6 + (i % 3) * 0.8) + '" fill="' + c + '"/>'
      : '<g' + an('celSpin', 'linear', (0.5 + (i % 4) * 0.15).toFixed(2)) + '>' + piece(c, i) + '</g>';
    s += '<g transform="rotate(' + ang + ')"><g' + an(k + 'abc'.charAt(i % 3), 'cubic-bezier(.15,.8,.3,1)') + '>' + sh + '</g></g>';
  }
  return s + '</g></g>';
}
function rain(n, cols, snow){
  var s = '';
  for(var i = 0; i < n; i++){
    var x = Math.round(-60 + Math.random() * 520);
    var d = (snow ? 3.5 + Math.random() * 2.5 : 2.2 + Math.random() * 1.4).toFixed(2);
    var dl = (-Math.random() * 4).toFixed(2);
    var sh = snow ? '<circle r="' + (1 + Math.random() * 1.4).toFixed(1) + '" fill="#fff" opacity=".9"/>'
      : '<g' + an('celSpin', 'linear', (0.6 + Math.random() * 0.6).toFixed(2)) + '>' + piece(cols[i % cols.length], i) + '</g>';
    s += '<g transform="translate(' + x + ' 0)"><g' + an(i % 2 ? 'celFallA' : 'celFallB', 'linear', d, dl) + '>' + sh + '</g></g>';
  }
  return s;
}
function twinkles(pts, col){
  return pts.map(function(p, i){
    return '<g transform="translate(' + p[0] + ' ' + p[1] + ') scale(' + (p[2] || 1) + ')"><g'
      + an('celTw', 'ease-in-out', 1.6, (-i * 0.37).toFixed(2)) + '><path d="' + SPARK + '" fill="' + (col || '#fff7b0') + '"/></g></g>';
  }).join('');
}
function crowd(x0, x1, ys, step, shirts){
  var out = '';
  ys.forEach(function(y, ri){
    var gr = ['', '', ''], i = 0;
    for(var x = x0 + (ri % 2) * step / 2; x <= x1; x += step, i++){
      var k = (i + ri) % 3, sh = shirts[(i * 7 + ri * 3) % shirts.length], sk = SKINS[(i * 3 + ri) % SKINS.length];
      var p = '<path d="M' + (x - 4.2) + ' ' + (y + 9) + ' Q' + x + ' ' + (y + 0.5) + ' ' + (x + 4.2) + ' ' + (y + 9) + 'Z" fill="' + sh + '"/>'
        + '<circle cx="' + x + '" cy="' + y + '" r="3" fill="' + sk + '"/>';
      if((i + ri * 2) % 6 === 0){
        p += '<path d="M' + (x - 3) + ' ' + (y + 4) + ' L' + (x - 6) + ' ' + (y - 5) + ' M' + (x + 3) + ' ' + (y + 4) + ' L' + (x + 6) + ' ' + (y - 5)
          + '" stroke="' + sh + '" stroke-width="1.8" stroke-linecap="round"/>';
      }
      gr[k] += p;
    }
    gr.forEach(function(g, k){ out += '<g' + an('celBob', 'ease-in-out', 0.6, (-k * 0.2).toFixed(1)) + '>' + g + '</g>'; });
  });
  return out;
}
function tower(x, y, u){
  return '<rect x="' + (x - 1.5) + '" y="' + (y + 8) + '" width="3" height="44" fill="#5d6d7e"/>'
    + '<circle cx="' + x + '" cy="' + (y + 4) + '" r="22" fill="url(#' + u + 'glow)"' + an('celGlow', 'ease-in-out', 2) + '/>'
    + '<rect x="' + (x - 12) + '" y="' + (y - 1) + '" width="24" height="10" rx="2" fill="#34495e"/>'
    + [-7, 0, 7].map(function(d){ return '<circle cx="' + (x + d) + '" cy="' + (y + 4) + '" r="2.6" fill="#fffde7"/>'; }).join('');
}
function defs(u, c1, c2, y2){
  return '<defs><linearGradient id="' + u + 'sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="' + y2 + '">'
    + '<stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient>'
    + '<radialGradient id="' + u + 'glow"><stop offset="0" stop-color="#fffbe0" stop-opacity=".9"/>'
    + '<stop offset="1" stop-color="#fffbe0" stop-opacity="0"/></radialGradient></defs>'
    + '<rect x="-400" y="-300" width="1200" height="' + (340 + y2) + '" fill="url(#' + u + 'sky)"/>';
}
function pop(x, y, txt, size, fill, name){
  return '<g transform="translate(' + x + ' ' + y + ')"><g' + an(name, 'linear') + '><text y="' + (size * 0.36).toFixed(1)
    + '" text-anchor="middle" font-size="' + size + '" font-weight="900" font-family="' + FONT + '" fill="' + fill
    + '" stroke="#2b2540" stroke-width="3" stroke-linejoin="round" paint-order="stroke">' + txt + '</text></g></g>';
}
function starburst(r1, r2, n, fill){
  var p = '';
  for(var i = 0; i < n * 2; i++){
    var r = i % 2 ? r2 : r1, a = Math.PI * i / n;
    p += (i ? 'L' : 'M') + (Math.sin(a) * r).toFixed(1) + ' ' + (-Math.cos(a) * r).toFixed(1) + ' ';
  }
  return '<path d="' + p + 'Z" fill="' + fill + '" stroke="#2b2540" stroke-width="1.2" stroke-linejoin="round"/>';
}
function seg(l, w, c){
  return '<line x1="0" y1="0" x2="0" y2="' + l + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/>';
}

/* ---------- articulated kid athlete ----------
   Origin = hip. Faces +x. Limbs hang down at 0deg; negative rotation swings
   a limb forward. Every joint is a nested group so poses chain naturally. */
function player(o){
  var a = o.a || {}, r = o.r || {};
  var sk = o.skin || '#f2c09a', je = o.jersey || '#e63946', sh = o.shorts || dk(je), shoe = o.shoe || '#2b2540';
  var thigh = o.thigh, shin = o.shin || sk;
  function J(k, inner){ return '<g transform="rotate(' + (r[k] || 0) + ')">' + G(anim(a[k]), inner) + '</g>'; }
  function arm(sd){
    var b = sd === 'B', s1 = b ? dk(sk) : sk, j1 = b ? dk(je) : je;
    var low = o.longSleeve ? j1 : s1;
    var hc = o.glove ? (b ? dk(o.glove) : o.glove) : s1;
    var up = o.longSleeve ? seg(10, 4.8, j1) : seg(10, 4.2, s1) + seg(4.5, 5.6, j1);
    return '<g transform="translate(' + (b ? -1.2 : 1.2) + ' -20)">' + J('a' + sd + 'u', up
      + '<g transform="translate(0 10)">' + J('a' + sd + 'l', seg(9, 4, low)
      + '<g transform="translate(0 9)">' + (o['hand' + sd] || '') + '<circle r="' + (o.glove ? 3.4 : 2.5) + '" fill="' + hc + '"/>'
      + (o['hand' + sd + 'Top'] || '') + '</g>') + '</g>') + '</g>';
  }
  function leg(sd){
    var b = sd === 'B', s1 = b ? dk(sk) : sk;
    var th = thigh ? (b ? dk(thigh) : thigh) : s1, shc = b ? dk(sh) : sh, sn = b ? dk(shin) : shin, so = b ? dk(shoe) : shoe;
    var up = seg(12, 5.2, th) + (thigh ? '' : seg(o.longShorts ? 8 : 5.5, o.longShorts ? 7.4 : 6.4, shc));
    var foot = o['foot' + sd] || '<rect x="-2.6" y="-2.2" width="9" height="4.6" rx="2.3" fill="' + so + '"/>';
    return '<g transform="translate(' + (b ? -1.4 : 1.4) + ' 0)">' + J('l' + sd + 'u', up
      + '<g transform="translate(0 12)">' + J('l' + sd + 'l', seg(13, 4.6, sn) + '<g transform="translate(0 13)">' + foot + '</g>') + '</g>') + '</g>';
  }
  var tw = o.pads ? 9.4 : 7.2;
  var torso = '<path d="M-5.6 1 L-' + tw + ' -18 Q0 -24 ' + tw + ' -18 L5.6 1 Z" fill="' + je + '"/>'
    + (thigh ? '<rect x="-6" y="-2" width="12" height="4" rx="1.5" fill="' + (o.belt || dk(thigh)) + '"/>'
             : '<path d="M-6.2 -3 H6.2 L6.8 3 Q0 4.6 -6.8 3 Z" fill="' + sh + '"/>')
    + (o.bib ? '<rect x="-4.6" y="-15.5" width="9.2" height="10" rx="1.5" fill="#fff"/>' : '')
    + (o.num ? '<text x="0.5" y="-7.6" text-anchor="middle" font-size="6.6" font-weight="900" font-family="Arial,Helvetica,sans-serif" fill="'
      + (o.numC || '#fff') + '">' + o.num + '</text>' : '');
  var hd = o.hair || '#4a2c17', gc = o.gear || '#1d3557', H = o.head || 'hair', back = '', front = '';
  if(H === 'hair' || H === 'band') back = '<path d="M-8.9 1.5 A8.9 8.9 0 0 1 8 -4.6 Q3 -6.8 -0.8 -4.2 Q-3.2 -1.5 -4.2 2.2 Z" fill="' + hd + '"/>';
  if(H === 'band') back += '<path d="M-8.7 -2.8 L8.4 -5.2 L8.8 -2.6 L-8.4 -0.2Z" fill="' + gc + '"/>';
  if(H === 'helmet'){
    back = '<path d="M-9.6 4 A9.8 9.8 0 0 1 8.9 -4.8 L4.6 -3.6 Q2.2 0.5 3 6 Z" fill="' + gc + '"/>'
      + '<path d="M-5 -8.5 Q0 -11.6 5.6 -8" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="-2.6" cy="1.4" r="1.6" fill="' + dk(gc) + '"/>';
    front = '<path d="M4.8 -1.6 H11 M4.4 2.4 H11 M11 -2.6 V5 M8 -1.6 V4" fill="none" stroke="#cfd8dc" stroke-width="1.3" stroke-linecap="round"/>';
  }
  if(H === 'ski'){
    back = '<path d="M-9.4 1.5 A9.4 9.4 0 0 1 9 -3.4 L2 -3 Q-2 -1 -3 2.5Z" fill="' + gc + '"/>';
    front = '<path d="M-8.4 -2.2 L2 -2.8" stroke="#2b2540" stroke-width="1.6"/><rect x="1" y="-5" width="8.8" height="4.8" rx="2.2" fill="#ffb627" stroke="#2b2540" stroke-width="1"/>'
      + '<path d="M3 -3.8 L5 -3.8" stroke="#fff" stroke-width="1" stroke-linecap="round"/>';
  }
  if(H === 'bat' || H === 'cap'){
    back = '<path d="M-9 2 A9.1 9.1 0 0 1 8.8 -3.2 L-1 -2.4 Z" fill="' + gc + '"/>' + (H === 'bat' ? '<circle cx="-2" cy="0.6" r="3.6" fill="' + gc + '"/>' : '');
    front = '<path d="M6.5 -4.6 Q12.5 -5 13.5 -2.4 L6.8 -2.4 Z" fill="' + dk(gc) + '"/>';
  }
  var face = '<circle cx="4.1" cy="-0.8" r="1.25" fill="#2b2540"/><path d="M2.6 3 Q5.2 5.2 7.4 2.4" fill="none" stroke="#2b2540" stroke-width="1.2" stroke-linecap="round"/>'
    + '<circle cx="2.4" cy="2" r="1.6" fill="#ff7b7b" opacity=".45"/>';
  var head = '<g transform="translate(0 -31)"><circle r="8.6" fill="' + sk + '"/><circle cx="-1.6" cy="1" r="1.9" fill="' + dk(sk) + '"/>' + back + face + front + '</g>';
  var upper = '<g transform="rotate(' + (r.torso || 0) + ')">' + G(anim(a.torso), arm('B') + '<rect x="-2" y="-25" width="4" height="6" fill="' + dk(sk) + '"/>'
    + torso + (o.torsoMid || '') + head + arm('F')) + '</g>';
  var inner = (o.under || '') + '<g transform="translate(0 ' + (o.hipY || 0) + ')">' + G(anim(a.hip), leg('B') + upper + leg('F')) + '</g>' + (o.over || '');
  var tr = 'translate(' + o.x + ' ' + o.y + ')' + (o.s && o.s !== 1 ? ' scale(' + o.s + ')' : '') + (o.flip ? ' scale(-1 1)' : '');
  return '<g transform="' + tr + '">' + G(anim(a.body), inner) + '</g>';
}

/* ============ SCENE 1 — SOCCER ============ */
var CSS_SOCCER = [
  tk('scKBody', '0:-26,0 9:-15,-3 18:-5,0 24:-1,-2 30:4,0 54o:6,0 61i:6,-16 67o:6,0 73i:6,-16 79:6,0 90:6,0,0,1 93:6,0,0,0 96:-26,0,0,0 100:-26,0,0,1'),
  rk('scKT', '0:8 18:6 23:-10 28:12 40:6 50:0 90:0 100:8'),
  rk('scKLFu', '0:-30 9:25 18:-20 23:40 28:-55 34:-75 42:-30 50:0 54:0 61:-35 67:0 73:-35 79:0 90:0 100:-30'),
  rk('scKLFl', '0:40 9:15 18:45 23:95 28:25 34:5 42:10 50:0 54:0 61:60 67:0 73:60 79:0 90:0 100:40'),
  rk('scKLBu', '0:25 9:-30 18:20 23:0 28:8 34:10 50:0 54:0 61:20 67:0 73:20 79:0 100:25'),
  rk('scKLBl', '0:15 9:50 18:15 23:20 28:15 50:0 61:45 67:0 73:45 79:0 100:15'),
  rk('scKAFu', '0:25 9:-30 18:25 23:45 28:-40 40:-20 50:0 54:-120 58:-170 90:-170 100:25'),
  rk('scKAFl', '0:-40 28:-30 50:-20 58:-5 90:-5 100:-40'),
  rk('scKABu', '0:-30 9:30 18:-30 23:-60 28:50 40:20 50:0 54:-120 58:-160 90:-160 100:-30'),
  tk('scGBody', '0:0,0 8:0,-3 16:0,0 24:0,-3 30s:0,0 38o:8,-8,40 46:18,6,80 54:20,17,88 86:20,17,88,1 91:20,17,88,0 96:0,0,0,0 100:0,0,0,1'),
  rk('scGT', '0:15 30:15 38:5 46:0 90:0 96:15 100:15'),
  rk('scGAFu', '0:-70 30:-70 38:-150 46:-175 90:-175 96:-70 100:-70'),
  rk('scGABu', '0:-55 30:-55 38:-140 46:-165 90:-165 96:-55 100:-55'),
  rk('scGLFu', '0:-25 30:-25 38:-10 46:0 90:0 96:-25 100:-25'),
  rk('scGLFl', '0:35 30:35 38:10 46:5 90:5 96:35 100:35'),
  rk('scGLBu', '0:20 30:20 38:10 46:5 90:5 96:20 100:20'),
  rk('scGLBl', '0:25 30:25 38:10 46:0 90:0 96:25 100:25'),
  ok('scBO', '0:1 86:1 88.5:0 96:0 100:1'),
  tk('scBX', '0|27s:0,0 50o:248,0 56:256,0 88:256,0 88.5|100:0,0'),
  tk('scBY', '0|27o:0,0 38s:0,-64 50:0,-44 56i:0,-38 66o:0,0 72i:0,-8 78:0,0 88:0,0 88.5|100:0,0'),
  tk('scBR', '0|27:0,0,0 50:0,0,620,_,.82 66:0,0,900,_,.8 88:0,0,1000,_,.8 88.5|100:0,0,0'),
  '@keyframes scTrail{0%,27%{stroke-dashoffset:100;opacity:.9}50%{stroke-dashoffset:0;opacity:.9}66%,100%{stroke-dashoffset:0;opacity:0}}',
  tk('scRing', '0|49:0,0,0,0,.2 51:0,0,0,1,.4 64|100:0,0,0,0,3'),
  tk('scNet', '0|49:0,0 52:3,-2,0,_,1.07,1.05 57:-1,1,0,_,.97,.98 62:1,0,0,_,1.03,1.02 70|100:0,0'),
  popCSS('scPop', 50, 88),
  burstCSS('scF', 50)
].join('');

function soccer(u){
  var s = defs(u, '#4fb3ff', '#c9ecff', 40);
  s += tower(24, 4, u) + tower(376, 4, u);
  s += '<rect x="-400" y="22" width="1200" height="62" fill="#2f3e5c"/>'
    + '<path d="M-400 36 H800 M-400 49 H800 M-400 62 H800" stroke="#3d5078" stroke-width="2"/>';
  s += crowd(-150, 550, [32, 45, 58], 9, SHIRTS);
  var ads = ['GOAL!', '10/10', 'SUPER', 'WOW!'], adc = ['#e63946', '#1982c4', '#ff9f1c', '#6a4c93'];
  for(var i = 0; i < 14; i++){
    var x = -150 + i * 50;
    s += '<rect x="' + x + '" y="72" width="50" height="12" fill="' + adc[i % 4] + '"/><text x="' + (x + 25) + '" y="80.8" text-anchor="middle" font-size="7" font-weight="900" font-family="'
      + FONT + '" fill="#fff">' + ads[i % 4] + '</text>';
  }
  s += '<rect x="-400" y="84" width="1200" height="200" fill="#3dae4b"/>';
  for(var k = -12; k < 16; k++){
    var sx = k * 48;
    s += '<path d="M' + sx + ' 84 H' + (sx + 24) + ' L' + (sx - 26) + ' 200 H' + (sx - 50) + 'Z" fill="#4cbb57"/>';
  }
  s += '<path d="M232 176 L278 90 H600 M232 112 Q216 124 222 140" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2"/><ellipse cx="250" cy="116" rx="2.5" ry="1.2" fill="#fff"/>';
  /* net (ripples) */
  var net = '<rect x="-31" y="-32" width="62" height="64" fill="rgba(255,255,255,.18)"/>';
  for(var nx = -30; nx <= 30; nx += 6) net += '<line x1="' + nx + '" y1="-32" x2="' + nx + '" y2="32" stroke="#e8eef3" stroke-width=".9"/>';
  for(var ny = -30; ny <= 32; ny += 6) net += '<line x1="-31" y1="' + ny + '" x2="31" y2="' + ny + '" stroke="#e8eef3" stroke-width=".9"/>';
  s += '<path d="M320 66 L328 58 H394 L386 66 M394 58 V124 L386 131" fill="none" stroke="#cfd8dc" stroke-width="2"/>';
  s += '<g transform="translate(353 98)"><g' + an('scNet', 'linear') + '>' + net + '</g></g>';
  /* goalie */
  s += player({ x:353, y:103, flip:true, jersey:'#ffd23f', shorts:'#2b2540', shin:'#ffd23f', glove:'#06d6a0', num:'1', numC:'#2b2540', hair:'#2b1a0e', skin:'#d9a074',
    a:{ body:['scGBody','linear'], torso:'scGT', aFu:'scGAFu', aBu:'scGABu', lFu:'scGLFu', lFl:'scGLFl', lBu:'scGLBu', lBl:'scGLBl' }, r:{ aFl:-20, aBl:-20 } });
  /* kicker */
  s += player({ x:100, y:103, jersey:'#e63946', shorts:'#ffffff', shin:'#e63946', num:'10', hair:'#4a2c17',
    a:{ body:['scKBody','linear'], torso:'scKT', aFu:'scKAFu', aFl:'scKAFl', aBu:'scKABu', lFu:'scKLFu', lFl:'scKLFl', lBu:'scKLBu', lBl:'scKLBl' }, r:{ aBl:-30 } });
  /* curved shot trail + ball */
  s += '<path d="M116 124 Q192 18 364 80" pathLength="100" stroke-dasharray="100" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"' + an('scTrail', 'linear') + '/>';
  s += '<g transform="translate(116 124)"><g' + an('scBO', 'linear') + '><g' + an('scBX', 'linear') + '><g' + an('scBY', 'linear') + '><g' + an('scBR', 'linear') + '>'
    + '<circle r="6" fill="#fff" stroke="#2b2540" stroke-width="1.3"/><path d="M0 -2.2 L2.1 -0.7 L1.3 1.8 L-1.3 1.8 L-2.1 -0.7Z" fill="#2b2540"/>'
    + '<path d="M0 -2.2 V-5.8 M2.1 -0.7 L5.6 -1.8 M1.3 1.8 L3.4 4.8 M-1.3 1.8 L-3.4 4.8 M-2.1 -0.7 L-5.6 -1.8" stroke="#2b2540" stroke-width=".9"/>'
    + '</g></g></g></g></g>';
  /* goal frame in front of ball */
  s += '<path d="M320 132 V66 H386 V132" fill="none" stroke="#fff" stroke-width="4.2" stroke-linejoin="round"/>'
    + '<path d="M322 132 V68 H384" fill="none" stroke="#cfd8dc" stroke-width="1.2"/>';
  s += '<g transform="translate(364 80)"><g' + an('scRing', 'linear') + '><circle r="6" fill="none" stroke="#fff" stroke-width="2.4"/></g></g>';
  s += burst(353, 78, 18, 'scF', CONF, 0, 360);
  s += pop(350, 50, 'GOAL!', 17, '#ffd23f', 'scPop');
  s += twinkles([[300, 44, .9], [392, 40, .8], [40, 92, .7], [170, 30, .8], [250, 96, .6]]);
  s += rain(10, CONF);
  return s;
}

/* ============ SCENE 2 — BASKETBALL ============ */
var CSS_BBALL = [
  tk('bkBody', '0:0,0 8:40,-3 16:85,0 24:128,-3 30:160,0 34o:178,4 44:232,-40 52:252,-26 60i:254,-20 70:256,0 74o:256,3 78i:256,-14 84o:256,0 88i:256,-10 91:256,0,0,1 94:256,0,0,0 97:0,0,0,0 100:0,0,0,1'),
  rk('bkT', '0:12 30:12 34:18 44:-5 52:10 60:5 70:15 76:0 90:0 100:12'),
  rk('bkAFu', '0:-30 4:-10 8:-30 12:-10 16:-30 20:-10 24:-30 30:-60 34:-50 44:-160 52:-130 60:-100 66:-60 70:-30 76:-165 84:-170 90:-170 100:-30'),
  rk('bkAFl', '0:-10 4:-10 8:-10 24:-10 30:-40 34:-40 44:0 52:-10 60:-40 70:-20 76:0 90:0 100:-10'),
  rk('bkABu', '0:30 8:-20 16:30 24:-20 30:-40 34:20 44:-150 52:-60 60:-20 70:20 76:-160 90:-160 100:30'),
  rk('bkLFu', '0:-35 4:25 8:-35 12:25 16:-35 20:25 24:-35 30:10 34:-20 44:-70 52:-40 60:-10 70:-30 74:-40 78:-10 84:-30 88:-10 92:-35 100:-35'),
  rk('bkLFl', '0:20 4:70 8:20 12:70 16:20 20:70 24:20 30:40 34:60 44:100 52:60 60:20 70:40 74:60 78:20 84:40 88:20 100:20'),
  rk('bkLBu', '0:25 4:-35 8:25 12:-35 16:25 20:-35 24:25 30:-10 34:10 44:30 52:20 60:10 70:10 74:-20 78:0 84:10 88:0 100:25'),
  rk('bkLBl', '0:70 4:20 8:70 12:20 16:70 20:20 24:70 30:40 34:70 44:90 52:50 60:30 70:20 74:50 78:10 84:30 88:10 100:70'),
  tk('bkBall', '0i:83,107 4o:103,124 8i:123,104 12o:146,124 16i:168,107 20o:190,124 24:211,104 30:254,95 34o:270,99 44:307,16 52i:342,52 56:344,74 62o:347,124 68i:353,100 74o:358,124 79i:362,112 84:365,124 92:367,124 93|100:83,107'),
  ok('bkBallO', '0:1 89:1 92:0 97:0 100:1'),
  tk('bkNet', '0|50:0,0 54:0,0,0,_,.8,1.4 60:0,0,0,_,1.08,.88 66:0,0,0,_,.96,1.08 72|100:0,0'),
  tk('bkRim', '0|50:0,0 53:0,4 57:0,-2 61:0,1 65|100:0,0'),
  ok('bkSw', '0:0 52:0 55:1 66:0 100:0'),
  tk('bkSlam', '0|51:0,0,0,0,.1 53:0,0,10,1,1.2 58:0,0,20,1,1 64|100:0,0,30,0,.4'),
  '@keyframes bkBeam{0%,100%{transform:rotate(-20deg)}50%{transform:rotate(20deg)}}',
  popCSS('bkPop', 53, 88),
  burstCSS('bkF', 53)
].join('');

function basketball(u){
  var s = defs(u, '#1f2257', '#5b3f97', 96);
  s += '<defs><linearGradient id="' + u + 'floor" gradientUnits="userSpaceOnUse" x1="0" y1="96" x2="0" y2="160"><stop offset="0" stop-color="#f0c48a"/><stop offset="1" stop-color="#c98b4c"/></linearGradient></defs>';
  s += '<rect x="-400" y="34" width="1200" height="62" fill="#1b1d45"/>';
  s += crowd(-150, 550, [44, 57, 70], 9, SHIRTS);
  [[60, 0], [340, -1.5]].forEach(function(b){
    s += '<g transform="translate(' + b[0] + ' -14)"><g' + an('bkBeam', 'ease-in-out', 4, b[1]) + '><path d="M-5 0 L5 0 L46 130 L-46 130Z" fill="#fffde7" opacity=".12"/></g></g>';
  });
  /* LED ribbon */
  s += '<rect x="-400" y="86" width="1200" height="10" fill="#0d0f2b"/><g transform="translate(0 93.6)"><g' + an('celLed', 'linear') + '>';
  for(var i = -3; i < 9; i++) s += '<text x="' + (i * 100) + '" font-size="7" font-weight="900" font-family="' + FONT + '" fill="#ffd23f">★ SLAM DUNK ★</text>';
  s += '</g></g>';
  /* scoreboard */
  s += '<g transform="translate(12 6)"><rect width="66" height="22" rx="4" fill="#111" stroke="#ffca28" stroke-width="1.5"/>'
    + '<text x="33" y="15.5" text-anchor="middle" font-size="11" font-weight="900" font-family="Courier New,monospace" fill="#ff5252">10 : 10</text></g>';
  /* court */
  s += '<rect x="-400" y="96" width="1200" height="150" fill="url(#' + u + 'floor)"/>';
  [104, 113, 124, 137, 152].forEach(function(y){ s += '<line x1="-400" y1="' + y + '" x2="800" y2="' + y + '" stroke="#b77a3e" stroke-opacity=".45" stroke-width="1"/>'; });
  s += '<path d="M262 99 L338 99 L374 170 L228 170Z" fill="#e05252" opacity=".85" stroke="#fff" stroke-width="2"/>'
    + '<path d="M150 170 Q228 92 420 99" fill="none" stroke="#fff" stroke-width="2" opacity=".85"/>'
    + '<ellipse cx="60" cy="128" rx="36" ry="9" fill="#f7c873" stroke="#fff" stroke-width="2"/>'
    + '<text x="60" y="131.5" text-anchor="middle" font-size="9" font-weight="900" font-family="' + FONT + '" fill="#e05252">★ 10 ★</text>';
  /* stanchion + backboard (shakes) */
  s += '<rect x="372" y="104" width="34" height="30" rx="4" fill="#1e88e5"/><rect x="384" y="40" width="7" height="66" fill="#90a4ae"/>'
    + '<path d="M387 44 H360" stroke="#90a4ae" stroke-width="5"/>';
  s += '<g' + an('bkRim', 'linear') + '><rect x="316" y="20" width="56" height="38" rx="2" fill="#fff" fill-opacity=".88" stroke="#e53935" stroke-width="2.5"/>'
    + '<rect x="333" y="37" width="22" height="16" fill="none" stroke="#e53935" stroke-width="2"/>'
    + '<path d="M331 62 A13 3.2 0 0 1 357 62" fill="none" stroke="#bf360c" stroke-width="2.4"/><rect x="341" y="56" width="6" height="6" fill="#bf360c"/></g>';
  /* dunker */
  s += player({ x:70, y:103, skin:'#8d5524', hair:'#1b1b1b', head:'band', gear:'#e63946', jersey:'#1e88e5', shorts:'#1565c0', shin:'#8d5524', shoe:'#e63946', num:'10', longShorts:true,
    a:{ body:['bkBody','linear'], torso:'bkT', aFu:'bkAFu', aFl:'bkAFl', aBu:'bkABu', lFu:'bkLFu', lFl:'bkLFl', lBu:'bkLBu', lBl:'bkLBl' }, r:{ aBl:-30 } });
  /* ball */
  s += '<g' + an('bkBallO', 'linear') + '><g' + an('bkBall', 'linear') + '><g' + an('celRot', 'linear', 0.9) + '>'
    + '<circle r="7" fill="#f07a1c" stroke="#7a3a0c" stroke-width="1.2"/><path d="M-7 0 H7 M0 -7 V7 M-5 -5 Q-1 0 -5 5 M5 -5 Q1 0 5 5" fill="none" stroke="#7a3a0c" stroke-width="1"/>'
    + '</g></g></g>';
  /* rim front + net */
  var net = '';
  [-13, -8.7, -4.3, 0, 4.3, 8.7, 13].forEach(function(x){ net += 'M' + x + ' 0 L' + (x * 0.6).toFixed(1) + ' 20 '; });
  net += 'M-12 6 L-7 12 L-1 6 L5 12 L11 6 M-9.5 13 L-4.5 19 L0 13 L4.5 19 L9.5 13';
  s += '<g' + an('bkRim', 'linear') + '><g transform="translate(344 63)"><g' + an('bkNet', 'linear') + '><path d="' + net + '" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/></g></g>'
    + '<path d="M331 62 A13 3.2 0 0 0 357 62" fill="none" stroke="#ff5722" stroke-width="2.8"/></g>';
  s += '<path d="M324 70 Q319 77 324 84 M364 70 Q369 77 364 84 M318 66 Q311 77 318 88 M370 66 Q377 77 370 88" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"' + an('bkSw', 'linear') + '/>';
  s += '<g transform="translate(344 58)"><g' + an('bkSlam', 'linear') + '>' + starburst(16, 8, 10, '#ffd23f') + '</g></g>';
  s += burst(344, 60, 18, 'bkF', CONF, 0, 360);
  s += pop(250, 40, 'SWISH!', 15, '#ff9f1c', 'bkPop');
  s += twinkles([[110, 40, .8], [200, 30, .7], [300, 92, .6], [30, 70, .7], [380, 16, .7]]);
  s += rain(10, CONF);
  return s;
}

/* ============ SCENE 3 — SKI ============ */
var CSS_SKI = [
  tk('skBody', '0:-10,50,12,0 5:10,54,12,1 16:82,70,19 30:150,85,6 44:220,101,19 56:290,116,6 62o:336,117,-6 68o:352,117,0 74i:352,107,0 78o:352,117,0 84i:352,107,0 88:352,117,0,1 93|100:352,117,0,0'),
  tk('skHip', '0:-4,-19 16:-4,-17 30:-4,-20 44:-4,-17 56:-4,-20 64:-3,-22 70:-1,-25 100:-1,-25'),
  rk('skT', '0:50 16:56 30:46 44:56 56:46 64:25 70:-4 100:-4'),
  rk('skLFu', '0:-60 16:-66 30:-58 44:-66 56:-58 64:-35 70:-8 100:-8'),
  rk('skLFl', '0:80 16:88 30:78 44:88 56:78 64:50 70:12 100:12'),
  rk('skLBu', '0:-55 16:-60 30:-52 44:-60 56:-52 64:-30 70:-2 100:-2'),
  rk('skLBl', '0:75 16:82 30:72 44:82 56:72 64:45 70:4 100:4'),
  rk('skAFu', '0:-60 56:-60 64:-110 70:-175 74:-160 78:-178 84:-160 88:-175 100:-175'),
  rk('skAFl', '0:-50 56:-50 66:-10 100:-5'),
  rk('skABu', '0:-50 56:-50 64:-100 70:-165 74:-150 78:-170 84:-150 88:-165 100:-165'),
  rk('skABl', '0:-60 56:-60 66:-10 100:-10'),
  rk('skPole', '0:140 56:140 66:60 72:0 100:0'),
  rk('skPoleB', '0:150 56:150 66:60 72:5 100:5'),
  ok('skBlink', '0:1 60:1 63:.2 66:1 69:.2 72:1 100:1'),
  '@keyframes skBan{0%,100%{transform:skewY(0deg)}50%{transform:skewY(2.5deg)}}',
  popCSS('skPop', 62, 90),
  burstCSS('ss1', 14), burstCSS('ss2', 42), burstCSS('ss3', 64), burstCSS('skF', 62)
].join('');

function tree(x, y, sc){
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')"><rect x="-2" y="-4" width="4" height="8" fill="#6d4c41"/>'
    + '<path d="M0 -42 L12 -16 L6 -16 L17 -2 L-17 -2 L-6 -16 L-12 -16 Z" fill="#2e7d32"/>'
    + '<path d="M0 -42 L5 -31 L1 -33 L-2 -30 L-5 -31Z M-12 -16 L-6 -16 L-8 -14Z M12 -16 L6 -16 L8 -14Z" fill="#fff"/></g>';
}
function skiing(u){
  var s = defs(u, '#5fb8ff', '#e3f4ff', 70);
  s += '<circle cx="60" cy="24" r="22" fill="url(#' + u + 'glow)"' + an('celGlow', 'ease-in-out', 2) + '/><circle cx="60" cy="24" r="10" fill="#ffe14d"/>';
  s += '<path d="M-400 92 L-40 92 L30 30 L90 70 L150 20 L230 80 L300 34 L380 76 L440 40 L800 92 Z" fill="#9fbfe6"/>';
  [[30, 30], [150, 20], [300, 34], [440, 40]].forEach(function(p){
    var x = p[0], y = p[1];
    s += '<path d="M' + x + ' ' + y + ' L' + (x - 10) + ' ' + (y + 10) + ' L' + (x - 4) + ' ' + (y + 7) + ' L' + x + ' ' + (y + 12) + ' L' + (x + 5) + ' ' + (y + 7) + ' L' + (x + 10) + ' ' + (y + 10) + 'Z" fill="#fff"/>';
  });
  s += tree(-40, 55, 1) + tree(-2, 56, .8) + tree(46, 66, .7) + tree(175, 94, .6) + tree(420, 116, .9) + tree(460, 116, .7);
  /* spectators + safety fence */
  s += crowd(388, 560, [96, 104], 9, ['#e63946', '#1982c4', '#ffca3a', '#8ac926', '#ff7aa2']);
  s += '<rect x="380" y="104" width="300" height="13" fill="#ff7043"/><path d="M380 108 H680 M380 112 H680" stroke="#ffab91" stroke-width="1"/>';
  /* slope */
  s += '<defs><linearGradient id="' + u + 'snow" gradientUnits="userSpaceOnUse" x1="0" y1="50" x2="0" y2="160"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d6e6f7"/></linearGradient></defs>';
  s += '<path d="M-400 44 L0 52 L280 114 Q292 117 310 117 L800 117 L800 260 L-400 260Z" fill="url(#' + u + 'snow)"/>'
    + '<path d="M0 58 L280 120 Q292 123 330 123" fill="none" stroke="#b7d0ea" stroke-width="1.2" stroke-dasharray="6 5"/>';
  /* timer board */
  s += '<rect x="263" y="73" width="3" height="40" fill="#78909c"/><g transform="translate(240 56)"><rect width="50" height="17" rx="3" fill="#263238" stroke="#90a4ae"/>'
    + '<text x="25" y="12.5" text-anchor="middle" font-size="10" font-weight="700" font-family="Courier New,monospace" fill="#00e676"' + an('skBlink', 'linear') + '>0:10.00</text></g>';
  /* finish arch */
  var ban = '<rect width="60" height="20" rx="2" fill="#1d3557"/>';
  for(var c = 0; c < 20; c++){
    ban += '<rect x="' + (c * 3) + '" y="0" width="3" height="3" fill="' + (c % 2 ? '#fff' : '#111') + '"/><rect x="' + (c * 3) + '" y="17" width="3" height="3" fill="' + (c % 2 ? '#111' : '#fff') + '"/>';
  }
  ban += '<text x="30" y="13.6" text-anchor="middle" font-size="9.5" font-weight="900" font-family="' + FONT + '" fill="#fff">FINISH</text>';
  s += '<rect x="316" y="48" width="5" height="70" fill="#e63946"/><rect x="371" y="48" width="5" height="70" fill="#e63946"/>';
  s += '<g transform="translate(316 46)"><g' + an('skBan', 'ease-in-out', 1.2) + '>' + ban + '</g></g>';
  [[318.5, 34, '#ffd23f'], [373.5, 34, '#06d6a0']].forEach(function(f, i){
    s += '<line x1="' + f[0] + '" y1="' + f[1] + '" x2="' + f[0] + '" y2="47" stroke="#455a64" stroke-width="1.4"/><g transform="translate(' + f[0] + ' ' + f[1] + ')"><g'
      + an('celFlag', 'ease-in-out', 0.8, -i * 0.3) + '><path d="M0 0 L12 4 L0 8Z" fill="' + f[2] + '"/></g></g>';
  });
  var chk = '';
  for(var rr = 0; rr < 9; rr++) for(var cc = 0; cc < 2; cc++) chk += '<rect x="' + (cc * 4) + '" y="' + (rr * 4) + '" width="4" height="4" fill="' + ((rr + cc) % 2 ? '#111' : '#fff') + '"/>';
  s += '<g transform="translate(336 118) skewX(-16)">' + chk + '</g>';
  /* skier (origin at feet) */
  function pole(n){ return '<g' + an(n) + '><line x1="0" y1="-3" x2="0" y2="22" stroke="#455a64" stroke-width="1.4" stroke-linecap="round"/><circle cy="18.5" r="2" fill="none" stroke="#455a64" stroke-width="1"/></g>'; }
  var skis = '<path d="M-16 1.5 H16 Q22 1.5 23 -2.5" stroke="#b71c1c" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
    + '<path d="M-14 2.2 H18 Q24 2.2 25 -1.8" stroke="#ff1744" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  var boot = '<rect x="-3" y="-3" width="8" height="5" rx="1.5" fill="#37474f"/>';
  s += player({ x:0, y:0, head:'ski', gear:'#e63946', jersey:'#00a6ed', longSleeve:true, thigh:'#283593', shin:'#283593', bib:true, num:'10', numC:'#e63946', glove:'#ff9800',
    footF:boot, footB:boot, under:skis, handF:pole('skPole'), handB:pole('skPoleB'),
    a:{ body:['skBody','linear'], hip:'skHip', torso:'skT', aFu:'skAFu', aFl:'skAFl', aBu:'skABu', aBl:'skABl', lFu:'skLFu', lFl:'skLFl', lBu:'skLBu', lBl:'skLBl' } });
  var snowC = ['#ffffff', '#e3f2fd', '#bbdefb'];
  s += burst(76, 70, 9, 'ss1', snowC, -95, -20, true) + burst(214, 100, 9, 'ss2', snowC, -95, -20, true) + burst(350, 117, 12, 'ss3', snowC, -40, 80, true);
  s += burst(346, 58, 18, 'skF', CONF, 0, 360);
  s += pop(346, 28, 'WINNER!', 13, '#ffd23f', 'skPop');
  s += twinkles([[110, 40, .7], [250, 30, .8], [390, 70, .6], [20, 80, .6]]);
  s += rain(14, null, true) + rain(6, CONF);
  return s;
}

/* ============ SCENE 4 — FOOTBALL ============ */
var CSS_FOOT = [
  tk('fbBody', '0:0,0 6:22,-3 12:44,0 18o:66,-3 25i:96,-14 30:116,0 35:146,-3 40:176,0 45:206,-3 50:236,0 55:258,-3 60:272,0 64o:274,2 70i:276,-16 76o:276,0 82i:276,-16 88:276,0,0,1 92:276,0,0,0 96:0,0,0,0 100:0,0,0,1'),
  rk('fbT', '0:10 18:10 25:-5 30:15 58:15 62:0 64:10 70:-4 88:-4 100:10'),
  rk('fbLFu', '0:-40 6:30 12:-40 18:30 25:-60 30:30 35:-40 40:30 45:-40 50:30 55:-40 60:10 64:-20 70:-50 76:0 82:-50 88:0 100:-40'),
  rk('fbLFl', '0:30 6:80 12:30 18:80 25:60 30:80 35:30 40:80 45:30 50:80 55:30 60:30 64:20 70:80 76:0 82:80 88:0 100:30'),
  rk('fbLBu', '0:30 6:-40 12:30 18:-40 25:20 30:-40 35:30 40:-40 45:30 50:-40 55:30 60:-10 64:10 70:20 76:0 82:20 88:0 100:30'),
  rk('fbLBl', '0:80 6:30 12:80 18:30 25:90 30:30 35:80 40:30 45:80 50:30 55:80 60:30 64:30 70:90 76:0 82:90 88:0 100:80'),
  rk('fbAFu', '0:-40 6:20 12:-40 18:-120 25:-165 30:20 58:20 60:-170 64:-60 68:-30 70:-170 76:-150 82:-175 88:-170 100:-40'),
  rk('fbAFl', '0:-30 18:-20 25:-10 30:-110 58:-110 60:0 64:-10 70:0 100:-30'),
  rk('fbABu', '0:30 6:-40 12:30 18:-120 25:-160 30:-40 35:30 40:-40 45:30 50:-40 55:30 60:-20 64:20 70:-170 76:-150 82:-175 88:-170 100:30'),
  ok('fbCarry', '0:0 24.5:0 25:1 61.5:1 62:0 100:0'),
  tk('fbThrow', '0o:-40,40,-20,0 4o:-20,25,-15,1 13i:60,-2,5 25:141,44,30,1 25.5|100:141,44,30,0'),
  tk('fbSpike', '0|61.5:332,72,-30,0 62i:332,72,-30,1 65o:338,126,60 70i:346,100,200 75o:352,126,330 79i:356,117,400 83:358,126,450 88:358,126,450,1 91|100:358,126,450,0'),
  tk('fbDBody', '0:0,0 8:28,-3 16:56,0 24:84,-3 32o:118,0 38i:150,-12,50 44:172,14,84 50:176,17,86 88:176,17,86,1 92:176,17,86,0 97:0,0,0,0 100:0,0,0,1'),
  rk('fbDLFu', '0:-40 8:30 16:-40 24:30 32:-40 38:10 44:0 96:0 100:-40'),
  rk('fbDLBu', '0:30 8:-40 16:30 24:-40 32:30 38:20 44:5 96:5 100:30'),
  rk('fbDLFl', '0:30 8:80 16:30 24:80 32:30 38:40 44:5 96:5 100:30'),
  rk('fbDLBl', '0:80 8:30 16:80 24:30 32:80 38:40 44:10 96:10 100:80'),
  rk('fbDAFu', '0:30 8:-40 16:30 24:-40 32:-90 38:-170 96:-170 100:30'),
  rk('fbDABu', '0:-40 8:30 16:-40 24:30 32:-80 38:-160 96:-160 100:-40'),
  ok('fbDaze', '0:0 50:0 54:1 86:1 90:0 100:0'),
  popCSS('fbPop', 52, 88),
  burstCSS('fbF1', 54), burstCSS('fbF2', 64), burstCSS('fbF3', 52)
].join('');

function football(u){
  var FB = '<ellipse rx="6.5" ry="4" fill="#8d4a1f" stroke="#4e2509" stroke-width="1"/><path d="M-3 0 H3 M-2 -1.3 V1.3 M0 -1.3 V1.3 M2 -1.3 V1.3" stroke="#fff" stroke-width=".8"/>';
  var s = defs(u, '#3949ab', '#8fb8ff', 40);
  s += tower(22, 4, u) + tower(378, 4, u);
  s += '<rect x="-400" y="26" width="1200" height="58" fill="#263159"/>';
  s += crowd(-150, 550, [36, 49, 62], 9, ['#1565c0', '#ffffff', '#ffca28', '#1565c0', '#d32f2f', '#90caf9']);
  var wall = ['GO TEAM!', '★ 10 ★', 'TOUCHDOWN', '★ 10 ★'];
  for(var i = 0; i < 12; i++){
    var x = -150 + i * 60;
    s += '<rect x="' + x + '" y="74" width="60" height="10" fill="' + (i % 2 ? '#1565c0' : '#0d47a1') + '"/><text x="' + (x + 30) + '" y="81.6" text-anchor="middle" font-size="6.5" font-weight="900" font-family="'
      + FONT + '" fill="#ffca28">' + wall[i % 4] + '</text>';
  }
  s += '<rect x="-400" y="84" width="1200" height="200" fill="#2e9e45"/>';
  for(var k = -10; k < 6; k++){
    var sx = 230 + k * 60;
    s += '<path d="M' + sx + ' 84 H' + (sx + 30) + ' L' + (sx - 10) + ' 200 H' + (sx - 40) + 'Z" fill="#35a94d"/>';
  }
  for(var j = 0; j < 9; j++){
    var lx = 230 - j * 60;
    s += '<path d="M' + lx + ' 84 L' + (lx - 40) + ' 200" stroke="#fff" stroke-width="2" opacity=".8"/>';
    if(j < 5) s += '<text x="' + (lx - 24) + '" y="153" text-anchor="middle" font-size="10" font-weight="900" font-family="' + FONT + '" fill="#fff" opacity=".85">' + ((j + 1) * 10) + '</text>';
  }
  /* end zone + goal line + goalpost */
  s += '<path d="M290 84 L800 84 L800 200 L250 200Z" fill="#c62828"/>';
  for(var d = 0; d < 10; d++){ var ex = 300 + d * 24; s += '<path d="M' + ex + ' 84 h10 l-40 116 h-10z" fill="#d84343"/>'; }
  s += '<g transform="translate(332 150) skewX(-18)"><text text-anchor="middle" font-size="30" font-weight="900" font-family="' + FONT + '" fill="#fff" opacity=".35">TD</text></g>';
  s += '<path d="M290 84 L250 200" stroke="#fff" stroke-width="4"/><rect x="266" y="140" width="6" height="10" rx="1" fill="#ff6d00"/>';
  s += '<rect x="370" y="70" width="4" height="62" fill="#ffca28"/><rect x="367" y="110" width="10" height="22" rx="2" fill="#1565c0"/>'
    + '<rect x="344" y="68" width="56" height="4" fill="#ffca28"/><rect x="344" y="10" width="4" height="60" fill="#ffca28"/><rect x="396" y="10" width="4" height="60" fill="#ffca28"/>';
  [[346, 10], [398, 10]].forEach(function(f, i){
    s += '<g transform="translate(' + f[0] + ' ' + f[1] + ')"><g' + an('celFlag', 'ease-in-out', 0.7, -i * 0.25) + '><path d="M0 0 L9 2 L0 5Z" fill="#ff5252"/></g></g>';
  });
  /* defender (dives and misses) */
  s += player({ x:-20, y:103, jersey:'#d32f2f', num:'55', thigh:'#fafafa', shin:'#d32f2f', head:'helmet', gear:'#d32f2f', pads:true, skin:'#f2c09a',
    a:{ body:['fbDBody','linear'], aFu:'fbDAFu', aBu:'fbDABu', lFu:'fbDLFu', lBu:'fbDLBu', lFl:'fbDLFl', lBl:'fbDLBl' }, r:{ aFl:-20, aBl:-30, torso:8 } });
  var daze = '';
  for(var z = 0; z < 3; z++){ var ang = z * 2.094; daze += '<g transform="translate(' + (Math.cos(ang) * 8).toFixed(1) + ' ' + (Math.sin(ang) * 8).toFixed(1) + ') scale(.55)"><path d="' + SPARK + '" fill="#ffeb3b"/></g>'; }
  s += '<g transform="translate(187 106)"><g' + an('fbDaze', 'linear') + '><g transform="scale(1 .45)"><g' + an('celRot', 'linear', 1) + '>' + daze + '</g></g></g></g>';
  /* receiver */
  s += player({ x:40, y:103, jersey:'#1565c0', num:'10', thigh:'#eceff1', shin:'#1565c0', head:'helmet', gear:'#1565c0', pads:true, skin:'#a8724a', shoe:'#212121',
    handFTop:'<g' + an('fbCarry', 'linear') + '><g transform="translate(1 2) rotate(-30)">' + FB + '</g></g>',
    a:{ body:['fbBody','linear'], torso:'fbT', aFu:'fbAFu', aFl:'fbAFl', aBu:'fbABu', lFu:'fbLFu', lFl:'fbLFl', lBu:'fbLBu', lBl:'fbLBl' }, r:{ aBl:-40 } });
  s += '<g' + an('fbThrow', 'linear') + '>' + FB + '</g>';
  s += '<g' + an('fbSpike', 'linear') + '>' + FB + '</g>';
  s += burst(330, 30, 16, 'fbF1', ['#ffeb3b', '#ff5252', '#40c4ff', '#fff'], 0, 360);
  s += burst(386, 26, 16, 'fbF2', ['#69f0ae', '#ffd740', '#ff4081', '#fff'], 0, 360);
  s += burst(300, 100, 16, 'fbF3', CONF, -75, 75);
  s += pop(240, 46, 'TD!', 18, '#ffca28', 'fbPop');
  s += twinkles([[120, 20, .7], [60, 30, .6], [290, 20, .7], [200, 96, .5]]);
  s += rain(10, CONF);
  return s;
}

/* ============ SCENE 5 — BASEBALL ============ */
var CSS_BASE = [
  tk('bbBody', '0:0,0 56o:0,0 62i:0,-8 68o:0,0 74i:0,-8 80o:0,0 86i:0,-8 92:0,0 100:0,0'),
  rk('bbT', '0:-8 16:-12 24:10 32:4 50:0 58:-6 100:-8'),
  rk('bbLFu', '0:-18 16:-26 24:-30 50:-22 100:-18'),
  rk('bbLBu', '0:18 24:26 50:20 100:18'),
  tk('bbBat', '0:0,0,150 14:0,0,160 20:0,0,205,_,1,.72 24:0,0,262,_,1,1 30:0,0,350,_,1,.7 36:0,0,420,_,1,.85 50:0,0,420,_,1,.85 58:0,0,530 66:0,0,515 72:0,0,540 78:0,0,515 84:0,0,540 90:0,0,510 100:0,0,510'),
  rk('bbPAFu', '0:-30 4:60 7:150 10:210 13:290 20:330 100:330'),
  rk('bbPABu', '0:-20 4:-90 8:-100 11:-20 20:10 100:-20'),
  rk('bbPT', '0:0 4:-15 8:-10 11:30 16:15 30:0 100:0'),
  rk('bbPLFu', '0:0 4:-80 8:-40 11:-20 16:-5 30:0 100:0'),
  rk('bbPLFl', '0:0 4:80 8:30 11:10 30:0 100:0'),
  tk('bbRun', '0:298,124,0,0,-.62 5:296,124,0,1,-.62 24:290,124,0,_,-.62 50:192,104,0,_,-.5 76:94,124,0,_,-.62 80o:90,124,0,_,-.62 84i:90,116,0,_,-.62 88:90,124,0,_,-.62 92:90,124,0,1,-.62 97|100:90,124,0,0,-.62'),
  tk('bbBall', '0|10:190,93,0,0,.4 11l:190,93,0,1,.4 24o:201,108,0,1,.95 34:252,40,0,_,.72 44i:306,10,0,_,.55 54:322,32,0,_,.4 58:328,46,0,1,.32 60|100:328,46,0,0,.3'),
  '@keyframes bbTrail{0%,24%{stroke-dashoffset:100;opacity:.75}58%{stroke-dashoffset:0;opacity:.75}72%,100%{stroke-dashoffset:0;opacity:0}}',
  ok('bbSwoosh', '0:0 19:0 23:.85 32:0 100:0'),
  popCSS('bbPop', 24, 40),
  burstCSS('bbF1', 58), burstCSS('bbF2', 60), burstCSS('bbF3', 66)
].join('');

function cloud(y, sc, dur, del){
  return '<g transform="translate(0 ' + y + ') scale(' + sc + ')"><g' + an('celDrift', 'linear', dur, del) + '><g fill="#fff" opacity=".92">'
    + '<circle cx="0" cy="0" r="9"/><circle cx="11" cy="-4" r="11"/><circle cx="23" cy="0" r="8"/><rect x="0" y="0" width="23" height="8" rx="4"/></g></g></g>';
}
function baseball(u){
  var BALL = '<circle r="5" fill="#fff" stroke="#c62828" stroke-width="1"/><path d="M-2.5 -4 Q-1 0 -2.5 4 M2.5 -4 Q1 0 2.5 4" stroke="#c62828" stroke-width=".8" fill="none"/>';
  var s = defs(u, '#5ab4f5', '#d6efff', 30);
  s += cloud(14, 1, 22, -4) + cloud(8, .7, 30, -17) + cloud(20, .85, 26, -11);
  s += '<rect x="-400" y="24" width="1200" height="42" fill="#34495e"/><path d="M-400 24 H800" stroke="#2c3e50" stroke-width="3"/>';
  s += crowd(-150, 550, [33, 45, 56], 9, SHIRTS);
  s += '<g transform="translate(10 4)"><rect width="64" height="20" rx="3" fill="#1b5e20" stroke="#fff" stroke-width="1.2"/>'
    + '<text x="32" y="14" text-anchor="middle" font-size="9.5" font-weight="900" font-family="' + FONT + '" fill="#ffeb3b">HOME 10</text></g>';
  s += '<rect x="-400" y="64" width="1200" height="16" fill="#2e7d32"/><rect x="-400" y="63" width="1200" height="2.6" fill="#ffd600"/>'
    + '<text x="316" y="76" text-anchor="middle" font-size="8" font-weight="900" font-family="' + FONT + '" fill="#fff">400</text>';
  s += '<rect x="-400" y="80" width="1200" height="200" fill="#4caf50"/>';
  [[86, 8], [102, 10], [120, 12], [142, 14]].forEach(function(b){ s += '<rect x="-400" y="' + b[0] + '" width="1200" height="' + b[1] + '" fill="#5cbb60"/>'; });
  s += '<path d="M190 166 L322 124 L190 92 L58 124Z" fill="#d39b62"/><path d="M190 144 L278 124 L190 109 L102 124Z" fill="#43a047"/>'
    + '<path d="M190 150 L-79 80 M190 150 L459 80" stroke="#fff" stroke-width="1.6" opacity=".9"/>'
    + '<ellipse cx="196" cy="126" rx="18" ry="5" fill="#d9a46d"/><rect x="192" y="124.6" width="8" height="1.6" fill="#fff"/>';
  [[290, 124], [190, 104], [90, 124]].forEach(function(b){ s += '<path d="M' + b[0] + ' ' + (b[1] - 3) + ' L' + (b[0] + 6) + ' ' + b[1] + ' L' + b[0] + ' ' + (b[1] + 3) + ' L' + (b[0] - 6) + ' ' + b[1] + 'Z" fill="#fff"/>'; });
  s += '<path d="M184 148 H196 V151 L190 154 L184 151Z" fill="#fff"/><path d="M158 145 H180 L178 157 H155Z" fill="none" stroke="#fff" stroke-width="1.2" opacity=".8"/>';
  /* runner rounding 1st -> 2nd -> 3rd (origin at feet) */
  s += player({ x:0, y:0, hipY:-27, jersey:'#fafafa', num:'3', numC:'#1a237e', thigh:'#cfd8dc', shin:'#1a237e', head:'cap', gear:'#1a237e', skin:'#a8724a',
    a:{ body:['bbRun','linear'], lFu:['celRunA','linear',0.42], lBu:['celRunB','linear',0.42], lFl:['celRunC','linear',0.42], lBl:['celRunD','linear',0.42],
        aFu:['celRunB','linear',0.42], aBu:['celRunA','linear',0.42] }, r:{ aFl:-70, aBl:-70, torso:12 } });
  /* pitcher */
  s += player({ x:198, y:124, s:0.62, flip:true, hipY:-27, jersey:'#c62828', num:'7', thigh:'#eceff1', shin:'#c62828', head:'cap', gear:'#c62828', glove:'#6d4c41', skin:'#d9a074',
    a:{ torso:'bbPT', aFu:'bbPAFu', aBu:'bbPABu', lFu:'bbPLFu', lFl:'bbPLFl' }, r:{ aFl:-20, aBl:-40 } });
  /* batter */
  var bat = '<g transform="translate(14 -18)"><g' + an('bbBat', 'linear') + '><path d="M-1 -3 L1 -3 L2.6 27 Q0 30.5 -2.6 27 Z" fill="#c8874a" stroke="#7a4a1e" stroke-width=".8"/>'
    + '<circle cy="-3.4" r="1.6" fill="#7a4a1e"/></g></g>';
  s += '<path d="M168 88 Q216 84 210 118" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"' + an('bbSwoosh', 'linear') + '/>';
  s += player({ x:165, y:126, jersey:'#fafafa', num:'10', numC:'#1a237e', thigh:'#cfd8dc', shin:'#1a237e', head:'bat', gear:'#1a237e', skin:'#f6d2b5', shoe:'#212121',
    torsoMid:bat, a:{ body:['bbBody','linear'], torso:'bbT', lFu:'bbLFu', lBu:'bbLBu' }, r:{ aFu:-30, aFl:-100, aBu:-50, aBl:-60, lFl:14, lBl:6 } });
  /* CRACK! */
  s += '<g transform="translate(204 104)"><g' + an('bbPop', 'linear') + '>' + starburst(15, 8, 9, '#ffd23f')
    + '<text y="2.4" text-anchor="middle" font-size="6.4" font-weight="900" font-family="' + FONT + '" fill="#d84315">CRACK!</text></g></g>';
  /* towering home run */
  s += '<path d="M201 108 Q315 -57 328 46" pathLength="100" stroke-dasharray="100" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"' + an('bbTrail', 'linear') + '/>';
  s += '<g' + an('bbBall', 'linear') + '><g' + an('celRot', 'linear', 0.5) + '>' + BALL + '</g></g>';
  s += burst(328, 46, 12, 'bbF1', ['#ffeb3b', '#fff', '#ff5252'], 0, 360);
  s += burst(364, 18, 16, 'bbF2', ['#ff4081', '#ffd740', '#40c4ff', '#fff'], 0, 360);
  s += burst(92, 18, 16, 'bbF3', ['#69f0ae', '#ffd740', '#ff5252', '#fff'], 0, 360);
  s += twinkles([[260, 20, .7], [380, 50, .6], [40, 40, .6], [140, 90, .5]]);
  s += rain(8, CONF);
  return s;
}

/* ---------- shared CSS ---------- */
var STYLE = [
  '.cel-stage{position:relative;width:100%;height:160px;margin:6px auto 14px;border-radius:16px;overflow:hidden;',
  'background:#9fd6ff;border:1px solid rgba(0,0,0,.08);box-shadow:0 4px 14px rgba(0,0,0,.12);',
  '-webkit-transform:translateZ(0);transform:translateZ(0);-webkit-user-select:none;user-select:none;}',
  '.cel-svg{position:absolute;top:0;left:0;width:100%;height:100%;display:block;overflow:visible;}',
  '.cel-svg g,.cel-svg path,.cel-svg circle,.cel-svg text{transform-origin:0 0;}',
  '.cel-badge{position:absolute;top:7px;left:50%;z-index:2;transform:translateX(-50%);',
  'background:linear-gradient(180deg,#ffe066 0%,#ffb627 55%,#ff8f1f 100%);color:#3b1d00;',
  'font-weight:900;font-size:15px;line-height:1.1;letter-spacing:.04em;padding:5px 14px;border-radius:999px;',
  'border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.28);white-space:nowrap;',
  'text-shadow:0 1px 0 rgba(255,255,255,.6);animation:celPop 3s ease-in-out infinite;}',
  '@keyframes celPop{0%,42%{transform:translateX(-50%) scale(.92) rotate(-2deg)}',
  '50%{transform:translateX(-50%) scale(1.18) rotate(3deg)}56%{transform:translateX(-50%) scale(.98) rotate(-1deg)}',
  '62%,88%{transform:translateX(-50%) scale(1.04) rotate(0deg)}100%{transform:translateX(-50%) scale(.92) rotate(-2deg)}}',
  '@keyframes celSpin{0%{transform:rotate(0deg) scale(1,1)}50%{transform:rotate(180deg) scale(.35,1)}100%{transform:rotate(360deg) scale(1,1)}}',
  '@keyframes celRot{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}',
  '@keyframes celFallA{0%{transform:translate(0,-14px)}50%{transform:translate(10px,80px)}100%{transform:translate(0,178px)}}',
  '@keyframes celFallB{0%{transform:translate(0,-14px)}50%{transform:translate(-10px,80px)}100%{transform:translate(0,178px)}}',
  '@keyframes celBob{0%,100%{transform:translate(0,0)}50%{transform:translate(0,-3px)}}',
  '@keyframes celTw{0%,100%{transform:scale(0) rotate(0deg);opacity:0}50%{transform:scale(1) rotate(90deg);opacity:1}}',
  '@keyframes celGlow{0%,100%{opacity:.55}50%{opacity:1}}',
  '@keyframes celDrift{0%{transform:translate(-140px,0)}100%{transform:translate(560px,0)}}',
  '@keyframes celFlag{0%,100%{transform:scale(1,1)}50%{transform:scale(.72,1.12)}}',
  '@keyframes celLed{0%{transform:translate(0,0)}100%{transform:translate(-100px,0)}}',
  rk('celRunA', '0:-40 50:30 100:-40'), rk('celRunB', '0:30 50:-40 100:30'),
  rk('celRunC', '0:20 50:70 100:20'), rk('celRunD', '0:70 50:20 100:70'),
  CSS_SOCCER, CSS_BBALL, CSS_SKI, CSS_FOOT, CSS_BASE
].join('');

function injectStyle(){
  if(document.getElementById('cel-style-v2')) return;
  var s = document.createElement('style');
  s.id = 'cel-style-v2';
  s.textContent = STYLE;
  document.head.appendChild(s);
}

var SCENES = [
  { badge:'⚽ GOAL! 10 / 10', label:'Soccer player scores a curving goal past a diving goalie', draw:soccer },
  { badge:'🏀 SLAM DUNK! 10 / 10', label:'Basketball player leaps and slam dunks', draw:basketball },
  { badge:'🎿 FINISH LINE! 10 / 10', label:'Skier races down the slope and crosses the finish line', draw:skiing },
  { badge:'🏈 TOUCHDOWN! 10 / 10', label:'Football player catches the ball and scores a touchdown', draw:football },
  { badge:'⚾ HOME RUN! 10 / 10', label:'Batter hits a home run over the fence', draw:baseball }
];

window.sportsCelebrationHTML = function(){
  injectStyle();
  var sc = SCENES[Math.floor(Math.random() * SCENES.length)];
  var u = 'cel' + (++uid) + '_';
  return '<div class="cel-stage" role="img" aria-label="' + sc.label + '">'
    + '<svg class="cel-svg" viewBox="0 0 400 160" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
    + sc.draw(u) + '</svg>'
    + '<div class="cel-badge">' + sc.badge + '</div>'
    + '</div>';
};
})();
