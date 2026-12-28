(function(){
"use strict";

var STYLE = [
  '.cel-stage{position:relative;height:132px;margin:6px auto 14px;border-radius:14px;overflow:hidden;',
  'background:linear-gradient(180deg,#e9f5ff 0%,#f7fbff 68%,#d7eed3 68%,#c5e4be 100%);',
  'border:1px solid rgba(0,0,0,.08);}',
  '.cel-stage.ski{background:linear-gradient(180deg,#dceeff 0%,#f5f9ff 58%,#ffffff 58%,#eef6ff 100%);}',
  '.cel-stage.court{background:linear-gradient(180deg,#fff3e4 0%,#fff9f2 68%,#ecc896 68%,#e0b77e 100%);}',
  '.cel-badge{position:absolute;top:8px;left:50%;transform:translateX(-50%);',
  'background:#1f9d55;color:#fff;font-weight:800;font-size:12px;letter-spacing:.06em;',
  'padding:4px 12px;border-radius:999px;box-shadow:0 3px 10px rgba(31,157,85,.28);',
  'animation:celPop 2.8s ease-in-out infinite;white-space:nowrap;}',
  '.cel-svg{width:100%;height:100%;display:block;}',
  '@keyframes celPop{0%,18%{transform:translateX(-50%) scale(.85);opacity:.6}',
  '32%,78%{transform:translateX(-50%) scale(1.06);opacity:1}100%{transform:translateX(-50%) scale(.85);opacity:.6}}',
  /* soccer */
  '@keyframes socBall{0%,12%{transform:translate(0,0) rotate(0deg)}',
  '48%{transform:translate(152px,-36px) rotate(240deg)}',
  '65%,100%{transform:translate(168px,-12px) rotate(360deg)}}',
  '@keyframes socLeg{0%,10%{transform:rotate(0deg)}22%{transform:rotate(-38deg)}40%,100%{transform:rotate(8deg)}}',
  /* basketball */
  '@keyframes bballJump{0%,12%{transform:translate(0,0)}42%{transform:translate(82px,-38px)}',
  '62%{transform:translate(106px,-22px)}82%,100%{transform:translate(106px,0)}}',
  '@keyframes bballBall{0%,12%{transform:translate(0,0)}42%{transform:translate(82px,-42px)}',
  '56%{transform:translate(122px,-46px)}74%,100%{transform:translate(122px,24px)}}',
  /* ski */
  '@keyframes skiGo{0%{transform:translate(-55px,-18px)}55%{transform:translate(110px,10px)}',
  '100%{transform:translate(275px,24px)}}',
  /* football */
  '@keyframes fbRun{0%{transform:translate(0,0)}48%{transform:translate(132px,-6px)}',
  '68%{transform:translate(168px,-18px)}84%,100%{transform:translate(174px,0)}}',
  /* baseball */
  '@keyframes bbBat{0%,16%{transform:rotate(0deg)}30%{transform:rotate(-72deg)}50%,100%{transform:rotate(-20deg)}}',
  '@keyframes bbBall{0%,22%{transform:translate(0,0) scale(1);opacity:1}',
  '68%{transform:translate(168px,-76px) scale(.65);opacity:1}',
  '85%,100%{transform:translate(210px,-86px) scale(.45);opacity:0}}'
].join('');

function injectStyle(){
  if(document.getElementById('cel-style')) return;
  var s = document.createElement('style');
  s.id = 'cel-style';
  s.textContent = STYLE;
  document.head.appendChild(s);
}

var SCENES = [
  {
    cls: '',
    badge: 'GOAL! 10 / 10 ⚽',
    svg: '<svg class="cel-svg" viewBox="0 0 320 132">'
      + '<path d="M240 44 L292 44 L292 94 L240 94 Z" fill="rgba(255,255,255,.55)" stroke="#2b2540" stroke-width="3"/>'
      + '<path d="M254 44 L254 94 M268 44 L268 94 M282 44 L282 94 M240 60 L292 60 M240 77 L292 77" stroke="#9aa5b1" stroke-width="1.4"/>'
      /* player */
      + '<circle cx="72" cy="54" r="9" fill="#e8632b"/>'
      + '<line x1="72" y1="63" x2="72" y2="88" stroke="#2b2540" stroke-width="4" stroke-linecap="round"/>'
      + '<line x1="72" y1="70" x2="58" y2="80" stroke="#2b2540" stroke-width="3.5" stroke-linecap="round"/>'
      + '<line x1="72" y1="70" x2="86" y2="78" stroke="#2b2540" stroke-width="3.5" stroke-linecap="round"/>'
      + '<line x1="72" y1="88" x2="64" y2="106" stroke="#2b2540" stroke-width="3.5" stroke-linecap="round"/>'
      + '<g style="transform-origin:72px 88px;animation:socLeg 2.8s ease-in-out infinite">'
      + '<line x1="72" y1="88" x2="84" y2="104" stroke="#2b2540" stroke-width="3.5" stroke-linecap="round"/>'
      + '</g>'
      /* ball */
      + '<g style="transform-origin:94px 98px;animation:socBall 2.8s cubic-bezier(.2,.7,.3,1) infinite">'
      + '<circle cx="94" cy="98" r="8" fill="#fff" stroke="#2b2540" stroke-width="2.2"/>'
      + '<circle cx="94" cy="98" r="2.5" fill="#2b2540"/>'
      + '</g></svg>'
  },
  {
    cls: 'court',
    badge: 'SLAM DUNK! 10 / 10 🏀',
    svg: '<svg class="cel-svg" viewBox="0 0 320 132">'
      /* hoop */
      + '<rect x="268" y="34" width="6" height="62" fill="#5b6674"/>'
      + '<rect x="256" y="24" width="8" height="32" rx="2" fill="#fff" stroke="#2b2540" stroke-width="2"/>'
      + '<line x1="234" y1="44" x2="256" y2="44" stroke="#e8632b" stroke-width="4" stroke-linecap="round"/>'
      + '<path d="M236 45 L240 62 L250 62 L254 45" fill="none" stroke="#9aa5b1" stroke-width="1.8"/>'
      /* jumper */
      + '<g style="animation:bballJump 2.8s ease-in-out infinite">'
      + '<circle cx="118" cy="54" r="9" fill="#0e7c86"/>'
      + '<line x1="118" y1="63" x2="118" y2="86" stroke="#2b2540" stroke-width="4" stroke-linecap="round"/>'
      + '<line x1="118" y1="68" x2="134" y2="54" stroke="#2b2540" stroke-width="3.5" stroke-linecap="round"/>'
      + '<line x1="118" y1="86" x2="110" y2="104" stroke="#2b2540" stroke-width="3.5" stroke-linecap="round"/>'
      + '<line x1="118" y1="86" x2="128" y2="102" stroke="#2b2540" stroke-width="3.5" stroke-linecap="round"/>'
      + '</g>'
      /* basketball */
      + '<g style="animation:bballBall 2.8s ease-in-out infinite">'
      + '<circle cx="122" cy="48" r="8" fill="#e8632b" stroke="#2b2540" stroke-width="2"/>'
      + '</g></svg>'
  },
  {
    cls: 'ski',
    badge: 'FINISH LINE! 10 / 10 🎿',
    svg: '<svg class="cel-svg" viewBox="0 0 320 132">'
      /* slope */
      + '<path d="M0 74 Q160 88 320 112 L320 132 L0 132 Z" fill="#e6f1fb"/>'
      /* finish posts & banner */
      + '<line x1="226" y1="42" x2="226" y2="102" stroke="#e8632b" stroke-width="4"/>'
      + '<line x1="276" y1="48" x2="276" y2="108" stroke="#e8632b" stroke-width="4"/>'
      + '<rect x="226" y="42" width="50" height="14" rx="2" fill="#e8632b"/>'
      + '<text x="251" y="52" text-anchor="middle" fill="#fff" font-size="8" font-weight="800">FINISH</text>'
      /* skier */
      + '<g style="animation:skiGo 2.6s ease-in infinite">'
      + '<circle cx="70" cy="54" r="8" fill="#0e7c86"/>'
      + '<line x1="70" y1="62" x2="68" y2="82" stroke="#2b2540" stroke-width="4" stroke-linecap="round"/>'
      + '<line x1="68" y1="67" x2="54" y2="54" stroke="#2b2540" stroke-width="3" stroke-linecap="round"/>'
      + '<line x1="68" y1="67" x2="84" y2="54" stroke="#2b2540" stroke-width="3" stroke-linecap="round"/>'
      + '<line x1="52" y1="88" x2="90" y2="94" stroke="#e8632b" stroke-width="4" stroke-linecap="round"/>'
      + '</g></svg>'
  },
  {
    cls: '',
    badge: 'TOUCHDOWN! 10 / 10 🏈',
    svg: '<svg class="cel-svg" viewBox="0 0 320 132">'
      /* endzone line & goalpost */
      + '<line x1="236" y1="88" x2="236" y2="132" stroke="#fff" stroke-width="4"/>'
      + '<line x1="284" y1="30" x2="284" y2="94" stroke="#f0a81f" stroke-width="4"/>'
      + '<line x1="266" y1="54" x2="302" y2="54" stroke="#f0a81f" stroke-width="4"/>'
      + '<line x1="266" y1="24" x2="266" y2="54" stroke="#f0a81f" stroke-width="3.5"/>'
      + '<line x1="302" y1="24" x2="302" y2="54" stroke="#f0a81f" stroke-width="3.5"/>'
      /* runner */
      + '<g style="animation:fbRun 2.8s ease-in-out infinite">'
      + '<circle cx="80" cy="58" r="9" fill="#e8632b"/>'
      + '<line x1="80" y1="67" x2="80" y2="90" stroke="#2b2540" stroke-width="4" stroke-linecap="round"/>'
      + '<line x1="80" y1="73" x2="94" y2="62" stroke="#2b2540" stroke-width="3.5" stroke-linecap="round"/>'
      + '<line x1="80" y1="73" x2="66" y2="64" stroke="#2b2540" stroke-width="3.5" stroke-linecap="round"/>'
      + '<line x1="80" y1="90" x2="72" y2="108" stroke="#2b2540" stroke-width="3.5" stroke-linecap="round"/>'
      + '<line x1="80" y1="90" x2="90" y2="106" stroke="#2b2540" stroke-width="3.5" stroke-linecap="round"/>'
      + '<ellipse cx="97" cy="61" rx="7" ry="4.5" fill="#8b4513" stroke="#2b2540" stroke-width="1.5"/>'
      + '</g></svg>'
  },
  {
    cls: '',
    badge: 'HOME RUN! 10 / 10 ⚾',
    svg: '<svg class="cel-svg" viewBox="0 0 320 132">'
      /* outfield fence */
      + '<rect x="234" y="72" width="86" height="20" fill="#1f9d55" opacity=".85"/>'
      + '<line x1="234" y1="72" x2="320" y2="72" stroke="#f0a81f" stroke-width="3"/>'
      /* batter */
      + '<circle cx="72" cy="56" r="9" fill="#0e7c86"/>'
      + '<line x1="72" y1="65" x2="72" y2="90" stroke="#2b2540" stroke-width="4" stroke-linecap="round"/>'
      + '<line x1="72" y1="90" x2="64" y2="108" stroke="#2b2540" stroke-width="3.5" stroke-linecap="round"/>'
      + '<line x1="72" y1="90" x2="82" y2="108" stroke="#2b2540" stroke-width="3.5" stroke-linecap="round"/>'
      + '<g style="transform-origin:78px 72px;animation:bbBat 2.8s ease-in-out infinite">'
      + '<line x1="78" y1="72" x2="102" y2="54" stroke="#b45309" stroke-width="4.5" stroke-linecap="round"/>'
      + '</g>'
      /* ball */
      + '<g style="animation:bbBall 2.8s ease-out infinite">'
      + '<circle cx="96" cy="68" r="6" fill="#fff" stroke="#b3432b" stroke-width="2"/>'
      + '</g></svg>'
  }
];

window.sportsCelebrationHTML = function(){
  injectStyle();
  var sc = SCENES[Math.floor(Math.random()*SCENES.length)];
  return '<div class="cel-stage '+sc.cls+'">'
    + '<div class="cel-badge">'+sc.badge+'</div>'
    + sc.svg
    + '</div>';
};
})();
