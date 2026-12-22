<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#080913">
<title>星河圣诞树 · Merry Christmas</title>
<style>
:root{--off:clamp(24px,3vw,72px);--inset:clamp(23px,4.5vh,60px);--milk:#ffebc8;color-scheme:dark}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{width:100%;height:100%;margin:0;overflow:hidden;background:#080914;overscroll-behavior:none;user-select:none;-webkit-user-select:none}
body{color:var(--milk);font:14px "STKaiti","KaiTi","Noto Serif CJK SC","Songti SC","SimSun",serif}
canvas{position:fixed;inset:0;display:block;width:100%;height:100%;pointer-events:none}
#art{pointer-events:auto;touch-action:none;cursor:grab}
#art:active{cursor:grabbing}
#letter{filter:drop-shadow(0 0 10px #e898543d) drop-shadow(0 1px 4px #060311bb);transition:opacity .68s}
#letter.hidden{opacity:0}
nav,footer{position:fixed;display:flex;align-items:center;right:max(var(--off),env(safe-area-inset-right));transition:opacity .68s}
nav{top:max(var(--inset),env(safe-area-inset-top));gap:12px}
footer{bottom:max(var(--inset),env(safe-area-inset-bottom));left:max(var(--off),env(safe-area-inset-left));justify-content:space-between;pointer-events:none}
button{color:inherit;cursor:pointer;display:inline-flex;justify-content:center;align-items:center;position:relative;transition:color .25s,background .25s,border-color .25s,box-shadow .3s,transform .19s;touch-action:manipulation;pointer-events:auto;font:inherit;border:none;padding:0;background:none}
button:focus-visible{outline:1px solid #fff;outline-offset:5px}
button:active{transform:scale(.935)}
nav button,#morph{height:42px;border-radius:40px;background:linear-gradient(115deg,#1917287d,#0b0d226b);border:1px solid #ffe2bd57;backdrop-filter:blur(9px);box-shadow:0 4px 18px #0002,inset 0 0 12px #fff2cc07}
nav button{width:42px}
svg{width:19px;height:19px;stroke:currentColor;fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:1.55;pointer-events:none}
nav button[aria-pressed=true] .off,nav button[aria-pressed=false] .on{display:none}
#sound svg{width:20px;height:20px}
#sound .on path{transform-origin:center;animation:listen 1.15s ease-in-out infinite alternate}
#sound .on path:nth-child(2){animation-delay:-.66s}
#sound .on path:nth-child(3){animation-delay:-1.03s}
#sound .on path:nth-child(4){animation-delay:-.36s}
#sound .on path:nth-child(5){animation-delay:-.73s}
@keyframes listen{0%{transform:scaleY(.48)}70%,100%{transform:scaleY(1.11)}}
#morph{gap:9px;font-size:16px;letter-spacing:2px;height:45px;padding:0 20px 0 17px;border-color:#ffe4b67a;color:#ffe5b9;background:linear-gradient(135deg,#60402e4d,#160f1f80)}
#morph svg{width:24px;height:24px;stroke-width:1.3}
#hues{display:flex;align-items:center;margin-left:-7px;pointer-events:auto}
.hue{width:42px;height:44px;border-radius:50%}
.hue:before,.hue:after{content:'';position:absolute;border-radius:50%}
.hue:before{width:19px;height:19px;background:radial-gradient(ellipse at 34% 22%,#fffce9 2%,#fff7 15%,transparent 42%),linear-gradient(135deg,var(--hi),var(--lo));box-shadow:0 0 13px var(--gl),inset 0 0 3px #fff7}
.hue:after{width:28px;height:28px;opacity:0;transition:opacity .28s,transform .33s;transform:scale(.64);border:1px solid #ffedc8df}
.hue[aria-pressed=true]:after{opacity:1;transform:none}
.hint{position:absolute;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;color:#ffefd7d9;font-size:14px;letter-spacing:2px;text-shadow:0 1px 5px #000,0 0 15px #000;white-space:nowrap}
.hint b{height:3px;width:3px;background:currentColor;transform:rotate(45deg);margin:0 3px}
.hint svg{width:16px;height:18px;stroke-width:1.35}
.touch{display:none}
#note{position:fixed;bottom:calc(var(--inset) + 67px);left:50%;padding:9px 18px;border-radius:24px;background:#0b0a1cea;opacity:0;pointer-events:none;letter-spacing:1px;transform:translate(-50%,6px);transition:.32s;white-space:nowrap}
#note.visible{opacity:1;transform:translate(-50%,0)}
.cinema nav,.cinema footer{opacity:0;pointer-events:none}
.cinema button,.cinema #hues{pointer-events:none}
.cinema #art{cursor:none}
@media(hover:hover){
 nav button:hover,#morph:hover{color:#fff5dc;border-color:#ffe9bcb8;box-shadow:0 0 27px #fcb95521,inset 0 0 14px #ffda8a19}
 .hue:hover:after{opacity:.7;transform:none}
}
@media(pointer:coarse){.mouse{display:none}.touch{display:flex}}
@media(max-aspect-ratio:6/5){
 .hint{bottom:55px;font-size:13px}
 footer{background:none}
 .hint{animation:vanish .8s 5.3s both}
}
@media(max-width:700px),(max-height:490px){
 :root{--inset:20px;--off:20px}
 nav{gap:9px}nav button{width:36px;height:36px}
 nav svg{width:17px;height:17px}
 #morph{font-size:14px;height:40px;gap:6px;padding:0 13px 0 11px;letter-spacing:1px}
 #morph svg{width:21px;height:21px}
 .hue{width:35px;height:40px}.hue:before{height:17px;width:17px}.hue:after{height:25px;width:25px}
 .hint{display:none}
}
@media(max-aspect-ratio:33/50){
 nav{flex-direction:column;gap:10px}
 .hint.touch{display:flex;bottom:55px;letter-spacing:1px}
}
@media(min-aspect-ratio:33/50) and (max-aspect-ratio:1/1){nav{flex-direction:column}}
@media(max-width:350px){:root{--off:12px}.hue{width:32px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.hint{opacity:.9}}
@keyframes vanish{to{opacity:0}}

#art.near{cursor:pointer}
#sound[data-wait] .on path{animation-play-state:paused}
#sound[data-wait]{border-color:#ffd997aa;box-shadow:0 0 19px #ffbe6640}
#sound[data-wait]:before{content:"点按播放声音";position:absolute;right:calc(100% + 12px);white-space:nowrap;font-size:13px;letter-spacing:1.4px;text-shadow:0 1px 9px #000}
#actions{display:flex;gap:12px;align-items:center;pointer-events:auto}
#make{gap:8px;color:#ffebbd;font-size:16px;letter-spacing:1.6px;height:45px;border-radius:36px;border:1px solid #ffdaa28c;background:linear-gradient(125deg,#9660285c,#2e152683);padding:0 18px 0 15px;white-space:nowrap;box-shadow:0 0 18px #ffab4e17,inset 0 0 17px #ffa73614;backdrop-filter:blur(10px)}
#make svg{width:24px;height:24px}
#morph{white-space:nowrap}
#make:hover{border-color:#ffe4b7;color:#fff8de;box-shadow:0 0 21px #f1a7562e,inset 0 0 16px #ffce6730}
.cinema #actions{pointer-events:none}
#blessing{
 position:fixed;left:50%;bottom:calc(max(var(--inset),env(safe-area-inset-bottom)) + 22px);pointer-events:none;
 color:#ffefca;font-size:clamp(18px,1.68vw,32px);font-weight:400;letter-spacing:.106em;
 line-height:1.44;white-space:nowrap;text-align:center;display:flex;align-items:center;gap:.72em;
 opacity:0;transform:translate(-50%,calc(50% + 6px));transition:opacity .6s,transform .7s;
 text-shadow:0 0 12px #ffa14466,0 2px 4px #130616,0 0 7px #07020c,0 0 14px #080410;
 background:radial-gradient(ellipse at center,#0b0711ae,#0905136e 46%,transparent 72%);
 padding:.64em 1.2em
}
#blessing:before,#blessing:after{content:"";width:2.3em;height:.53em;flex:none;background:linear-gradient(90deg,transparent,#f4c486 60%,#ffefc9);clip-path:polygon(0 45%,71% 45%,86% 34%,89% 0,93% 34%,100% 50%,93% 66%,89% 100%,86% 66%,71% 55%,0 55%)}
#blessing:after{transform:scaleX(-1)}
.reading #blessing{opacity:1;transform:translate(-50%,50%)}
.hint{transition:opacity .22s}
.reading .hint{opacity:0!important}
@media(max-width:1060px),(max-height:490px){
 #actions{gap:8px}#make,#morph{font-size:14px;letter-spacing:1px;height:40px;gap:5px;padding:0 13px 0 11px}
 #make svg,#morph svg{width:21px;height:21px}
}
@media(max-width:920px){
 #make .long{display:none}
 #blessing{font-size:clamp(16px,2.1vw,21px)}
}
@media(max-width:780px),(max-aspect-ratio:6/5){
 #blessing{bottom:calc(max(var(--inset),env(safe-area-inset-bottom)) + 72px);font-size:clamp(17px,3.2vw,23px)}
 #note{bottom:auto;top:60%;z-index:3}
}
@media(max-aspect-ratio:1/1),(max-width:660px){
 #sound[data-wait]:before{content:"";width:6px;height:6px;border-radius:50%;background:#ffd491;top:2px;right:1px;box-shadow:0 0 9px #ffcb6d}
}
@media(max-width:550px){
 #blessing{font-size:clamp(16px,4.71vw,22px);gap:.45em;letter-spacing:.052em}
 #blessing:before,#blessing:after{width:1.64em}
 #actions{gap:7px}
 #make,#morph{font-size:14px;padding:0 10px;gap:4px}
 #morph svg{width:18px}
}
@media(max-width:390px){
 :root{--off:13px}
 .hue{width:32px}
 #actions{gap:6px}
 #make,#morph{padding:0 9px}
}
@media(max-width:341px){
 :root{--off:10px}
 .hue{width:29px}
 #make,#morph{letter-spacing:0;padding:0 8px}
 #morph svg{display:none}
}
@media(max-height:490px) and (min-width:650px){
 #blessing{bottom:calc(var(--inset) + 18px);font-size:clamp(14px,1.97vw,17px);gap:.34em;letter-spacing:.044em}
 #blessing:before,#blessing:after{width:1.23em}
 #make .long{display:none}
}
</style>
</head>
<body>
<canvas id="art" aria-label="三维粒子圣诞树。点击树顶星许愿，点击树身切换星系。拖动旋转，滚轮或双指缩放。"></canvas>
<canvas id="letter" aria-hidden="true"></canvas>
<nav aria-label="场景工具">
 <button id="sound" aria-pressed="true" aria-label="关闭声音" title="关闭声音 (M)">
 <svg viewBox="0 0 24 24" class="on" stroke-width="1.9"><path d="M3 9v6"/><path d="M7.5 5v14"/><path d="M12 2.5v19"/><path d="M16.5 6v12"/><path d="M21 9v6"/></svg>
 <svg viewBox="0 0 24 24" class="off"><path d="M9 17V5l10-2v12M9 8l10-2"/><ellipse cx="6" cy="17.8" rx="3" ry="2.5"/><ellipse cx="16" cy="15.8" rx="3" ry="2.5"/></svg></button>
 <button id="save" aria-label="保存贺卡" title="保存贺卡 (S)"><svg viewBox="0 0 24 24"><path d="M3.5 6.7h3.2l2-3h6.6l2 3h3.2a2 2 0 0 1 2 2v9.5a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2V8.7a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4.4"/></svg></button>
 <button id="full" aria-label="全屏欣赏" title="全屏欣赏 (F)" aria-pressed="false"><svg viewBox="0 0 24 24"><path class="off" d="M3 9V4q0-1 1-1h5m6 0h5q1 0 1 1v5m0 6v5q0 1-1 1h-5m-6 0H4q-1 0-1-1v-5"/><path class="on" d="M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3"/></svg></button>
</nav>
<footer>
 <div id="hues" role="group" aria-label="粒子配色">
 <button class="hue" aria-pressed="true" style="--hi:#ffe6a9;--lo:#da7931;--gl:#ffbe5e72" title="琥珀流金" aria-label="琥珀流金"></button>
 <button class="hue" aria-pressed="false" style="--hi:#b6faee;--lo:#3373e6;--gl:#539aff82" title="冰晶极光" aria-label="冰晶极光"></button>
 <button class="hue" aria-pressed="false" style="--hi:#ffc2ca;--lo:#dd285e;--gl:#fe437f85" title="绯红星愿" aria-label="绯红星愿"></button>
 <button class="hue" aria-pressed="false" style="--hi:#bbffce;--lo:#00885e;--gl:#33e39871" title="翡翠森林" aria-label="翡翠森林"></button>
 </div>
 <div class="hint mouse"><svg viewBox="0 0 18 22"><rect x="2.5" y="1" width="13" height="20" rx="6.5"/><path d="M9 5v4"/></svg>拖动旋转<b></b>滚轮缩放</div>
 <div class="hint touch">拖动旋转<b></b>双指缩放</div>
 <div id="actions">
 <button id="make" title="许愿放烟花，也可以点树顶星 (W)" aria-label="许愿放烟花">
  <svg viewBox="0 0 26 26"><path d="M13 22c-1-7 1-12 5.5-14.2M9.6 20c0-5.6-2-8.4-5.2-9.7m10.6 8c1.6-3.8 3.9-5.7 7.3-5.9M11.7 12.4c0-3.5-1.3-5.8-3-7.3M4 16.5l2 1.4M14 7l.6-2.5M18.4 18.1l2.8-.3" stroke-width="1.45"/><path fill="currentColor" stroke="none" d="M20.3 1.3l.85 2.9 2.9.8-2.9.8-.85 2.9-.8-2.9-3-.8 3-.8ZM5 3.6l.6 1.8 1.7.5-1.7.5L5 8.2l-.6-1.8-1.7-.5 1.7-.5Z"/><circle cx="22.7" cy="9" r=".48"/><circle cx="3" cy="14" r=".36"/><circle cx="13" cy="2.4" r=".32"/></svg>
  <span>许愿<span class="long">放烟花</span></span>
 </button>
 <button id="morph" aria-pressed="false" title="切换形态 (空格)">
  <svg viewBox="0 0 24 24"><g transform="rotate(-33 12 12)"><ellipse cx="12" cy="12" rx="11" ry="4.8"/><ellipse cx="12" cy="12" rx="6.5" ry="2.45"/></g><path d="M6 2v5m-2.5-2.5h5M19 16v5m-2.5-2.5h5"/></svg>
  <span>化作星河</span>
 </button>
</div>
</footer>
<div id="blessing" role="status" aria-live="polite" aria-atomic="true"></div>
<div id="note" role="status" aria-live="polite"></div>
<!-- All scene elements, lettering, transitions and music are generated locally by code. -->
<script>@@script@@</script>
<!-- @@credits@@ -->
</body>
</html>
