// <good-part src="xxx/film.json"></good-part>
// 毋須設定：自動讀取所在網頁的底色、字體、主色、圓角和間距，並跟隨深淺色切換。
// 可選 panels="6"（顯示多少格）、theme="gallery | cinema | soft"（改用固定主題）。
// 牆面：無聲預覽按劇情次序一格帶動下一格，動兩輪便停。點一格或兩指拉開，該格在原位放大成播放器，由那一刻連聲播放；縮細便回到牆上。
// 手調（寫在網頁的 CSS）：--gp-bg --gp-text --gp-accent --gp-on-accent --gp-gap --gp-radius --gp-pad --gp-font --gp-weight
const CSS = `
:host{display:block;
--gp-bg:transparent;--gp-text:currentColor;--gp-accent:currentColor;--gp-on-accent:Canvas;--gp-gap:8px;--gp-radius:3px;--gp-pad:0px;--gp-font:inherit;--gp-weight:600;--gp-link:var(--gp-accent);--gp-button-radius:min(var(--gp-radius) * 2,24px)}
:host([theme=gallery]){--gp-bg:#fff;--gp-text:#1b1b1b;--gp-accent:#1b1b1b;--gp-on-accent:#fff;--gp-gap:16px;--gp-radius:0px;--gp-pad:clamp(16px,3.5vw,40px);--gp-font:"Songti TC","Noto Serif TC","Noto Serif HK","PMingLiU",Georgia,serif;--gp-weight:500}
:host([theme=cinema]){--gp-bg:#0b0b0d;--gp-text:#f2efe9;--gp-accent:#f2efe9;--gp-on-accent:#0b0b0d;--gp-gap:4px;--gp-radius:0px;--gp-pad:clamp(8px,1.6vw,16px);--gp-weight:500}
:host([theme=soft]){--gp-bg:#fff;--gp-text:#2a2233;--gp-accent:#5b3df5;--gp-on-accent:#fff;--gp-gap:12px;--gp-radius:16px;--gp-pad:clamp(12px,2.2vw,24px)}
*{box-sizing:border-box;min-width:0}
.root{container-type:inline-size;font-family:var(--gp-font);color:var(--gp-text);line-break:strict;overflow-wrap:break-word}
.sheet{background:var(--gp-bg);padding:var(--gp-pad);border-radius:calc(var(--gp-radius) + min(var(--gp-pad),var(--gp-radius)))}
.wall{position:relative}
.probe{position:absolute;width:var(--gp-gap);height:0;visibility:hidden}
button{font:inherit;color:inherit;cursor:pointer;margin:0;padding:0;border:0;background:none;text-align:start;-webkit-tap-highlight-color:transparent}
button:focus-visible{outline:2px solid var(--gp-accent);outline-offset:3px}
.cell,.text{position:absolute}
.cell,.node{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}.cell{overflow:hidden;border-radius:var(--gp-radius);background:#15151a;isolation:isolate}
.cell img,.cell video{position:absolute;height:auto;max-width:none;display:block}
.cell video{opacity:0;transition:opacity .25s}.cell.has video{opacity:1}
.cell[hidden],.text[hidden],.row button[hidden]{display:none}
.cell{transition:opacity .45s,filter .45s,transform .32s cubic-bezier(.2,1.5,.4,1)}.cell.press{transform:scale(.965);transition:opacity .45s,filter .45s,transform .12s ease-out}
.relay .cell:not(.live){opacity:.4;filter:saturate(.5)}
.relay .cell:not(.live):is(:hover,:focus-visible){opacity:1;filter:none}
.cell::before{content:"";position:absolute;z-index:2;right:14px;bottom:14px;border:solid transparent;border-width:8px 0 8px 13px;border-left-color:#fff;filter:drop-shadow(0 0 4px rgba(0,0,0,.75));opacity:0;transition:opacity .3s}
.cell:is(.live,:hover,:focus-visible)::before{opacity:1}
.cell i{position:absolute;z-index:2;left:0;bottom:0;height:3px;width:100%;background:#fff;transform:scaleX(var(--f,0));transform-origin:0 0;opacity:0;transition:opacity .3s}
.cell.live i{opacity:1}
.text{display:flex;flex-direction:column;justify-content:center;gap:8px;padding:0 4px;font-weight:var(--gp-weight);font-size:16px;line-height:1.5;text-wrap:balance}
.ask span:last-child{display:flex;align-items:center;gap:5px;font-size:14px;font-weight:600;color:var(--gp-link);font-variant-numeric:tabular-nums}.ask svg{width:16px;height:16px;margin-left:-3px;fill:currentColor}
.row{display:flex;align-items:center;gap:16px;margin-top:16px;min-height:44px}
.why{flex:1;font-size:14px;line-height:1.5;text-wrap:balance}
.row button{min-height:44px;font-size:14px;white-space:nowrap}
.row .main{padding:0 20px;background:var(--gp-accent);border-radius:var(--gp-button-radius)}
.row .main span{color:var(--gp-on-accent)}
.credit{display:inline-block;padding:8px 0;font-size:13px;line-height:1.5;color:inherit;opacity:.76;text-underline-offset:.3em}.sheet{overflow:clip}.wall{touch-action:pan-y;transform-origin:0 0}
dialog{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:none;overflow:clip;color:#fff;font:500 14px/1.4 system-ui,sans-serif;touch-action:none}
dialog::backdrop{background:none}
.veil{position:absolute;inset:0;background:#000}
.slit{position:absolute;left:0;right:0;background:#000}
.fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.glow:not(.lit){visibility:hidden}
.glow{z-index:5}.fx[popover]{position:fixed;margin:0;padding:0;border:0;max-width:none;max-height:none;background:none;overflow:hidden}
.wall.shaking :is(.cell,.text){transition:none;will-change:transform,opacity}
.off{display:none}
.wall.away :is(.cell,.text){visibility:hidden}
.player{position:absolute;inset:0;display:flex;flex-direction:column;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}
.screen{position:relative;flex:1;min-height:0;transform-origin:0 0;cursor:pointer}
.hold{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;transition:opacity .3s}
.hold.off{opacity:0}
.screen video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.player:fullscreen{background:#000}.player.wide{padding:0}.player.wide .screen{position:absolute;inset:0}.player.wide :is(.film,.ctrl){position:relative;z-index:2;transition:opacity .25s}.player.wide .film{margin-top:auto}.player.wide .film .ruler{position:relative;left:auto;right:auto;top:auto;margin:0 16px}.player.wide :is(.reel,.film::after){display:none}.player.wide .film::after{content:none}.player.wide::after{content:"";position:absolute;z-index:1;inset:auto 0 0;height:220px;background:linear-gradient(transparent,rgba(0,0,0,.6) 45%,rgba(0,0,0,.9));pointer-events:none;transition:opacity .25s}
.player.wide.rest{cursor:none}.player.wide.rest .screen{cursor:none}.player.wide.rest :is(.film,.ctrl){opacity:0!important;pointer-events:none}.player.wide.rest::after{opacity:0}
.tell{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:8px 16px;border-radius:6px;background:rgba(0,0,0,.8);font-size:16px;text-align:center;pointer-events:none}
.tell:empty{display:none}
.film{position:relative;margin-top:10px}
.film::after{content:"";position:absolute;z-index:2;left:50%;top:-4px;height:64px;width:2px;margin-left:-1px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.6);pointer-events:none}
.reel{overflow-x:scroll;overflow-y:hidden;scrollbar-width:none;cursor:grab;touch-action:pan-x;overscroll-behavior-x:contain;-webkit-user-select:none;user-select:none}
.reel::-webkit-scrollbar{display:none}.reel.grab{cursor:grabbing}
.reel:focus-visible{outline:2px solid #fff;outline-offset:3px}
.tape{position:relative;height:56px;margin:0 50%;background:#1b1b1f 0 0/100% 100% no-repeat}
.tape .leaf{position:absolute;top:0;bottom:0;background:0 0/100% 100% no-repeat}.tape b{position:absolute;top:0;height:7px;width:2px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.5)}
.ctrl{display:flex;align-items:center;gap:4px;padding:6px 8px}
.ctrl button{width:44px;height:44px;display:grid;place-items:center;border-radius:50%;color:#fff}
.ctrl button:hover{background:rgba(255,255,255,.14)}.ctrl button:focus-visible{outline-color:#fff;outline-offset:-3px}
.ctrl .rate{font-size:14px;font-weight:600;font-variant-numeric:tabular-nums}@media(max-width:479px){.ctrl .hop{display:none}.ctrl{gap:0}.ctrl button{width:42px}.clock{padding:0 4px;font-size:13px}}@media(max-width:389px){.rated{gap:0;padding:6px 4px}.rated .clock{padding:0 4px;font-size:13px}}.ctrl svg{width:22px;height:22px;fill:currentColor}
.clock{flex:1;padding:0 8px;font-variant-numeric:tabular-nums;white-space:nowrap}
.space{position:absolute;inset:0;isolation:isolate;overflow:hidden;--gp-ink:#f3f1ec;--gp-paper:#08090b;color:var(--gp-ink);font-family:var(--gp-font);touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none}.space.near{cursor:pointer}.space.drag{cursor:grabbing}
.stage,.mood,.words,.mood canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.mood{overflow:hidden;z-index:-1}.mood canvas{opacity:0}.ring{position:absolute;left:0;top:0;outline:2px solid var(--gp-ink);outline-offset:3px;pointer-events:none;opacity:0}
.w{position:absolute;left:0;top:0;text-wrap:balance}.w[hidden]{display:none}.w small{display:block;font-size:14px;line-height:1.5;font-weight:400;opacity:.76;font-variant-numeric:tabular-nums}
.say{font-size:26px;line-height:1.3;font-weight:var(--gp-weight)}.next{font-size:15px;line-height:1.42}.far{font-size:18px;font-weight:var(--gp-weight)}.gate .name{font-size:clamp(34px,11.4vw,46px);line-height:1.14;font-weight:var(--gp-weight)}.gate p{margin:10px 0 0;font-size:17px;line-height:1.55}
.list{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.dock{position:absolute;z-index:10;left:0;right:0;bottom:0;padding:0 var(--side,16px) calc(8px + env(safe-area-inset-bottom));display:grid;grid-template-columns:minmax(0,1fr);align-content:end;box-sizing:border-box;cursor:default;--soft:color-mix(in srgb,var(--gp-ink,#111) 13%,transparent);--line:color-mix(in srgb,var(--gp-ink,#111) 26%,transparent);--round:min(var(--gp-button-radius,6px),22px)}
.dock>:not(.ruler){opacity:var(--c,1)}.dock button{font-size:14px;white-space:nowrap}
.ops{display:flex;align-items:center;gap:14px}.ops button{height:44px;flex:none}.ops .now{display:flex;align-items:center;gap:8px;padding:0 18px 0 14px;background:var(--gp-ink);color:var(--gp-paper);border-radius:var(--round)}.now svg{width:18px;height:18px;fill:currentColor}.ops .now:active{opacity:.8}.part{flex:1;font-size:14px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;opacity:.76}.ops>:last-child{margin-left:auto}
.ruler{position:relative;height:56px;touch-action:none;cursor:ew-resize;-webkit-user-select:none;user-select:none;font-size:13px;line-height:18px;font-variant-numeric:tabular-nums}.ruler:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.ruler i,.ruler b{position:absolute;left:0;font-weight:inherit;font-style:normal;pointer-events:none}
.base,.done{bottom:10px;height:2px;width:100%;background:currentColor;opacity:.26}.done{opacity:1;transform-origin:0 0}
.got{bottom:10px;height:2px;width:100%;opacity:.4}.seg{bottom:9px;height:4px;width:100%;background:currentColor;opacity:.5;transform-origin:0 0;transition:transform .22s cubic-bezier(.3,.9,.3,1)}.tick{bottom:12px;width:2px;margin-left:-1px;height:30px;background:currentColor;opacity:.42;transform-origin:50% 100%}.tick.lit{opacity:1}.tick.shut{opacity:0}.tick{transition:opacity .2s}
.blade{bottom:6px;width:4px;margin-left:-2px;height:28px;border-radius:2px;background:var(--gp-mark,currentColor);transform-origin:50% 100%}
.ruler b{top:0;transform-origin:50% 100%}.now-t{font-weight:600!important}.end{opacity:.72}
.film .ruler{margin:0 16px;height:44px;color:#fff}.film .ruler b{display:none}.film .ruler{transform-origin:0 0}.film.same :is(.reel){opacity:var(--w);transform:translateY(var(--y))}.film.same::after{opacity:var(--w)}
@media(hover:hover) and (pointer:fine){.cell,.node{cursor:zoom-in}}
.tip{position:absolute;z-index:6;left:0;top:0;width:26px;height:26px;margin:-13px;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:-1.5px 0 1px rgba(255,40,60,.7),1.5px 0 1px rgba(40,110,255,.7),0 0 18px 5px rgba(255,255,255,.45);pointer-events:none;opacity:0}.cell:has(.how)::before{opacity:0!important}.cell .how{position:absolute;z-index:3;inset:auto 0 0;padding:36px 8px 12px;text-align:center;font-size:14px;line-height:1.4;font-weight:600;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.72));opacity:0}
.dark .cell{transform:translateY(14px) scale(.965);background:#0d0d11 radial-gradient(circle,rgba(255,255,255,.13) 0 .7px,transparent 1.1px) 0 0/4.4px 4.4px}.dark .cell img{opacity:0}.dark .cell::before{opacity:0!important}.fade .cell img{transition:opacity .5s}.fade .cell{transition:transform .7s cubic-bezier(.2,.9,.25,1)}.rise .cell{transition:none}.sweep{position:absolute;inset:auto;z-index:4;pointer-events:none}
@media(hover:hover) and (pointer:fine){.relay .cell:not(.live){opacity:.62;filter:saturate(.75)}.cell.hot{transform:scale(1.035);z-index:4;opacity:1!important;filter:none!important;box-shadow:0 14px 40px rgba(0,0,0,.3)}.cell.hot.press{transform:scale(.995)}.ops .now:hover{filter:brightness(1.25)}.row button:not(.main):hover{text-decoration:underline;text-underline-offset:.3em}.row .main:hover{filter:brightness(1.12)}.ops .now,.row .main{transition:transform .28s cubic-bezier(.2,1.5,.4,1),filter .2s}.ops .now:hover,.row .main:hover{transform:scale(1.03)}.ops .now:active,.row .main:active{transform:scale(.97)}.screen{cursor:grab}.screen:active{cursor:grabbing}.wide .screen{cursor:pointer}}
.lent .cell{visibility:hidden}
@media(min-width:680px){.say{font-size:38px}.next{font-size:17px}.far{font-size:22px}.gate .name{font-size:60px}.gate p{font-size:19px}.dock .ruler{height:48px}.film{z-index:2}.film .ruler{position:absolute;margin:0;left:284px;right:224px;top:62px}}
@media(max-height:480px){.film.lean{position:absolute;left:0;right:0;bottom:calc(56px + env(safe-area-inset-bottom))}.film.lean .reel,.film.lean::after{opacity:0;pointer-events:none;transition:opacity .2s}.film.lean.on .reel,.film.lean.on::after{opacity:1}.dock{grid-template-columns:minmax(0,1fr) auto;column-gap:24px;align-items:center;padding-bottom:4px}.part{display:none}.ruler{height:44px}.low .say{font-size:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.low .say small{display:inline;margin-right:8px}.low .gate .name{font-size:32px}.low .gate p{font-size:15px;margin-top:4px}.space .blade{height:20px}.space .ruler b{line-height:15px}}
@container(min-width:680px){.text{font-size:clamp(16px,1.8cqi,20px)}}
@container(max-width:479px){.row{flex-wrap:wrap;gap:4px 18px}.why{flex:1 0 100%;min-height:21px}.row .main{margin-left:auto}}
@media(prefers-reduced-motion:reduce){*,*::before{transition:none!important}}
`;
const WIDE = 680;                            // 元件闊於此數用電腦版面，否則用手機版面
const ICON = {
  play: 'M7 4.5v15l12.5-7.5z', pause: 'M6.5 5h4v14h-4zM13.5 5h4v14h-4z', prev: 'M6 5h2.4v14H6zM19 5v14L9.5 12z', next: 'M15.6 5H18v14h-2.4zM5 5v14l9.5-7z',
  sound: 'M4 9.2v5.6h3.6L13 19.4V4.6L7.6 9.2zM15.4 8.3v7.4a4.2 4.2 0 0 0 0-7.4z', mute: 'M4 9.2v5.6h3.6L13 19.4V4.6L7.6 9.2zM21.5 9.7l-1.4-1.4-2.1 2.1-2.1-2.1-1.4 1.4 2.1 2.1-2.1 2.1 1.4 1.4 2.1-2.1 2.1 2.1 1.4-1.4-2.1-2.1z',
  shrink: 'M10 4v6H4V7.8h2.3L3 4.5 4.5 3l3.3 3.3V4zM14 20v-6h6v2.2h-2.3l3.3 3.3-1.5 1.5-3.3-3.3V20z',
  grid: 'M4 4h9v7H4zM15 4h5v7h-5zM4 13h5v7H4zM11 13h9v7h-9z',
  full: 'M4 4h6v2.2H6.2V10H4zM14 4h6v6h-2.2V6.2H14zM4 14h2.2v3.8H10V20H4zM17.8 14H20v6h-6v-2.2h3.8z' };
const icon = (b, name, label) => { b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[name]}"/></svg>`; b.setAttribute('aria-label', label); };
const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n)), smooth = n => { n = clamp(n); return n * n * (3 - 2 * n); };
const CYCLES = 2;                            // 自動動兩輪便停
// 自動融合：由網頁上看得見的按鈕、連結、圖片和格線，讀出這個網站的風格
const rgba = c => { const x = rgba.x ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true }); x.clearRect(0, 0, 1, 1); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data]; };
const light = c => c.slice(0, 3).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
const ground = host => { for (let n = host.parentElement; n; n = n.parentElement) { const c = rgba(getComputedStyle(n).backgroundColor); if (c[3] > 200) return `rgb(${c.slice(0, 3)})`; } return '#fff'; };
function readSite(host) {
  const css = n => getComputedStyle(n), shown = n => n.offsetWidth > 0 && !host.contains(n), all = q => [...document.querySelectorAll(q)].filter(shown).slice(0, 80);
  let bg = [255, 255, 255, 255]; for (let n = host.parentElement; n; n = n.parentElement) { const c = rgba(css(n).backgroundColor); if (c[3] > 200) { bg = c; break; } }
  const hex = c => `rgb(${c.slice(0, 3)})`, mid = a => a.sort((x, y) => x - y)[a.length >> 1], out = {}, text = rgba(css(host).color);
  // 主色：先看實色按鈕，再看連結；要與底色分得開才採用
  const fills = all('button,[type=submit],[role=button],a[class*=btn],a[class*=button],a[class*=cta]').map(n => [rgba(css(n).backgroundColor), rgba(css(n).color)]).filter(([b]) => b[3] > 200 && contrast(b, bg) > 1.6);
  const vivid = c => Math.max(...c.slice(0, 3)) - Math.min(...c.slice(0, 3)), best = fills.sort((a, b) => vivid(b[0]) - vivid(a[0]))[0];
  const link = all('main a,article a,p a,a').map(n => rgba(css(n).color)).sort((a, b) => vivid(b) - vivid(a))[0];
  const accent = best ? best[0] : link && vivid(link) > 40 ? link : text, on = best && contrast(best[1], accent) >= 4.5 ? best[1] : contrast([255, 255, 255], accent) >= contrast([0, 0, 0], accent) ? [255, 255, 255] : [0, 0, 0];
  out['--gp-accent'] = hex(accent); out['--gp-on-accent'] = hex(on); out['--gp-link'] = contrast(accent, bg) >= 4.5 ? hex(accent) : 'currentColor';
  // 圓角：圖片和卡片優先；沒有便跟主按鈕。藥丸形按鈕代表圓潤風格，分格取 16px
  const pics = all('main img,article img,figure,main video,[class*=card],[class*=Card]').map(n => parseFloat(css(n).borderTopLeftRadius) || 0);
  const main = best && all('button,[type=submit],[role=button],a[class*=btn],a[class*=button],a[class*=cta]').find(n => hex(rgba(css(n).backgroundColor)) === hex(best[0]));
  const corner = main ? parseFloat(css(main).borderTopLeftRadius) || 0 : 3;
  out['--gp-radius'] = Math.min(24, pics.length ? mid(pics) : main && corner >= main.offsetHeight / 2 - 1 ? 16 : corner) + 'px';
  if (main) out['--gp-button-radius'] = css(main).borderTopLeftRadius;
  // 間距：取網站格線常用的間距，太闊會拆散分格，所以設上限
  const gaps = all('main *,section *,article *').slice(0, 80).filter(n => /grid|flex/.test(css(n).display) && n.children.length > 1).map(n => parseFloat(css(n).columnGap)).filter(v => v > 0);
  out['--gp-gap'] = Math.min(16, Math.max(4, gaps.length ? mid(gaps) / 2 : 8)) + 'px';
  const h = all('h1,h2,h3')[0]; out['--gp-weight'] = h && parseInt(css(h).fontWeight) < 600 ? 500 : 600;
  return `:host(:not([theme])){${Object.entries(out).map(([k, v]) => k + ':' + v).join(';')}}`;
}
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const TOUCH = () => matchMedia('(pointer:coarse)').matches, tried = n => { try { if (n != null) localStorage.setItem('gp-pinch', n); return +localStorage.getItem('gp-pinch') || 0; } catch { return n ?? 0; } };   // 兩指手勢示範過幾次
const wait = ms => new Promise(r => setTimeout(r, ms));
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };

// —— 光點：整個過場只用一種物料。畫面、背景、漣漪和粒子都由紅綠藍三色光點構成 ——
const VERT = `#version 300 es
in vec2 at; uniform vec4 box; uniform vec2 view; uniform float grow; out vec2 px;
void main(){ px = box.xy - grow + at * (box.zw + 2. * grow); gl_Position = vec4(px / view * vec2(2, -2) + vec2(-1, 1), 0, 1); }`;
const FRAG = `#version 300 es
precision highp float; in vec2 px; out vec4 o;
uniform sampler2D tex, words; uniform vec4 box, crop, crop2; uniform vec2 eye, size, size2; uniform vec3 tint;
uniform float radius, alpha, blur, line, dots, base, grid, time, wave, band, reach, swap; uniform int kind;
vec4 pick(sampler2D t, vec4 c, vec2 s, vec2 u, float b){          // b：模糊半徑（畫面 px），由縮圖層取樣，所以很輕
  vec2 per = c.zw * s / box.zw; float lod = max(0., log2(max(1., b * max(per.x, per.y) * .55))); vec2 e = min(exp2(lod) * .5 / s, c.zw * .49);
  vec4 sum = vec4(0); int n = b < .6 ? 1 : 7;
  for (int i = 0; i < n; i++) { float a = float(i) * 2.4, q = n == 1 ? 0. : sqrt(float(i) / 7.) * b; vec2 v = u + vec2(cos(a), sin(a)) * q / box.zw; sum += textureLod(t, clamp(c.xy + v * c.zw, c.xy + e, c.xy + c.zw - e), lod); }
  return sum / float(n);
}
vec2 near(vec2 p, float g){ vec2 s = vec2(g, g * 1.7320508), a = round(p / s) * s, b = (floor(p / s) + .5) * s; return distance(p, a) < distance(p, b) ? a : b; }
float flow(vec2 p){ float a = sin(p.x * .0085 + time * 1.3) * 1.5; return pow(.5 + .5 * sin(dot(p, vec2(.62, .78)) * .0125 + a - time * 2.6), 2.); }
void main(){
  vec2 half_ = box.zw * .5, q = abs(px - box.xy - half_) - half_ + radius; float sd = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - radius, soft = max(blur * 1.1, .55), body = 1. - smoothstep(-soft, soft, sd);
  if (kind == 2) { float a = alpha * (1. - smoothstep(line * .5, line * .5 + .8 + blur, abs(sd))); o = vec4(tint * a, a); return; }
  vec2 off[3] = vec2[3](vec2(0), vec2(grid * .5, grid * .2886751), vec2(grid * .5, -grid * .2886751)); vec3 led = vec3(0);
  float d = distance(px, eye), hit = exp(-pow((d - wave) / band, 2.)), m = clamp(dots * hit + base, 0., 1.);
  for (int i = 0; i < 3 && (kind == 1 || m > .004); i++) {
    vec2 c = near(px - off[i], grid) + off[i]; float dc = distance(c, eye), far = exp(-dc / reach * 2.1), v;
    if (kind == 1) { float rings = 0.; for (int j = 0; j < 3; j++) { float w = wave - float(j) * band * 1.9; if (w > 0.) rings += exp(-pow((dc - w) / band, 2.)) * exp(-w / reach * 1.5) * (1. - float(j) * .25); }
      v = textureLod(tex, crop.xy + (.5 + .42 * sin((c - eye) / reach * 1.4)) * crop.zw, 5.)[i]; v = (.3 + .95 * v) * (flow(c + float(i) * 16.) * far * 1.25 + rings * 1.15); }
    else { vec2 u = (c - box.xy) / box.zw; v = mix(pick(words, crop2, size2, u, 0.)[i], textureLod(tex, clamp(crop.xy + u * crop.zw, crop.xy, crop.xy + crop.zw), 2.5)[i], step(swap, 0.) + step(.001, swap) * smoothstep(band * .7, -band * .7, dc - wave)); }
    float rad = grid * .47 * sqrt(clamp(v, 0., 1.)); led[i] = (1. - smoothstep(rad - .9, rad + .5, distance(px, c))) * min(1., v * 1.5 + .06) * step(.012, v);
  }
  if (kind == 1) { vec3 c = led * alpha * body; float a = max(c.r, max(c.g, c.b)); o = vec4(c, a); return; }
  vec4 c = pick(tex, crop, size, (px - box.xy) / box.zw, blur);
  if (swap > 0.) c = mix(pick(words, crop2, size2, (px - box.xy) / box.zw, 0.), vec4(c.rgb, 1.), smoothstep(band * .7, -band * .7, d - wave));   // 文字格：光波經過之處，文字換成影片
  vec4 l = vec4(led * 1.45, max(c.a, max(led.r, max(led.g, led.b))));
  o = mix(c, l, m) * body * alpha;
}`;
const PV = `#version 300 es
in vec4 dot_; in vec4 ink; uniform vec2 view; uniform float dpr; out vec4 c; void main(){ c = ink; gl_Position = vec4(dot_.xy / view * vec2(2, -2) + vec2(-1, 1), 0, 1); gl_PointSize = dot_.z * dpr; }`;
const PF = `#version 300 es
precision mediump float; in vec4 c; out vec4 o; void main(){ float a = c.a * (1. - smoothstep(.32, .5, distance(gl_PointCoord, vec2(.5)))); o = vec4(c.rgb * a, a); }`;
// 摺頁：每一頁是影片的一個時刻，左右兩邊各有自己的遠近，所以一格接一格地折
const FV = `#version 300 es
in vec2 at; in vec3 l; in vec3 r; in vec4 crop; in vec4 look; uniform vec2 view; out vec2 uv; out vec2 m; out vec3 k; flat out vec4 c;
void main(){ vec3 e = mix(l, r, at.x); float w = 100. / max(e.z, .5); vec2 p = vec2(e.x, e.y + (at.y * 2. - 1.) * e.z); uv = crop.xy + at * crop.zw; m = at; c = crop; k = vec3(mix(look.x, look.y, at.x), look.z, look.w); gl_Position = vec4((p / view * vec2(2, -2) + vec2(-1, 1)) * w, 0, w); }`;
const FF = `#version 300 es
precision highp float; in vec2 uv, m; in vec3 k; flat in vec4 c; out vec4 o; uniform sampler2D tex; uniform vec2 size;
void main(){
  vec2 h = .6 / size, w = fwidth(m) + 1e-5; float lod = k.z; vec4 t = vec4(0); vec2 q = exp2(lod) * .6 / size;
  for (int i = 0; i < 4; i++) { vec2 d = vec2(i & 1, i >> 1) * 2. - 1.; t += texture(tex, clamp(uv + d * q * step(.05, lod), c.xy + h, c.xy + c.zw - h), lod); }
  float a = k.y * clamp(m.y / w.y, 0., 1.) * clamp((1. - m.y) / w.y, 0., 1.); vec3 ink = k.x > 9. ? mix(t.rgb, vec3(.92 * t.a), k.x - 10.) : t.rgb * k.x; o = vec4(ink, t.a) * .25 * a; }`;   // 文字：背景變暗時轉白
class Light {
  static make() { try { return new Light(); } catch { return null; } }     // 裝置不支援時回傳 null，改用簡單放大
  constructor() {
    const c = this.canvas = el('canvas', 'fx'), g = this.g = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!g) throw 0;
    const link = (v, f) => { const p = g.createProgram(); for (const [t, x] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(t); g.shaderSource(h, x); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw console.warn(g.getShaderInfoLog(h)); g.attachShader(p, h); } g.linkProgram(p); const u = {}; for (let i = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = g.getActiveUniform(p, i).name; u[n] = g.getUniformLocation(p, n); } return { p, u }; };
    this.quad = link(VERT, FRAG); this.point = link(PV, PF); this.leaf = link(FV, FF); this.va = g.createVertexArray(); g.bindVertexArray(this.va); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW);
    const at = g.getAttribLocation(this.quad.p, 'at'); g.enableVertexAttribArray(at); g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);
    this.pa = g.createVertexArray(); g.bindVertexArray(this.pa); this.pb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.pb); ['dot_', 'ink'].forEach((n, i) => { const l = g.getAttribLocation(this.point.p, n); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 4, g.FLOAT, false, 32, i * 16); });
    this.fa = g.createVertexArray(); g.bindVertexArray(this.fa); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); const la = g.getAttribLocation(this.leaf.p, 'at'); g.enableVertexAttribArray(la); g.vertexAttribPointer(la, 2, g.FLOAT, false, 0, 0);
    this.fb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.fb); [['l', 3, 0], ['r', 3, 12], ['crop', 4, 24], ['look', 4, 40]].forEach(([n, c, at]) => { const l = g.getAttribLocation(this.leaf.p, n); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, c, g.FLOAT, false, 56, at); g.vertexAttribDivisor(l, 1); });
    this.maps = {}; for (const n of ['film', 'wall', 'time', 'home']) { const t = g.createTexture(); this.maps[n] = { t, w: 1, h: 1 }; g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, null); }
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); this.dust = [];
  }
  load(name, src) { const g = this.g, m = this.maps[name], w = src.videoWidth || src.naturalWidth || src.width, h = src.videoHeight || src.naturalHeight || src.height; if (!w) return; g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.bindTexture(g.TEXTURE_2D, m.t); try { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); g.generateMipmap(g.TEXTURE_2D); m.w = w; m.h = h; } catch {} }
  begin(w, h, scale, time) { const g = this.g, c = this.canvas, W = Math.round(w * scale), H = Math.round(h * scale); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); this.w = w; this.h = h; this.scale = scale; g.useProgram(this.quad.p); g.bindVertexArray(this.va); g.uniform2f(this.quad.u.view, w, h); g.uniform1f(this.quad.u.time, time); }
  // 每件物件都是一個框：影片格、文字、線框、背景
  box(o) {
    const g = this.g, u = this.quad.u, v = { kind: 0, radius: 0, alpha: 1, blur: 0, line: 0, dots: 0, base: 0, grid: 7, wave: 0, band: 60, reach: 800, swap: 0, crop: [0, 0, 1, 1], crop2: [0, 0, 1, 1], eye: [0, 0], tint: [1, 1, 1], map: 'film', ...o }, m = this.maps[v.map], grow = v.blur * 1.3 + v.line + 2, b = v.box;
    if (v.alpha < .004 || b[0] - grow > this.w || b[1] - grow > this.h || b[0] + b[2] + grow < 0 || b[1] + b[3] + grow < 0) return;
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, m.t); g.uniform1i(u.tex, 0); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.maps.wall.t); g.uniform1i(u.words, 1); g.activeTexture(g.TEXTURE0);
    g.uniform1i(u.kind, v.kind); g.uniform2f(u.size, m.w, m.h); g.uniform2f(u.size2, this.maps.wall.w, this.maps.wall.h); g.uniform1f(u.grow, grow); for (const k of ['box', 'crop', 'crop2']) g.uniform4fv(u[k], v[k]); g.uniform2fv(u.eye, v.eye); g.uniform3fv(u.tint, v.tint);
    for (const k of ['radius', 'alpha', 'blur', 'line', 'dots', 'base', 'grid', 'wave', 'band', 'reach', 'swap']) g.uniform1f(u[k], k === 'radius' ? Math.min(v.radius, b[2] / 2, b[3] / 2) : v[k]);
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  }
  leaves(d, map) {
    if (!d.length) return; const g = this.g, m = this.maps[map], u = this.leaf.u; g.useProgram(this.leaf.p); g.uniform2f(u.view, this.w, this.h); g.uniform2f(u.size, m.w, m.h); g.uniform1i(u.tex, 0); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, m.t);
    g.bindVertexArray(this.fa); g.bindBuffer(g.ARRAY_BUFFER, this.fb); g.bufferData(g.ARRAY_BUFFER, new Float32Array(d), g.DYNAMIC_DRAW); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, d.length / 14); g.useProgram(this.quad.p); g.bindVertexArray(this.va);
  }
  // 粒子：由框邊射出，受阻力慢下來，越遠越細越淡；inward 時由外面收攏
  burst(n, [x, y, w, h], colors, power, inward) {
    for (let i = 0; i < n && this.dust.length < 320; i++) {
      const u = Math.random() * 2 * (w + h), top = u < w, right = !top && u < w + h, low = !top && !right && u < 2 * w + h, px = top ? x + u : right ? x + w : low ? x + u - w - h : x, py = top ? y : right ? y + u - w : low ? y + h : y + u - 2 * w - h;
      const cx = px - x - w / 2, cy = py - y - h / 2, len = Math.hypot(cx, cy) || 1, near = Math.random() ** 2, sp = power * (.2 + near), a = (Math.random() - .5), X = (cx * Math.cos(a) - cy * Math.sin(a)) / len, Y = (cx * Math.sin(a) + cy * Math.cos(a)) / len, full = colors[Math.floor(Math.random() * colors.length)], ch = i % 3, c = full.map((v, k) => k === ch ? Math.min(1, v + .35) : v * .3);
      this.dust.push({ x: inward ? px + X * sp * .34 : px, y: inward ? py + Y * sp * .34 : py, vx: inward ? -X * sp : X * sp, vy: inward ? -Y * sp : Y * sp, c, size: 2.5 + near * 9, life: (.5 + Math.random() * .7) * (inward ? .8 : 1), age: 0 });
    }
  }
  points(dt, fade = 1) {
    const g = this.g, drag = Math.exp(-3.1 * dt), d = []; this.dust = this.dust.filter(p => (p.age += dt) < p.life);
    for (const p of this.dust) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= drag; p.vy *= drag; const l = 1 - p.age / p.life; d.push(p.x, p.y, p.size * (.3 + .7 * l), 0, ...p.c, l * l * fade); }
    if (!d.length) return; g.useProgram(this.point.p); g.uniform2f(this.point.u.view, this.w, this.h); g.uniform1f(this.point.u.dpr, this.scale); g.bindVertexArray(this.pa); g.bindBuffer(g.ARRAY_BUFFER, this.pb); g.bufferData(g.ARRAY_BUFFER, new Float32Array(d), g.DYNAMIC_DRAW); g.drawArrays(g.POINTS, 0, d.length / 8);
  }
}

// —— 顯像：畫面本身化成紅綠藍光點，光帶由手指那邊掃過，經過之後便是清晰影片 ——
// 只蓋住未顯影的部分；清晰的部分透明，露出下面的真影片，所以交接時不會跳色
const GF = `#version 300 es
precision highp float; uniform vec4 box, pic, area; uniform vec2 view, tsize, fin; uniform float res, radius, D, front, gain, pitch, amp; uniform sampler2D tex; out vec4 o;
float rr(vec2 p) { vec2 h = box.zw * .5, q = abs(p - box.xy - h) - h + radius; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - radius; }
vec3 see(vec2 p, float lod) { return textureLod(tex, clamp((p - pic.xy) / pic.zw, .002, .998), lod).rgb; }
float way(vec2 p) { vec2 u = (p - area.xy) / area.zw, f = (fin - area.xy) / area.zw; float far = max(max(distance(fin, area.xy), distance(fin, area.xy + area.zw)), max(distance(fin, area.xy + vec2(area.z, 0.)), distance(fin, area.xy + vec2(0., area.w)))); return mix(dot(abs(u - step(.5, f)), vec2(.5)), distance(p, fin) / far, .5); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, view.y * res - gl_FragCoord.y) / res, mid = box.xy + box.zw * .5; float d = rr(p), s = way(clamp(p, box.xy, box.xy + box.zw));
  vec3 avg = textureLod(tex, vec2(.5), 9.).rgb, tint = mix(vec3(1.), avg / max(max(avg.r, max(avg.g, avg.b)), .06), .4);
  vec3 off = s - front - vec3(.05, .09, .13), band = exp(-off * off / .012) * gain; float mean = (band.r + band.g + band.b) / 3.;
  if (d > .8) { float h = exp(-d / 20.) * D * mean * .3; o = vec4(tint * h, 0.); return; }
  float x = s - front, push = amp * exp(-x * x / .022) * sin(x * 20. + .5); vec2 P = p - normalize(p - fin + .01) * push;   // 光波推開附近的光點
  float lod = log2(max(1., pitch * tsize.x / pic.z)), soft = mix(20., 12., clamp(mean, 0., 1.)); vec3 dots;
  for (int c = 0; c < 3; c++) {
    vec2 q = (P - mid) / pitch - float(c) * vec2(.5, .2887), R = vec2(1., 1.7321), a = mod(q, R) - R * .5, b = mod(q - R * .5, R) - R * .5, g = dot(a, a) < dot(b, b) ? a : b; vec2 at = mid + (q - g + float(c) * vec2(.5, .2887)) * pitch;
    float ink = pow(see(at, lod)[c], .85); dots[c] = exp(-dot(g, g) * soft) * (ink * (1.9 + 1.1 * band[c]) + band[c] * .5 * tint[c]);
  }
  dots = mix(dots, vec3(dot(dots, vec3(.333))), .16);
  vec3 ground = see(P, lod + 1.5) * (.3 + .3 * mean) + .055 + .1 * mean * tint, col = ground + dots * 1.25;
  float edge = min(20., min(box.z, box.w) * .12); col = mix(vec3(.045), col, smoothstep(0., edge, -d));
  float raw = D * smoothstep(front - .015, front + .06, s), glint = exp(-pow((s - front + .02) / .03, 2.)) * D * gain * .16, a = raw * clamp((.8 - d) * res, 0., 1.);
  float lens = D * smoothstep(.4, 2., amp) * exp(-pow((x + .1) / .075, 2.)) * smoothstep(0., 3., -d) * (1. - a);   // 光剛過的一帶，清晰畫面仍在晃動
  o = vec4(col * a + see(P, 0.) * lens + tint * glint * smoothstep(0., 8., -d), a + lens);
}`;
class Glow {
  static make() { if (Glow.one === undefined) try { Glow.one = new Glow(); } catch { Glow.one = null; } return Glow.one; }      // 裝置不支援便沒有光，其餘照舊
  constructor() {
    const c = this.canvas = el('canvas', 'fx glow'), g = this.g = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!g) throw 0; const p = this.p = g.createProgram();
    for (const [t, x] of [[g.VERTEX_SHADER, '#version 300 es\nin vec2 at; void main() { gl_Position = vec4(at, 0., 1.); }'], [g.FRAGMENT_SHADER, GF]]) { const h = g.createShader(t); g.shaderSource(h, x); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw console.warn(g.getShaderInfoLog(h)); g.attachShader(p, h); }
    g.linkProgram(p); g.useProgram(p); this.u = {}; for (const n of ['box', 'pic', 'area', 'view', 'tsize', 'fin', 'res', 'radius', 'D', 'front', 'gain', 'pitch', 'amp']) this.u[n] = g.getUniformLocation(p, n);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'at'); g.vertexAttribPointer(g.getAttribLocation(p, 'at'), 2, g.FLOAT, false, 0, 0);
    this.film = this.leaf();
    c.width = c.height = 2; g.drawArrays(g.TRIANGLES, 0, 3);   // 先跑一次，第一次按下去才不會頓
  }
  leaf() { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; }
  // 沒有光效時畫布一律不可見：WebKit 會保留最後一幀，畫布移到別處再放回來便會見到舊畫面
  get lit() { return this.canvas.classList.contains('lit'); }
  set lit(on) { this.canvas.classList.toggle('lit', on); }
  clear() { if (this.lit) { const g = this.g; g.disable(g.SCISSOR_TEST); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); this.lit = false; } }
  // u：0 是原來的格，1 是播放畫面。先化成光點，光帶再由手指那邊掃到另一邊
  draw(u, r, A, radius, src, finger, pace, rich) {
    const w = src.videoWidth || src.width; if (u <= .001 || u >= .999 || !rich || !w || this.off) return this.clear();
    const g = this.g, c = this.canvas, U = this.u, W = innerWidth, H = innerHeight, k = Math.min(devicePixelRatio || 1, 2) * (rich < 1 ? .6 : 1), cw = Math.round(W * k), ch = Math.round(H * k); if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
    g.bindTexture(g.TEXTURE_2D, this.film); try { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); g.generateMipmap(g.TEXTURE_2D); } catch { this.off = true; return this.clear(); }   // 影片在別的網域而又不准讀取
    g.viewport(0, 0, cw, ch); g.disable(g.SCISSOR_TEST); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); const m = 64; g.enable(g.SCISSOR_TEST); g.scissor((r[0] - m) * k, (H - r[1] - r[3] - m) * k, Math.max(0, (r[2] + 2 * m) * k), Math.max(0, (r[3] + 2 * m) * k));
    this.gain = mixn(this.gain ?? .6, .6 + .4 * clamp(pace / 2.2), .25);
    g.uniform4f(U.box, ...r.slice(0, 4)); g.uniform4f(U.area, ...r.slice(0, 4)); g.uniform4f(U.pic, r[0] - r[5] * r[4], r[1] - r[6] * r[4] / A, r[4], r[4] / A); g.uniform2f(U.view, W, H); g.uniform2f(U.tsize, w, src.videoHeight || src.height); g.uniform2f(U.fin, clamp(finger[0], r[0], r[0] + r[2]), clamp(finger[1], r[1], r[1] + r[3])); g.uniform1f(U.res, k);
    this.amp = mixn(this.amp ?? 0, clamp(pace * 3.2, 0, 11), .3); g.uniform1f(U.amp, this.amp); g.uniform1f(U.radius, Math.min(radius, r[2] / 2, r[3] / 2)); g.uniform1f(U.D, smooth(u / .24)); g.uniform1f(U.front, mixn(-.16, 1.08, smooth((u - .2) / .78))); g.uniform1f(U.gain, this.gain); g.uniform1f(U.pitch, mixn(3.4, 9, smooth(u / .7))); g.drawArrays(g.TRIANGLES, 0, 3); this.lit = true;
  }
  // 入場：一道光橫跨整面牆，各格由光點變成清晰畫面。cells 是 { b, pic, src }，座標以畫布左上角為準
  wall(cells, W, H, seen, radius) {
    const g = this.g, c = this.canvas, U = this.u, k = Math.min(devicePixelRatio || 1, 2); c.width = Math.round(W * k); c.height = Math.round(H * k);
    try { for (const o of cells) { o.t = this.leaf(); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, o.src); g.generateMipmap(g.TEXTURE_2D); } } catch { cells.forEach(o => g.deleteTexture(o.t)); return null; }
    return { draw: (u, gain = 0, amp = 0) => {
      this.clear(); g.viewport(0, 0, c.width, c.height); g.enable(g.SCISSOR_TEST); this.lit = true; g.uniform4f(U.area, 0, 0, W, seen); g.uniform2f(U.view, W, H); g.uniform2f(U.fin, W * .1, 0); g.uniform1f(U.res, k); g.uniform1f(U.D, 1); g.uniform1f(U.front, u); g.uniform1f(U.gain, gain); g.uniform1f(U.amp, amp); g.uniform1f(U.pitch, 4.4);
      for (const { b, pic, src, t } of cells) { g.bindTexture(g.TEXTURE_2D, t); const x = Math.floor(b[0] * k), y = Math.floor((H - b[1] - b[3]) * k); g.scissor(x, y, Math.ceil(b[2] * k) + 1, Math.ceil(b[3] * k) + 1); g.uniform4f(U.box, ...b); g.uniform4f(U.pic, ...pic); g.uniform2f(U.tsize, src.naturalWidth, src.naturalHeight); g.uniform1f(U.radius, Math.min(radius, b[2] / 2, b[3] / 2)); g.drawArrays(g.TRIANGLES, 0, 3); }
    }, end: () => { this.clear(); cells.forEach(o => g.deleteTexture(o.t)); c.remove(); c.style.cssText = ''; } };
  }
}

// —— 動作風格：由起動到收尾各有性格。共同底線：形狀不變、不來回彈、到位後約半秒內平復 ——
// speed 彈簧力度；ease 1 為完全不衝過頭；dots 光點；photo 前後時刻的畫面；frame 線框；blur 景深
const MOTION = {
  fold: { speed: 4.2, ease: .8, dots: 0, photo: 0, frame: 0, blur: 1, last: .34, fold: 1 },         // 摺起的影片
  space: { speed: 5.4, ease: .92, dots: 0, photo: 0, frame: 0, blur: 0, last: 0 },         // 影片空間：牆、空間、播放三層
  reveal: { speed: 12.5, ease: 1, kick: 3.4, dots: 0, photo: 0, frame: 0, blur: 0, last: 0, glow: 1 }, // 顯像：與影片空間相同，進出播放時畫面化成光再顯影
  cinema: { speed: 8.5, ease: .8, dots: 0, photo: .55, frame: 0, blur: 1.5, last: .42 },   // 電影鏡頭（沒有全片地圖時的預設）
  sharp: { speed: 11, ease: .8, dots: 0, photo: 0, frame: 0, blur: 0, last: .3 },          // 銳利
  dots: { speed: 8, ease: .8, dots: 1, photo: 1, frame: 1, blur: 1, last: .6 },            // 光點
};
const SPACES = ['space', 'reveal'];           // 這些風格都有影片空間
class Rest {                                 // 到位後的收尾；d 是與焦點的距離，越遠越遲、越弱
  constructor(kind) { this.kind = MOTION[kind] ? kind : 'cinema'; this.style = MOTION[this.kind]; this.t = Infinity; }
  get live() { return this.t < this.style.last; }
  get left() { return this.live ? 1 - smooth(this.t / this.style.last) : 0; }
  get glow() { return this.kind === 'dots' && this.live ? Math.exp(-this.t / .09) * this.left : 0; }
  push(d) { const x = Math.max(0, this.t - .1 * d) / .085; return this.kind === 'dots' && this.live ? x * Math.exp(1 - x) * Math.exp(-1.2 * d) * (1 - smooth((this.t - .4) / .2)) : 0; }   // 推開一下便回位
  lit(d) { return this.kind === 'sharp' ? .75 + .25 * smooth((this.t - .1 * d) / .18) : 1; }           // 旁邊的格由近至遠亮起
}

const mixn = (a, b, k) => a + (b - a) * k;
// 時間尺：全片長度就是尺的長度，每個時刻一條刻度。影片空間和播放器共用
class Ruler {
  constructor(length, T, label, parts) {
    this.D = length; this.T = T; this.parts = parts; const R = this.root = el('div', 'ruler'); R.tabIndex = 0; for (const [a, x] of Object.entries({ role: 'slider', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': Math.round(length) })) R.setAttribute(a, x);
    this.base = el('i', 'base'); this.done = el('i', 'done'); this.ticks = T.map(() => el('i', 'tick')); this.blade = el('i', 'blade'); this.now = el('b', 'now-t'); this.ends = [0, length].map(t => el('b', 'end', mmss(t))); this.seg = el('i', 'seg'); this.got = el('i', 'got'); R.append(this.base, this.got, this.seg, this.done, ...this.ticks, this.blade, ...this.ends, this.now); this.grip = 0; this.down = false;
    const x = e => { const v = clamp(e.clientX - R.getBoundingClientRect().left, 0, this.W || 1); if (this.hand == null || Math.abs(v - this.hand) > 5) { this.hand = v; this.rested = performance.now(); } return v; };
    this.feel = x; R.addEventListener('pointerdown', e => { if (!e.isPrimary || !this.W || this.start?.() === false) return; this.down = true; R.setPointerCapture?.(e.pointerId); this.move(x(e)); });
    R.addEventListener('pointermove', e => { if (this.down && e.isPrimary) this.move(x(e)); });
    for (const n of ['pointerup', 'pointercancel']) R.addEventListener(n, e => { if (!this.down || !e.isPrimary) return; this.down = false; this.end(); });
    R.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); this.key(d); } });
  }
  // 換一批刻度（重點／全部）；parts 是每章在 T 內的首尾位置和開始時間
  set(T, parts) { this.T = T; this.parts = parts; this.ticks.forEach(n => n.remove()); this.ticks = T.map(() => el('i', 'tick')); this.blade.before(...this.ticks); this.W = 0; this.share = null; this.span = null; }
  part(i) { return this.parts.findIndex(p => i >= p.from && i <= p.to); }
  aim(c) { const P = this.parts, W = this.W || 1, least = 16 / W, D = P.map((p, i) => i === c ? 0 : p.end - p.t), all = D.reduce((a, b) => a + b, 0) || 1, F = P.length < 2 ? 1 : Math.max(.5, 1 - Math.max(.34, least * (P.length - 1) * 1.5)), raw = D.map((d, i) => i === c ? 0 : Math.max(least, d / all * (1 - F))), sum = raw.reduce((a, b) => a + b, 0) || 1; return raw.map((x, i) => i === c ? F : x / sum * (1 - F)); }
  spread() {                                 // 由各章的闊度算出每條刻度的位置
    const W = this.W, T = this.T, X = [], K = []; let a = 0;
    this.parts.forEach((p, c) => { const b = a + this.share[c] * W, n = p.to - p.from + 1, m = Math.min(12, (b - a) / (n + 1)); for (let i = p.from; i <= p.to; i++) X[i] = a + (T[i] - p.t) / (p.end - p.t) * (b - a); if (c === this.wideAt) { for (let i = p.from + 1; i <= p.to; i++) X[i] = Math.max(X[i], X[i - 1] + m); for (let i = p.to; i >= p.from; i--) X[i] = Math.min(X[i], (i === p.to ? b + m * .3 : X[i + 1]) - m); } K.push([p.t, a]); if (c === this.wideAt) for (let i = p.from; i <= p.to; i++) if (T[i] > p.t) K.push([T[i], X[i]]); a = b; });
    K.push([this.D, W]); this.X = X; this.K = K; this.old = null; this.has = null;
  }
  // 太貼的刻度推開少許，手指才分得開；其餘位置照時間比例
  fit() { const W = this.root.clientWidth; if (!W || W === this.W) return W; this.W = W; if (this.parts) { this.wide = this.ends[1].offsetWidth; this.wideAt ??= 0; this.wideAt = Math.min(this.wideAt, this.parts.length - 1); this.share = this.aim(this.wideAt); this.spread(); return W; } const n = this.T.length, m = Math.min(12, W / (n + 1)), X = this.T.map(t => t / this.D * W); for (let i = 1; i < n; i++) X[i] = Math.max(X[i], X[i - 1] + m); for (let i = n - 1; i >= 0; i--) X[i] = Math.min(X[i], (i === n - 1 ? W + m * .5 : X[i + 1]) - m); this.X = X; this.K = [[0, 0], ...this.T.map((t, i) => [t, X[i]]).filter(k => k[0] > 0), [this.D, W]]; this.wide = this.ends[1].offsetWidth; return W; }
  map(v, a, b) { const K = this.K; let i = 1; while (i < K.length - 1 && v > K[i][a]) i++; const p = K[i - 1], q = K[i]; return mixn(p[b], q[b], q[a] === p[a] ? 1 : clamp((v - p[a]) / (q[a] - p[a]))); }
  x(t) { return this.map(t, 0, 1); } t(x) { return this.map(x, 1, 0); }
  // 已載入的部分畫成較實的線；跳看過的片段可以有幾截
  load(ranges) { if (!this.fit()) return; const key = this.W + ranges.map(r => r.map(t => t.toFixed(1))).join(); if (key === this.has) return; this.has = key; const at = t => (this.x(t) / this.W * 100).toFixed(2) + '%'; this.got.style.background = ranges.length ? `linear-gradient(90deg,transparent 0,${ranges.map(([a, b]) => `transparent ${at(a)},currentColor ${at(a)},currentColor ${at(b)},transparent ${at(b)}`).join(',')})` : 'none'; }
  // 第幾個時刻（可以是小數），與位置互換
  place(u) { const i = clamp(Math.floor(u), 0, this.X.length - 1), j = Math.min(this.X.length - 1, i + 1); return mixn(this.X[i], this.X[j], smooth((u - i - .3) / .4)); }
  unit(x) { const X = this.X; if (this.parts) { let a = 0, c = 0; while (c < this.parts.length - 1 && x > a + this.share[c] * this.W) a += this.share[c++] * this.W; const p = this.parts[c]; if (c !== this.wideAt) return p.from; let i = p.from; while (i < p.to - 1 && x > X[i + 1]) i++; return p.to === p.from ? p.from : clamp(i + (x - X[i]) / (X[i + 1] - X[i]), p.from, p.to); } let i = 0; while (i < X.length - 2 && x > X[i + 1]) i++; return X.length < 2 ? 0 : clamp(i + (x - X[i]) / (X[i + 1] - X[i]), 0, X.length - 1); }
  draw(x, on, lit, dt = .016, time) {
    const W = this.fit(); if (!W) return false; let moving = false;
    if (this.parts && (!this.down && !this.hover || performance.now() - this.rested > 280)) { const c = Math.max(0, this.part(on)); if (c !== this.wideAt) { this.wideAt = c; moving = true; } const S = this.aim(c), k = 1 - Math.exp(-10 * dt); S.forEach((v, i) => { const d = v - this.share[i]; if (Math.abs(d) > .0008) { this.share[i] += d * k; moving = true; } }); if (moving) { this.spread(); if (this.down) this.move(this.hand); if (time != null) x = this.place(on); else x = this.x(this.nowAt ?? 0); } }
    const to = this.down || this.lift ? 1 : 0, d = to - this.grip; this.grip = Math.abs(d) < .01 ? to : this.grip + d * (1 - Math.exp(-14 * dt)); const g = this.grip;
    this.ticks.forEach((n, i) => { const far = (this.X[i] - x) / 24, h = (i === on ? 12 : 8) * (this.parts && this.parts[this.part(i)].from === i ? 1.3 : 1) + 15 * g * Math.exp(-far * far); n.style.transform = `translateX(${this.X[i]}px) scaleY(${h / 30})`; n.classList.toggle('lit', lit(i)); if (this.parts) { const c = this.part(i); n.classList.toggle('shut', c !== this.wideAt && this.parts[c].from !== i); } });
    let a = on, b = on; const n = this.X.length - 1; while (a > 0 && lit(a - 1)) a--; while (b < n && lit(b + 1)) b++; const from = a ? this.X[a] : 0, to2 = b < n ? this.X[b + 1] - 5 : W; if (this.span !== a * 99 + b || this.old !== W) { this.span = a * 99 + b; this.old = W; this.seg.style.cssText = a || b < n ? `transform:translateX(${from}px) scaleX(${Math.max(4, to2 - from) / W})` : 'opacity:0'; }
    this.blade.style.transform = `translateX(${x}px) scaleY(${1 + .28 * g})`; this.done.style.transform = `scaleX(${x / W})`;
    const t = time ?? this.t(x), s = mmss(t), w = this.wide; if (this.said !== s) { this.said = s; this.now.textContent = s; this.root.setAttribute('aria-valuenow', Math.round(t)); this.root.setAttribute('aria-valuetext', s); }
    const z = 1 + .4 * g, at = clamp(x - w / 2, w * (z - 1) / 2, W - w - w * (z - 1) / 2); this.now.style.transform = `translate(${at}px,${-4 * g}px) scale(${z})`; this.ends[0].style.opacity = .72 * smooth((at - w - 4) / 16); this.ends[1].style.opacity = .72 * smooth((W - w - at - w - 4) / 16); this.ends[1].style.transform = `translateX(${W - w}px)`;
    return moving || this.grip !== to || !!this.parts && (this.down || this.hover);
  }
}
// —— 走進主題：一個畫布畫出整個空間 ——
const SV = `#version 300 es
in vec2 at; uniform vec2 view, size, mid, rot; out vec2 uv, px; void main() { uv = at; px = at * size; vec2 q = (at - .5) * size; float cy = cos(rot.y), sy = sin(rot.y), cx = cos(rot.x), sx = sin(rot.x); vec3 p = vec3(q.x * cy, q.y, -q.x * sy); p = vec3(p.x, p.y * cx - p.z * sx, p.y * sx + p.z * cx); float w = 1. - p.z / max(view.x, 900.); vec2 s = mid + p.xy / w; gl_Position = vec4((s / view * 2. - 1.) * vec2(1., -1.) * w, 0., w); }`;
const SF = `#version 300 es
precision highp float; in vec2 uv, px; uniform sampler2D tex; uniform vec4 crop, cell, lim; uniform vec2 size; uniform float D, pitch, lit, alpha, split, res, dir, scrim, radius; out vec4 o;
vec3 im(vec2 u, float l) { return textureLod(tex, clamp(cell.xy + (crop.xy + clamp(u, .002, .998) * crop.zw) * cell.zw, lim.xy, lim.zw), l).rgb; }
void main() {
  vec2 h = size * .5, q = abs(px - h) - h + radius; float edge = clamp(.5 - (length(max(q, 0.)) + min(max(q.x, q.y), 0.) - radius) * res, 0., 1.), dense = crop.z * cell.z * float(textureSize(tex, 0).x) / size.x, base = max(0., log2(dense / res));
  float k = smoothstep(0., 1., D * 1.7 - .56 * mix(uv.y, 1. - uv.y, dir) - uv.x * .14); vec2 sh = vec2(0., split / size.y); vec3 clear = im(uv, base); if (abs(split) > .3) clear = vec3(im(uv + sh, base).r, clear.g, im(uv - sh, base).b); vec3 col = clear;
  if (k > .001) {
    float l = log2(max(1., pitch * dense)); vec3 dots;
    for (int c = 0; c < 3; c++) { vec2 off = float(c) * vec2(.5, .2887), u = px / pitch - off, R = vec2(1., 1.7321), a = mod(u, R) - R * .5, b = mod(u - R * .5, R) - R * .5, g = dot(a, a) < dot(b, b) ? a : b; dots[c] = exp(-dot(g, g) * mix(9., 20., k)) * pow(im((u - g + off) * pitch / size, l)[c], .8) * 2.6; }
    dots = mix(dots, vec3(dot(dots, vec3(.333))), .12); col = mix(clear, dots + im(uv, l + 1.) * .1, k) + dots * k * (1. - k) * 1.8;
  }
  o = vec4(col * lit * mix(1., .16, scrim * smoothstep(.3, .86, uv.y)), 1.) * edge * alpha;
}`;
class Scene {
  static make() { if (Scene.one === undefined) try { Scene.one = new Scene(); } catch { Scene.one = null; } return Scene.one; }     // 裝置不支援便沒有第二層，其餘照舊
  constructor() {
    const c = this.canvas = el('canvas', 'stage'), g = this.g = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!g) throw 0; const p = g.createProgram();
    for (const [t, x] of [[g.VERTEX_SHADER, SV], [g.FRAGMENT_SHADER, SF]]) { const h = g.createShader(t); g.shaderSource(h, x); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw console.warn(g.getShaderInfoLog(h)); g.attachShader(p, h); }
    g.linkProgram(p); g.useProgram(p); this.u = {}; for (const n of ['view', 'size', 'mid', 'rot', 'crop', 'cell', 'lim', 'D', 'pitch', 'lit', 'alpha', 'split', 'res', 'dir', 'scrim', 'radius']) this.u[n] = g.getUniformLocation(p, n);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); const at = g.getAttribLocation(p, 'at'); g.enableVertexAttribArray(at); g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); this.store = new Map();
    c.addEventListener('webglcontextlost', () => { c.remove(); Scene.one = undefined; });
  }
  for(host) { if (this.host !== host) { for (const o of this.store.values()) if (o.t) this.g.deleteTexture(o.t); this.store.clear(); this.host = host; } return this; }
  // 圖到了才上載；離開視線太遠的會放走
  get(url, done) { let o = this.store.get(url); if (!o) { o = { im: new Image() }; this.store.set(url, o); o.im.crossOrigin = 'anonymous'; o.im.decoding = 'async'; o.im.onload = () => { if (this.store.get(url) !== o) return; this.put(o); done?.(o); }; o.im.onerror = () => this.store.delete(url); o.im.src = url; } return o.t ? o : null; }
  put(o) { const g = this.g; o.t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, o.t); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, o.im); g.generateMipmap(g.TEXTURE_2D); o.born = performance.now(); }
  drop(url) { const o = this.store.get(url); if (o) { if (o.t) this.g.deleteTexture(o.t); this.store.delete(url); } }
  begin(W, H, k) { this.W = W; this.H = H; const g = this.g, c = this.canvas, w = Math.round(W * k), h = Math.round(H * k); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } g.viewport(0, 0, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform2f(this.u.view, W, H); g.uniform1f(this.u.res, k); }
  // r：左、上、闊、高，然後是整格影片在這個倍數下有多闊、由哪裡開始取景
  quad(r, A, pic, { D = 0, al = 1, lit = 1, rx = 0, ry = 0, split = 0, dir = 1, scrim = 0, radius = 0, pitch } = {}) { if (al < .004 || !pic || r[0] > this.W || r[1] > this.H || r[0] + r[2] < 0 || r[1] + r[3] < 0) return; const g = this.g, U = this.u; g.bindTexture(g.TEXTURE_2D, pic.t); g.uniform2f(U.size, r[2], r[3]); g.uniform2f(U.mid, r[0] + r[2] / 2, r[1] + r[3] / 2); g.uniform2f(U.rot, rx, ry); g.uniform4f(U.crop, r[5], r[6], r[2] / r[4], r[3] / r[4] * A); g.uniform4f(U.cell, ...pic.cell); g.uniform4f(U.lim, ...pic.lim); D = clamp(D); g.uniform1f(U.D, D); g.uniform1f(U.pitch, pitch || mixn(3.2, 5.2, D)); g.uniform1f(U.lit, lit); g.uniform1f(U.alpha, al); g.uniform1f(U.split, split); g.uniform1f(U.dir, dir); g.uniform1f(U.scrim, scrim); g.uniform1f(U.radius, Math.min(radius, r[2] / 2, r[3] / 2)); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
}
const sm = (a, b, x) => smooth((x - a) / (b - a));
class Space {
  constructor(host) {
    const f = this.f = host, m = this.m = host.d.map, M = this.M = m.moments, D = f.d.video.duration, t = f.t.bind(f), box = this.box = el('div', 'space'); this.A = m.w / m.h; this.order = this.all = M.map((_, i) => i).sort((a, b) => M[a].t - M[b].t);
    // 站：每個主題先有一道門，之後是那個主題的每一刻
    const by = (a, b) => M[a].t - M[b].t, teams = (m.chapters || m.topics || [{ name: f.d.title, items: this.all, gist: m.gist }]).map(g => ({ ...g, items: [...g.items].sort(by) })), flat = teams.flatMap(g => g.items), run = flat.every((i, k) => !k || M[i].t >= M[flat[k - 1]].t);
    this.words = el('div', 'words'); const word = (cls, ...n) => { const e = el('div', 'w ' + cls); e.append(...n); e.hidden = true; this.words.append(e); return e; }, small = s => el('small', '', s); this.st = []; this.doors = [];
    teams.forEach((g, j) => {
      const at = j && run ? M[g.items[0]].t : 0, end = run && teams[j + 1] ? M[teams[j + 1].items[0]].t : D, d = m.doors?.[j], lead = d?.i ?? g.items.find(i => M[i].big) ?? g.items[0], name = el('div', 'name', g.name); name.setAttribute('role', 'heading'); name.setAttribute('aria-level', 2);
      const o = { door: true, c: j, i: g.items[0], lead, name: g.name, items: g.items, src: d?.src, box: d?.box, h: word('gate', ...(run ? [small(`${mmss(at)} – ${mmss(end)}`)] : []), name, ...(g.gist ? [el('p', '', g.gist)] : [])), n: word('next far', g.name) }; this.doors.push(o); this.st.push(o); for (const i of g.items) this.st.push({ c: j, i, m: M[i], h: word('say', small(mmss(M[i].t)), M[i].say), n: word('next', small(mmss(M[i].t)), M[i].say) });
    });
    let side = 1; this.st.forEach((o, k) => { o.k = k; o.s = side = -side; o.hot = 0; if (o.door) this.doors[o.c].k = k; }); this.where = []; this.st.forEach(o => { if (!o.door) this.where[o.i] = o.k; });
    Object.assign(this, { c: 0, v: 0, to: 0, cur: 0, X: 0, tX: 0, vX: 0, ghost: null, at0: 0, focus: this.st[0].i, over: null, px: 0, py: 0, tx: 0, ty: 0, u: 0, goU: 0, lap: 0, since: 0, vivid: 0, spots: [] });
    // 讀屏和鍵盤用的清單；畫面上看不見，但每一格都去得到
    const list = this.list = el('div', 'list'); this.st.forEach(o => { const b = o.b = el('button', '', o.door ? o.name : this.f.pair(M[o.i].say, t('由 {0} 播放', mmss(M[o.i].t)))); b.tabIndex = o.k ? -1 : 0; b.onclick = () => o.door ? this.go(o.k + 1) : this.play(o.i); b.onfocus = () => { if (f.keyed && f.goal === .5 && o.k !== this.at0) this.go(o.k); }; list.append(b); }); this.nodes = M.map((_, i) => ({ n: this.st[this.where[i]].b, i }));
    this.mood = el('div', 'mood'); this.doors.forEach(o => { this.mood.append(o.bg = el('canvas')); });
    const dock = this.dock = el('div', 'dock'), ops = el('div', 'ops'), now = this.now = el('button', 'now'), out = el('button', '', t('返回文章')); this.part = el('div', 'part'); this.part.setAttribute('aria-live', 'polite');
    now.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON.play}"/></svg><span></span>`; now.lastChild.textContent = m.chapters ? t('看重點 {0}', mmss(f.short().reduce((a, x) => a + x[1] - x[0], 0))) : t('播放'); now.onclick = () => { f.brief = !!m.chapters; this.play(this.focus); }; out.onclick = () => f.close(); ops.append(now, this.part, out);
    this.rule = new Ruler(D, this.order.map(i => M[i].t), t('時間尺，左右拖動'), f.parts(this.order)); dock.append(this.rule.root, ops); this.ring = el('div', 'ring'); box.append(this.mood, this.words, this.ring, dock, list); this.controls();
  }
  get gate() { return !!this.st[this.at0].door; }
  get home() { const o = this.st[this.at0]; return o.door ? o.lead : o.i; }
  get rested() { return !this.drag && !this.sliding && Math.abs(this.to - this.c) < .02 && Math.abs(this.v) < .15 && this.X === this.tX; }
  get calm() { return this.rested && this.f.p === .5 && this.f.goal === .5; }
  // —— 圖 ——
  href(s) { return this.f.href(s); }
  got() { this.dirty = true; }
  pic(i) { const m = this.m, x = this.M[i], n = this.M.length, S = this.scene, near = m.pages && Math.abs(x.p - this.cur) <= 1, make = (o, k, cols, count, im) => { const rows = Math.ceil(count / cols), a = 1 / cols, b = 1 / rows, X = k % cols * a, Y = Math.floor(k / cols) * b, dx = a * .003, dy = b * .003; return { t: o.t, born: o.born, im: o.im, src: [k % cols, Math.floor(k / cols)], cell: [X, Y, a, b], lim: [X + dx, Y + dy, X + a - dx, Y + b - dy], cols, rows }; }, done = () => this.got();
    if (!m.pages) { const o = S.get(this.href(m.src), done); return o && make(o, i, m.cols, n); } const P = m.pages[x.p], big = near && S.get(this.href(P.src), done); if (big) return make(big, x.k, P.cols, P.n ?? this.doors[x.p].items.length); const o = S.get(this.href(m.small.src), done); return o && make(o, i, m.small.cols, n); }
  face(o) { if (o.src) { const p = this.scene.get(this.href(o.src), () => this.got()); if (p) { const [x, y, w, h] = o.box; return { ...p, cell: [-x / w, -y / h, 1 / w, 1 / h], lim: [.002, .002, .998, .998] }; } } return this.pic(o.lead); }
  tidy() { const S = this.scene; if (this.kept === this.cur) return; this.kept = this.cur; this.doors.forEach((o, j) => { if (Math.abs(j - this.cur) > 2) { if (o.src) S.drop(this.href(o.src)); if (this.m.pages) S.drop(this.href(this.m.pages[j].src)); } else if (this.m.pages && Math.abs(j - this.cur) > 1) S.drop(this.href(this.m.pages[j].src)); }); }
  tone(o) { if (o.toned || !this.scene) return; const p = this.face(o); if (!p || o.src && !p.im) return; o.toned = true; const a = el('canvas'), b = o.bg; a.width = 7; a.height = 9; const w = p.im.naturalWidth, h = p.im.naturalHeight, [cx, cy] = p.src || [0, 0], cw = w / (p.cols || 1), ch = h / (p.rows || 1); a.getContext('2d').drawImage(p.im, cx * cw, cy * ch, cw, ch, 0, 0, 7, 9); b.width = 70; b.height = 90; const q = b.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(a, .6, .6, 5.8, 7.8, 0, 0, 70, 90); q.fillStyle = 'rgba(8,9,11,.64)'; q.fillRect(0, 0, 70, 90); }   // 背景取那道門的色調
  // —— 構圖 ——
  size() {
    const W = innerWidth, H = innerHeight, S = this.box.style, id = [W, H, S.getPropertyValue('--gp-font'), S.getPropertyValue('--gp-weight')].join(); if (this.id === id) return; this.id = id; this.rails = null; this.W = W; this.H = H; this.rule.W = 0; const view = this.view = H - this.dock.offsetHeight, low = this.low = H < 480, wide = this.wide = low || W >= 760 && W > H, s = this.edge = low ? 24 : W >= 760 ? 64 : 16; S.setProperty('--side', s + 'px');
    this.B = wide ? { x: s, y: low ? 46 : Math.max(118, view * .2), w: Math.min(W * .56, view * .7 * 1.78), h: low ? view - 54 : view * .68 } : { x: s, y: Math.max(100, view * .165), w: W - 2 * s, h: view * .37 }; const h = view * (low ? .94 : wide ? .86 : .88), w = Math.min(wide ? h * (low ? 1.5 : .86) : W * .78, W * .8, h * (low ? 2 : 1)); this.G = { w, h, y: view * .5 + (low ? 0 : wide ? 6 : 10), gap: w + (wide ? 30 : 12) };
    for (const o of this.st) { o.h.style.width = (o.door ? w - (wide ? 64 : 40) : this.B.w) + 'px'; o.n.style.width = (wide ? W * .24 : o.door ? W - 2 * s : (W - 2 * s) * .38 - 14) + 'px'; } this.words.classList.toggle('low', low); if (!low) { let top = 0; for (const o of this.st) if (!o.door) { const was = o.h.hidden; o.h.hidden = false; top = Math.max(top, o.h.offsetHeight); o.h.hidden = was; } this.B.y = Math.max(this.B.y, top + 24); }
  }
  crop(m, w, h) { const v = this.f.frame({ focus: m.focus }, w, h); return [v[4], v[0], v[1]]; }
  slot(o, w, h) { const b = o.box; if (!b) return this.crop(this.M[o.lead], w, h); const ar = w / h, cw = Math.min(b[2], b[3] * ar / this.A), ch = cw * this.A / ar; return [w / cw, b[0] + (b[2] - cw) / 2, b[1] + (b[3] - ch) / 2]; }   // 門的取景
  doorAt(o, r, dx = 0) { const b = this.G, s = r < 0 ? 1 + r * r * 2.6 - r * .9 : (1 - .22 * sm(0, 1, r)) / (1 + .62 * r), w = b.w * s, h = b.h * s, x = (this.wide ? mixn(this.W / 2, Math.max(this.W * .8, this.B.x + this.B.w + 40 + w / 2), sm(0, 1, r) * (1 - .3 * sm(1.5, 5, r))) : this.W / 2) + dx + this.px * (this.wide ? 22 : 10), y = mixn(b.y, this.view * (this.wide ? .5 : .8), sm(0, 4, r)) + this.py * 8, R = [x - w / 2, y - h / 2, w, h]; return [...R, ...this.slot(o, w, h)]; }
  place(o, r) {                             // r：離眼前還有幾站。0 是眼前，越大越遠，負數是已經飛過
    const { W, view, B, wide } = this, m = o.m, a = clamp(m.ar, wide ? 1 : 1.05, 2), w0 = Math.min(B.w, B.h * a), h0 = w0 / a, z = 1 / (1 + .62 * Math.max(r, 0)), q = sm(0, 1, r), far = sm(1.6, 6, r), s = r < 0 ? 1 + Math.min(1.6, -r * .85) : z, fx = wide ? B.x + w0 / 2 : W / 2, fy = B.y + h0 / 2; let x, y;
    if (wide) { const cx = B.x + B.w + Math.max(40, (W - B.x * 2 - B.w - w0 * z) / 2) + w0 * z / 2; x = mixn(fx, mixn(cx, W * .9, far * .6), q); y = mixn(fy, mixn(view * (this.low ? .5 : o.s < 0 ? .27 : Math.min(.74, 1 - (84 + h0 * z / 2) / view)), view * .52, far), q); } else { const ed = o.s < 0 ? B.x + w0 * z / 2 : W - B.x - w0 * z / 2; x = mixn(fx, mixn(ed, W / 2, far * .85), q); y = mixn(fy, view * 1.02 - (view * 1.02 - (B.y + B.h * .5)) * (z * .93), sm(0, .9, r)); }
    if (r < 0) { y += r * (wide ? view * .35 : view * .62); x += r * (wide ? W * .34 : 0); } const par = (wide ? 26 : 12) * Math.min(3, Math.max(0, r) + .35), w = w0 * s, h = h0 * s; return [x + this.px * par - w / 2, y + this.py * par * .7 - h / 2, w, h, ...this.crop(m, w, h)];
  }
  // 每格由牆上哪裡出來
  wall() {
    const f = this.f; this.paper = ground(f); const S = this.box.style; for (const k of ['--gp-font', '--gp-weight', '--gp-radius', '--gp-button-radius']) S.setProperty(k, getComputedStyle(f.wall.parentNode).getPropertyValue(k)); const accent = getComputedStyle(f.wall.parentNode).getPropertyValue('--gp-accent').trim(), ok = accent && contrast(rgba(accent), [8, 9, 11]) >= 4.5; S.setProperty('--gp-mark', ok ? accent : '#f3f1ec'); this.round = parseFloat(getComputedStyle(f.cells[0]).borderTopLeftRadius) || 0;
    this.cells = f.shown.map(j => { const b = f.cells[j].getBoundingClientRect(), v = f.frame(j, b.width, b.height); return { j, i: this.M.findIndex(m => m.panel === j), a: [b.left, b.top, b.width, b.height, v[4], v[0], v[1]] }; });
  }
  cell(i) { const m = this.M[i], P = this.f.d.panels; return this.cells.find(c => c.j === m.panel) || this.cells.reduce((a, c) => Math.abs(P[c.j].t - m.t) < Math.abs(P[a.j].t - m.t) ? c : a); }
  // —— 走動 ——
  at(t) { return this.last(t); }
  last(t) { const M = this.M; return M.reduce((a, m, j) => m.t <= t + .1 && m.t > M[a].t ? j : a, M.reduce((a, m, j) => m.t < M[a].t ? j : a, 0)); }   // 影片某一刻屬於哪一格
  stop() { return this.cur; }
  floor() { return this.doors[this.cur].k; }
  ceil() { return this.doors[this.cur + 1]?.k ?? this.st.length - 1; }
  go(k, free) { k = clamp(Math.round(k), 0, this.st.length - 1); if (!free) k = clamp(k, 0, this.st.length - 1); if (Math.abs(k - this.c) > 5) { this.c = k - Math.sign(k - this.c) * 3.5; this.v = 0; } this.to = k; this.over = null; this.dirty = true; }
  look(i) { this.go(this.where[i], true); }
  turn(j) { j = clamp(j, 0, this.doors.length - 1); if (j === this.cur) { this.tX = j; this.dirty = true; return; } this.ghost = this.c - this.floor() > .02 ? { j: this.cur, c: this.c } : null; this.cur = this.tX = j; this.c = this.to = this.floor(); this.v = 0; this.stand(this.to); this.over = null; this.dirty = true; }
  jump(i, gate) { const k = gate ? this.doors[this.st[this.where[i]].c].k : this.where[i]; this.cancel(); this.ghost = null; this.c = this.to = k; this.v = this.vX = 0; this.cur = this.st[k].c; this.X = this.tX = this.cur; this.over = null; if (this.on !== this.st[k].i) this.on = null; this.stand(k, true); this.u = this.goU; this.dirty = true; }
  stand(k, quiet) { if (this.on != null && !quiet) { this.hush(); } if (!quiet) this.vivid = 0; const o = this.st[k]; this.st[this.at0].b.tabIndex = -1; this.at0 = k; o.b.tabIndex = 0; this.focus = o.i; this.goU = this.order.indexOf(o.i); this.since = 0; if (this.f.keyed && this.list.contains(this.f.shadowRoot.activeElement)) o.b.focus({ preventScroll: true }); this.tell(); }
  tell() { const o = this.st[this.at0], s = this.gate || this.doors.length < 2 ? '' : this.doors[o.c].name; if (this.part.textContent !== s) this.part.textContent = s; this.now.setAttribute('aria-label', this.f.pair(this.now.textContent, this.f.t('由 {0} 播放', mmss(this.M[this.focus].t)))); }
  live() { const f = this.f, v = f.v, m = this.M[this.focus]; if (this.gate || f.calm || f.still || !v.src || v.readyState < 1 || this.on === this.focus) return; this.on = this.focus; this.quietBy ??= v.muted; v.muted = true; f.target = null; v.currentTime = m.t + (m.t ? .04 : 0); f.hold.classList.add('off'); const i = this.focus; v.addEventListener('seeked', () => { if (this.on === i && f.goal === .5) v.play().then(() => { if (this.on === i) this.ready = true; }, () => {}); }, { once: true }); }
  hush(keep) { const v = this.f.v; this.on = null; this.ready = false; if (!keep) v.pause(); if (this.quietBy != null) { v.muted = this.quietBy; this.quietBy = null; } }
  play(i) { const f = this.f, run = this.ready && this.on === i && !this.gate; if (i !== this.focus) this.jump(i); if (this.quietBy != null) { f.v.muted = this.quietBy; this.quietBy = null; } f.v.playbackRate = f.rate; this.on = null; this.ready = false; this.direct = false; this.vivid = 0; this.over = null; this.cancel(); this.tell(); f.playAt(run ? f.v.currentTime : this.M[i].t + (this.M[i].t ? .04 : 0), i, run); }
  under() {}
  cancel() { this.drag = null; this.sliding = this.rule.down = false; this.to = clamp(Math.round(this.to), 0, this.st.length - 1); this.box.classList.remove('drag'); }
  pick(x, y) { for (let k = this.spots.length - 1; k >= 0; k--) { const s = this.spots[k], r = s.r; if (s.al > .3 && x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) return s.k; } return null; }
  controls() {
    const f = this.f, R = this.rule, box = this.box, idle = () => f.goal !== .5 || !!f.grip, near = e => this.dock.contains(e.target);
    R.start = () => { if (idle()) return false; this.sliding = true; this.over = null; }; R.move = x => { if (!this.sliding) return; const k = this.where[this.order[Math.round(R.unit(x))]]; if (k !== this.to) this.go(k, true); this.dirty = true; }; R.end = () => { this.sliding = false; this.dirty = true; }; R.key = d => this.look(this.order[clamp(this.order.indexOf(this.focus) + d, 0, this.order.length - 1)]);
    R.root.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || R.down || idle()) return; R.hover = true; R.feel(e); this.dirty = true; }); R.root.addEventListener('pointerleave', () => { R.hover = false; this.dirty = true; });
    box.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button || idle() || near(e)) return; this.drag = { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: performance.now(), v: 0, c: this.c }; });
    f.hear(window, 'pointermove', e => {
      if (f.goal !== .5) return; const d = this.drag; if (e.pointerType === 'mouse' || d) { this.tx = clamp(e.clientX / this.W * 2 - 1, -1, 1); this.ty = clamp(e.clientY / this.H * 2 - 1, -1, 1); this.dirty = true; }
      if (!d) { if (e.pointerType === 'mouse') { this.over = idle() || !e.composedPath().includes(box) || e.composedPath().includes(this.dock) ? null : this.pick(e.clientX, e.clientY); box.classList.toggle('near', this.over != null); } return; }
      if (!e.isPrimary || f.grip) return; if (!d.axis) { if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 7) return; d.axis = Math.abs(e.clientX - d.x0) > Math.abs(e.clientY - d.y0) ? 'x' : 'y'; d.x = e.clientX; d.y = e.clientY; d.t = performance.now(); this.over = null; box.classList.add('drag'); return; }
      const now = performance.now(), ms = Math.max(6, now - d.t); let n; if (d.axis === 'x') { n = -(e.clientX - d.x) / this.G.gap; if (this.X < 0 && n < 0 || this.X > this.doors.length - 1 && n > 0) n *= .3; this.X += n; } else { n = -(e.clientY - d.y) / (this.wide ? Math.max(150, this.view * .42) : Math.max(150, this.view * .34)); if (this.c <= this.floor() && n < 0 || this.c >= this.ceil() && n > 0) n *= .3; this.c += n; } d.v = mixn(d.v, n / ms * 1000, .4); if (d.axis === 'y') this.v = d.v; d.x = e.clientX; d.y = e.clientY; d.t = now; this.dirty = true;
    });
    const up = e => {
      const d = this.drag; if (!d || !e.isPrimary) return; this.drag = null; box.classList.remove('drag'); if (e.pointerType !== 'mouse') this.tx = this.ty = 0; this.dirty = true; if (f.goal !== .5 || f.grip) return;
      if (!d.axis) { if (e.type !== 'pointerup' || f.pinched) return; const k = this.pick(e.clientX, e.clientY), o = this.st[k ?? -1]; if (!o) return; if (k === this.at0 || o.door && o.c === this.cur && this.gate) return this.gate ? this.go(this.at0 + 1) : (f.brief = false, this.play(this.focus)); return o.door && o.c !== this.cur ? this.turn(o.c) : this.go(k); }
      if (performance.now() - d.t > 90) d.v = 0; if (d.axis === 'x') { this.vX = d.v; const q = this.X + d.v * .16 - this.cur; return this.turn(this.cur + (q > .28 ? 1 : q < -.28 ? -1 : 0)); }
      this.v = d.v; let k = this.c + d.v * .32; if (Math.abs(d.v) > .6 && Math.round(k) === Math.round(d.c)) k = Math.round(d.c) + Math.sign(d.v); this.to = clamp(Math.round(k), this.floor(), this.ceil());
    };
    f.hear(window, 'pointerup', up); f.hear(window, 'pointercancel', up); box.addEventListener('pointerleave', () => { if (!this.drag) { this.over = null; this.tx = this.ty = 0; this.dirty = true; } });
    let sum = null, calm, last = 0, side = 0; box.addEventListener('wheel', e => {      // 滾輪向下是走進去；左右是換主題
      const now = performance.now(), gap = now - last; last = now; if (e.ctrlKey || near(e)) return; e.preventDefault(); if (idle() || f.p !== .5) { this.deaf = true; return; } if (this.deaf) { if (gap < 180) return; this.deaf = false; } this.over = null;
      if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.2) { const q = e.deltaX || e.deltaY; if (now - side > 420 && Math.abs(q) > 12) { side = now; this.turn(this.cur + Math.sign(q)); } return; }
      const d = e.deltaY * (e.deltaMode ? 33 : 1); sum = clamp((sum ?? this.to) + d / (Math.abs(d) >= 90 ? 100 : 240), this.floor(), this.ceil()); this.to = sum; this.dirty = true; clearTimeout(calm); calm = setTimeout(() => { const part = Math.abs(sum - Math.round(sum)) > .12 ? Math.sign(d) * .3 : 0; this.to = clamp(Math.round(sum + part), this.floor(), this.ceil()); sum = null; this.dirty = true; }, 130);
    }, { passive: false });
    f.box.addEventListener('keydown', e => { if (idle() || f.space !== this || e.defaultPrevented) return; const x = { ArrowRight: 1, ArrowLeft: -1 }[e.key], y = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!x && !y) return; e.preventDefault(); if (x) this.turn(this.cur + x); else this.go(clamp(Math.round(this.to) + y, this.floor(), this.ceil())); });
  }
  step(dt) {
    const f = this.f; if (this.W !== innerWidth || this.H !== innerHeight) { const k = this.at0; f.aim(f.eye.i); this.at0 = k; this.dirty = true; } let busy = this.dirty; this.dirty = false; const still = f.still, far = Math.abs(this.to - this.c);
    if (still && !this.drag) { this.c = this.to; this.v = 0; this.X = this.tX; this.ghost = null; }
    if (!this.drag || this.drag.axis !== 'y') { const w = this.sliding ? 9 : far > 3 ? 5.2 : 7.5, h = dt / 4; for (let k = 0; k < 4; k++) { this.v += ((this.to - this.c) * w * w - 2 * w * this.v) * h; this.c += this.v * h; } if (Math.abs(this.to - this.c) < .0006 && Math.abs(this.v) < .004) { this.c = this.to; this.v = 0; } else busy = true; } else this.v *= Math.exp(-6 * dt);
    if (!this.drag || this.drag.axis !== 'x') { const w = 8.5, h = dt / 4; for (let k = 0; k < 4; k++) { this.vX += ((this.tX - this.X) * w * w - 2 * w * this.vX) * h; this.X += this.vX * h; } if (Math.abs(this.tX - this.X) < .0008 && Math.abs(this.vX) < .01) { this.X = this.tX; this.vX = 0; this.ghost = null; } else busy = true; } if (this.drag) busy = true;
    const k = 1 - Math.exp(-5 * dt); for (const [a, b] of [['px', 'tx'], ['py', 'ty']]) { const d = this[b] - this[a]; if (Math.abs(d) > .002) { this[a] += d * k; busy = true; } } for (const o of this.st) { const t = o.k === this.over && !this.drag ? 1 : 0, d = t - o.hot; if (Math.abs(d) > .003) { o.hot += d * (1 - Math.exp(-9 * dt)); busy = true; } else o.hot = t; }
    const here = clamp(Math.round(this.c), 0, this.st.length - 1); if (here !== this.at0 && f.goal === .5 && f.p === .5) { this.stand(here); busy = true; }
    if (!this.ghost && this.st[this.at0].c !== this.cur && this.drag?.axis !== 'x' && f.goal === .5 && f.p === .5) { this.cur = this.tX = this.X = this.st[this.at0].c; this.vX = 0; busy = true; }
    this.tidy(); for (const o of this.doors) if (Math.abs(o.c - this.cur) < 2) this.tone(o); for (const o of this.scene.store.values()) if (o.t && performance.now() - o.born < 900) busy = true;
    const calm = this.calm; if (!calm) { if (this.on != null && f.goal !== 1 && f.p === .5) this.hush(); this.since = 0; } else { this.since += dt; if (this.since > .24) this.live(); if (this.since < .4 || this.ready) busy = true; }
    { const to = this.ready && calm ? 1 : 0, d = to - this.vivid; if (Math.abs(d) > .004) { this.vivid += d * (1 - Math.exp(-(to ? 9 : 26) * dt)); busy = true; } else this.vivid = to; }
    { const d = this.goU - this.u; if (Math.abs(d) > .003) { this.u += d * (1 - Math.exp(-13 * dt)); busy = true; } else this.u = this.goU; }
    const own = this.doors[this.st[this.at0].c].items, R = this.rule; R.lift = R.hover; return (R.fit() ? R.draw(R.place(this.u), this.order.indexOf(this.focus), i => own.includes(this.order[i]), dt, this.M[this.focus].t) : false) || busy;
  }
  // 控制面板是一塊有重量的板：與畫面同時起步，不等畫面走到某個位置才跳出來；用手指帶動時則跟手指
  rise(by) { this.byP = by; return this.f.still || !this.f.ticking ? this.dk = by : this.dk; }
  board(dt) { const f = this.f, to = f.grip || this.lap ? this.byP ?? 0 : f.goal === .5 ? 1 : 0, w = 15; this.dk ??= 0; this.dv ??= 0; for (let k = 0; k < 4; k++) { const h = dt / 4; this.dv += ((to - this.dk) * w * w - 2 * w * this.dv) * h; this.dk += this.dv * h; } if (Math.abs(to - this.dk) < .002 && Math.abs(this.dv) < .03) { this.dk = to; this.dv = 0; return false; } return true; }
  draw(p) {
    const f = this.f, S = this.scene, A = this.A, W = this.W, H = this.H, glow = f.glow && f.rest.style.glow && !f.glow.off, e = f.eye, Z = f.screen.style, lap = this.lap, q0 = clamp((p - mixn(.5, .34, lap)) / mixn(.5, .66, lap)), q = f.rest.style.kick ? mixn(mixn(smooth(q0), q0, .5), p, lap) : smooth(q0), k = lap ? 0 : smooth(clamp(p / .5)), byP = smooth((p - .36) / .12) * (1 - smooth(q * 3)) * (1 - lap), on = f.rest.style.kick ? this.rise(byP) * smooth(p / .05) : byP, sp = f.still ? 0 : Math.min(1, Math.abs(this.v) / 14), dusk = glow ? f.dusk : smooth((q - .1) / .55), me = this.st[this.at0], v = [e.x1, e.y1, e.Pw, e.Ph, e.Pw, 0, 0], c = this.c, split = f.still ? 0 : clamp(this.v * .8, -9, 9), age = o => f.still ? 1 : clamp((performance.now() - o.born) / 700), dots = f.still ? 0 : 1, cur = this.cur, px = this.px;
    this.spots = []; S.begin(W, H, Math.min(devicePixelRatio || 1, 2) * (f.rich < 1 ? .7 : 1));
    const A0 = this.cell(me.door ? me.lead : me.i).a, B0 = me.door ? this.doorAt(me, me.k - c, (me.c - this.X) * this.G.gap) : this.place(me, me.k - c), mx = B0[0] + B0[2] / 2, my = B0[1] + B0[3] / 2;
    // 牆：由文章進來時，其他格向四面退開，化成光點
    if (p < .5 || lap) for (const o of this.cells) {
      if (o.a === A0) continue; const a = o.a, hx = A0[0] + A0[2] / 2, hy = A0[1] + A0[3] / 2, ax = a[0] + a[2] / 2, ay = a[1] + a[3] / 2, d = clamp(Math.hypot(ax - e.fx, ay - e.fy) / e.reach); let z, x, y, al, D;
      if (lap) { const w = clamp(p - .1 * d * Math.sin(Math.PI * p)); z = mixn(1, v[2] / A0[2], w); x = mixn(hx, v[0] + v[2] / 2, w) + (ax - hx) * z; y = mixn(hy, v[1] + v[3] / 2, w) + (ay - hy) * z; al = 1 - dusk; D = 0; } else { const w = clamp(k * 1.25 - .25 * d); z = 1 + w * w * 1.7; x = mixn(hx, mx, w) + (ax - hx) * z; y = mixn(hy, my, w) + (ay - hy) * z; al = 1 - sm(.35, .95, w); D = sm(.02, .7, w); }
      S.quad([x - a[2] * z / 2, y - a[3] * z / 2, a[2] * z, a[3] * z, a[4] * z, a[5], a[6]], A, o.i >= 0 ? this.pic(o.i) : null, { D: D * dots, al, radius: this.round * z });
    }
    const out = 1 + q * 1.6, push = r => { if (!q) return r; const x = r[0] + r[2] / 2, y = r[1] + r[3] / 2; return [mx + (x - mx) * out - r[2] * out / 2, my + (y - my) * out - r[3] * out / 2, r[2] * out, r[3] * out, r[4] * out, r[5], r[6]]; }, fade = lap ? 0 : sm(.45, 1, k) * (1 - sm(0, .7, q)), hide = 1 - fade;
    const door = (o, r, dx, al) => { const pic = this.face(o); if (!pic || al * fade < .01) return; const off = clamp(Math.abs(dx) / this.G.gap), R = push(this.doorAt(o, r, dx)), a = al * fade * (1 - sm(1.25, 1.75, r)) * (1 - sm(-.5, -.98, r)); if (a < .01) return; const D = Math.max(sm(.8, 3.4, r), sm(-.12, -.85, r), 1 - age(pic), off * .42 * (1 - o.hot), hide) * dots; S.quad(R, A, pic, { D, pitch: mixn(3.4, 7, clamp(D)), al: a, lit: mixn(1, .5, Math.max(off * (1 - o.hot), sm(.6, 5, r))), rx: clamp(this.v * .02, -.25, .25) - this.py * .03, ry: -clamp(dx / this.G.gap, -1.4, 1.4) * (this.wide ? .3 : .2) + px * .05, split, scrim: 1 - sm(.1, .8, Math.abs(r)), radius: this.round }); this.spots.push({ k: o.k, r: R, al: a }); };
    const path = (c, dx, show, own) => {
      for (let n = Math.min(this.st.length - 1, Math.ceil(c) + 7); n >= Math.max(0, Math.floor(c) - 1); n--) { const o = this.st[n], r0 = n - c; if (own && o === me) continue; if (o.door) { if (r0 > -1.02 && r0 < 1.8) door(o, r0, dx, show); continue; }
        const r = r0 - o.hot * .22 * clamp(r0); if (r < -1.02 || r > 7) continue; const pic = this.pic(o.i); if (!pic) continue; const past = c - this.doors[o.c].k; let al = show * fade * (1 - sm(4.6, 6.4, r)) * (1 - sm(-.4, -.85, r)); if (past < .5 && r > 0) al *= sm(.12, .6, past); if (al < .01) continue;   // 未走進門口，看不見裡面的格
        const R = push(this.place(o, r)); R[0] += dx; S.quad(R, A, pic, { D: Math.max(sm(1.3, 4.2, r) * (1 - o.hot), sm(-.05, -.7, r), sp * sp, 1 - age(pic), hide, q) * dots, al, lit: mixn(1, .62, sm(.6, 5, r) * (1 - o.hot)), rx: clamp(this.v * .028, -.4, .4) - this.py * .05, ry: (this.wide ? -.34 : o.s * -.3) * sm(0, 1, r) * (1 - o.hot * .6) + px * .07 * sm(0, .5, Math.abs(r)), split, dir: this.v >= 0 ? 1 : 0, radius: this.round }); if (!this.ghost || own) this.spots.push({ k: n, r: R, al }); } };
    const lat = clamp(Math.abs(this.X - cur) * 4), G = this.ghost, near = 1 - sm(.05, .6, Math.abs(c - this.floor())), gone = G ? sm(.4, .97, Math.abs(this.X - G.j)) : 0;
    if (fade > 0) { for (const j of [cur - 2, cur + 2, cur - 1, cur + 1]) { const o = this.doors[j]; if (o && !(G && G.j === j && gone < .01)) door(o, 0, (j - this.X) * this.G.gap, (G ? gone : Math.max(near, lat)) * (j > cur ? sm(1.2, 3, o.k - c) : 1) * (1 - sm(1.3, 1.9, Math.abs(j - this.X)))); } if (G) path(G.c, (G.j - this.X) * this.G.gap, 1 - gone); path(c, (cur - this.X) * this.G.gap, 1, true); }
    // 主角：由牆上那格，到眼前，再到播放器，一路是同一個畫面
    let r = lap ? A0.map((n, i) => mixn(n, v[i], p)) : A0.map((n, i) => mixn(n, B0[i], k)); if (!lap && k < 1) { const arc = Math.sin(Math.PI * k) * 14; r[0] += arc; r[1] -= arc * .5; } if (!lap && q) r = r.map((n, i) => mixn(n, v[i], q)); this.win = r;
    { const rel = me.k - c, a = me.door ? 1 - sm(-.5, -.98, rel) : 1 - sm(-.4, -.85, rel), D = (me.door ? Math.max(sm(.8, 3.4, rel), sm(-.12, -.85, rel)) : Math.max(sm(-.05, -.7, rel), sp * sp * .85)) * (1 - q) * dots, radius = this.round * (1 - q), set = { al: a, rx: (me.door ? clamp(this.v * .02, -.25, .25) : clamp(this.v * .028, -.4, .4)) * k * (1 - q), split: split * (1 - q), dir: this.v >= 0 ? 1 : 0, radius, D };
      const base = this.pic(me.door ? lap || q ? me.i : me.lead : me.i); if (!me.door) { if (base) S.quad(r, A, base, { ...set, D: Math.max(D, (1 - age(base)) * (1 - q) * k * dots) }); } else { const pic = this.face(me), top = lap ? 0 : sm(.1, .8, k) * (1 - sm(0, .3, q)); if (top < 1) S.quad(r, A, base, { ...set, D: D * k }); if (pic) S.quad(r, A, pic, { ...set, al: a * top, D: Math.max(D, (1 - age(pic)) * dots), ry: -clamp(me.c - this.X, -1.4, 1.4) * (this.wide ? .3 : .2) * k * (1 - q), pitch: mixn(3.4, 7, D), scrim: (1 - sm(.1, .8, Math.abs(rel))) * k * (1 - q) }); }
      if (k > .5) this.spots.push({ k: me.k, r, al: 1 }); }
    this.say(on, q, sp); { const n = this.ring.style, show = f.keyed && on > .9; n.opacity = show ? 1 : 0; if (show) { n.transform = `translate(${r[0]}px,${r[1]}px)`; n.width = r[2] + 'px'; n.height = r[3] + 'px'; } }
    { const j0 = clamp(Math.floor(this.X), 0, this.doors.length - 1), x = clamp(this.X - j0), nx = this.doors[cur + 1], ahead = nx && this.X === cur ? 1 - clamp(nx.k - c) : 0, shade = lap ? 0 : smooth((p - .1) / .35) * (1 - Math.max(dusk, smooth(q))); this.doors.forEach((o, j) => { let a = j === j0 ? 1 - x : j === j0 + 1 ? x : 0; if (ahead) a = j === cur ? 1 - ahead : j === cur + 1 ? ahead : 0; a = o.toned ? (a * shade).toFixed(3) : '0'; if (o.dim !== a) o.bg.style.opacity = o.dim = a; if (a > .01) o.bg.style.transform = `translate(${-px * (this.wide ? 34 : 14) - (j - this.X) * W * .12}px,${-this.py * 14}px) scale(${1.18 + .05 * clamp(c - o.k, 0, 12)})`; }); }
    this.dock.style.transform = on < 1 ? `translateY(${(1 - on) * 100}%)` : ''; this.dock.style.visibility = on > .02 ? '' : 'hidden'; this.dock.inert = p !== .5 && on < .9; this.list.inert = on < .5;
    f.veil.style.background = lap ? this.paper : '#08090b'; f.veil.style.opacity = lap ? smooth(p / .16) : smooth(p / .4); f.slit.style.cssText = `inset:0;opacity:${dusk}`; f.wall.classList.toggle('lent', p > 0);
    // 正片跟着那一格走，最後半程才溶入，畫質由縮圖換成影片
    const s = r[4] / e.Pw, ox = r[0] - r[5] * r[4], oy = r[1] - r[6] * r[4] / A; Z.transform = p >= 1 ? 'none' : `translate(${ox - e.px * s - e.sx}px,${oy - e.py * s - e.sy}px) scale(${s})`; Z.clipPath = p >= 1 ? 'none' : `inset(${(r[1] - oy) / s + e.py}px ${e.sw - (r[0] + r[2] - ox) / s - e.px}px ${e.sh - (r[1] + r[3] - oy) / s - e.py}px ${(r[0] - ox) / s + e.px}px round ${this.round * (1 - q) / s}px)`; Z.opacity = Math.max(smooth((q - .55) / .35), f.inplace || 0, this.vivid * on, f.keep ? 1 : 0);
    if (glow) f.glow.draw(clamp(f.lu ?? 0), r, A, this.round * (1 - q), f.hold.classList.contains('off') ? f.v : f.hold, f.lightAt || [r[0] + r[2] * .2, r[1] + r[3] * .15], Math.abs(f.lv || 0), f.rich);
    this.box.style.pointerEvents = p > .9 ? 'none' : ''; f.player.style.pointerEvents = p > .9 ? '' : 'none'; this.box.style.visibility = p >= 1 ? 'hidden' : '';
    const same = glow && !lap && p > .506 && p < 1, rail = f.rule.root, own = this.rule.root, dockH = H - this.view; own.style.visibility = same ? 'hidden' : ''; this.dock.style.setProperty('--c', glow && q > 0 ? smooth((on - .7) / .3) : 1); f.film.classList.toggle('same', same);
    if (same) { const R = this.rails ??= (() => { const a = own, b = rail, F = f.film; return [a.offsetLeft - F.offsetLeft - b.offsetLeft, H - dockH + a.offsetTop + a.offsetHeight - F.offsetTop - b.offsetTop - b.offsetHeight, a.offsetWidth / b.offsetWidth]; })(); rail.style.transform = `translate(${R[0] * (1 - q)}px,${R[1] * (1 - q)}px) scaleX(${mixn(R[2], 1, q)})`; } else if (rail.style.transform) rail.style.transform = '';
    for (const [n, a] of [[f.film, .74], [f.ctrl, .84]]) { const w = smooth((p - a) / .16); if (n === f.film) { n.style.setProperty('--w', w); n.style.setProperty('--y', (1 - w) * 30 + 'px'); } n.style.opacity = same && n === f.film ? 1 : w; n.style.transform = same && n === f.film ? 'none' : `translateY(${(1 - w) * 30}px)`; }
  }
  // 字：門上有名稱和重點；門內眼前一句大字，下一格的說明放在旁邊
  say(on, q, sp) {
    const { c, B, G, wide, W, view, px, ghost, X, cur, low } = this, lat = clamp(Math.abs(X - cur) * 3), k = on * (1 - smooth(q * 3)), me = this.st[this.at0], foot = me.door ? 0 : B.y + this.place(me, 0)[3] + 10, show = (n, al, x, y, more = '') => { const v = al > .01; if (n.hidden === v) n.hidden = !v; if (v) { n.style.opacity = al; n.style.transform = `translate(${x}px,${y}px)${more}`; } };
    for (const o of this.st) {
      const r = o.k - c;
      if (o.door) { const dx = (o.c - X) * G.gap, here = o.c === cur ? r : Math.abs(o.c - X) < 1.5 && !(ghost && o.c === ghost.j) && !(o.c > cur && this.doors[o.c].k - c < 1.2) ? 0 : 9; show(o.h, k * (1 - sm(.06, .42, Math.abs(here))) * (1 - sm(.12, .75, Math.abs(dx) / G.gap)), W / 2 - G.w / 2 + (wide ? 32 : 20) + dx * 1.06 + px * (wide ? 30 : 14), G.y + G.h / 2 - (wide ? 30 : 20) - here * 60, ' translateY(-100%)'); show(o.n, ghost ? 0 : k * (1 - lat) * sm(.6, .9, r) * (1 - sm(1.25, 1.6, r)) * (1 - sp * .8), wide ? Math.max(W * .8 - G.w * .31, B.x + B.w + 40) : B.x, wide ? view * .5 + G.h * .31 + 14 : view * .94, wide ? '' : ' translateY(-100%)'); continue; }
      if (r < -.9 || r > 1.95 || ghost) { if (!o.h.hidden) o.h.hidden = true; if (!o.n.hidden) o.n.hidden = true; continue; }
      show(o.h, k * (1 - sm(.1, .5, Math.abs(r))) * (1 - sp * .7) * (1 - lat), B.x + px * 8 + (cur - X) * G.gap, B.y - 14 + r * 70, ' translateY(-100%)');
      const al = r < .25 ? 0 : k * sm(.42, .85, r) * (1 - sm(1.2, 1.62, r)) * (1 - sp * .8) * (1 - lat) * sm(.35, .8, c - this.doors[o.c].k); if (al <= .01) { if (!o.n.hidden) o.n.hidden = true; continue; } const f = this.place(o, r - o.hot * .22 * clamp(r)), tw = (W - 2 * B.x) * .38 - 14; if (!wide) o.n.style.textAlign = o.s < 0 ? 'left' : 'right'; wide ? show(o.n, low ? 0 : al, f[0], f[1] + f[3] + 12) : show(o.n, al, o.s < 0 ? W - B.x - tw : B.x, Math.max(foot, f[1] + 2));
    }
  }
}

// 介面文字：頁面語言是中文便用原文，其他語言用英文。可用 GoodPart.words 改寫或加入其他語言
const EN = { '返回文章': 'Back to article', '返回瀏覽': 'Back to browsing', '瀏覽全片': 'Browse film', '播放全片 {0}': 'Play {0}', '讓畫面動': 'Animate', '停住畫面': 'Freeze', '播放': 'Play', '暫停': 'Pause', '上一幕': 'Previous scene', '下一幕': 'Next scene', '關聲': 'Mute', '開聲': 'Unmute', '全螢幕': 'Full screen', '全螢幕（F）': 'Full screen (F)', '離開全螢幕': 'Exit full screen', '離開全螢幕（F）': 'Exit full screen (F)', '緩衝中': 'Buffering', '載入影片 {0}%': 'Loading film {0}%', '按播放鍵開始': 'Press play to start', '影片未能載入，請返回文章再試一次': 'The film could not load. Go back and try again', '點一格播放，或用兩指拉開': 'Tap a frame to play, or spread two fingers', '移過去預覽，點一下播放': 'Hover to preview, click to play', '兩指拉開，走進影片': 'Spread to step inside', '點一下，讓畫面動起來': 'Tap to bring it to life', '影片位置，左右拖動': 'Film position, drag left or right', '時間尺，左右拖動': 'Time ruler, drag left or right', '重點': 'Highlights', '看重點 {0}': 'Highlights {0}', '這個網站未能播放長片': 'This site cannot stream long films', '由 {0} 播放': 'play from {0}', '影片：{0}': 'Video: {0}', '播放速度 {0} 倍，按一下改變': 'Speed {0}×, press to change' };
// 其他語言，次序與 EN 相同；加一種語言便加一行
const LANG = {
  "zh-hans": ["返回文章", "返回浏览", "浏览全片", "播放全片 {0}", "让画面动", "停住画面", "播放", "暂停", "上一幕", "下一幕", "静音", "取消静音", "全屏", "全屏（F）", "退出全屏", "退出全屏（F）", "缓冲中", "载入影片 {0}%", "按播放键开始", "影片未能载入，请返回文章再试一次", "点一格播放，或用两指拉开", "移过去预览，点一下播放", "两指拉开，走进影片", "点一下，让画面动起来", "影片位置，左右拖动", "时间尺，左右拖动", "重点", "看重点 {0}", "这个网站无法播放长片", "从 {0} 播放", "影片：{0}", "播放速度 {0} 倍，按一下改变"],
  "ja": ["記事に戻る", "一覧に戻る", "全編を見る", "全編を再生 {0}", "動かす", "止める", "再生", "一時停止", "前の場面", "次の場面", "ミュート", "ミュート解除", "全画面", "全画面（F）", "全画面を終了", "全画面を終了（F）", "読み込み中", "動画を読み込み中 {0}%", "再生ボタンで開始", "動画を読み込めません。記事に戻ってもう一度お試しください", "コマをタップで再生、または2本指で広げる", "重ねてプレビュー、クリックで再生", "2本指で広げて、映像の中へ", "タップで動きます", "再生位置、左右にドラッグ", "タイムライン、左右にドラッグ", "見どころ", "見どころ {0}", "このサイトでは長い動画を再生できません", "{0} から再生", "動画：{0}", "再生速度 {0} 倍、押して変更"],
  "ko": ["글로 돌아가기", "둘러보기로 돌아가기", "전체 둘러보기", "전체 재생 {0}", "움직이기", "멈추기", "재생", "일시정지", "이전 장면", "다음 장면", "음소거", "음소거 해제", "전체 화면", "전체 화면 (F)", "전체 화면 종료", "전체 화면 종료 (F)", "버퍼링 중", "영상 불러오는 중 {0}%", "재생 버튼을 누르세요", "영상을 불러오지 못했습니다. 글로 돌아가 다시 시도하세요", "장면을 누르면 재생, 두 손가락으로 벌려도 됩니다", "올리면 미리보기, 클릭하면 재생", "두 손가락으로 벌려 영상 속으로", "눌러서 움직이기", "영상 위치, 좌우로 끌기", "시간 눈금, 좌우로 끌기", "하이라이트", "하이라이트 {0}", "이 사이트에서는 긴 영상을 재생할 수 없습니다", "{0}부터 재생", "영상: {0}", "재생 속도 {0}배, 눌러서 변경"],
  "es": ["Volver al artículo", "Volver a explorar", "Explorar el vídeo", "Reproducir {0}", "Animar", "Detener", "Reproducir", "Pausa", "Escena anterior", "Escena siguiente", "Silenciar", "Activar sonido", "Pantalla completa", "Pantalla completa (F)", "Salir de pantalla completa", "Salir de pantalla completa (F)", "Cargando", "Cargando el vídeo {0} %", "Pulsa reproducir para empezar", "No se pudo cargar el vídeo. Vuelve atrás e inténtalo de nuevo", "Toca una imagen para reproducir, o separa dos dedos", "Pasa el cursor para ver, haz clic para reproducir", "Separa dos dedos para entrar", "Toca para darle vida", "Posición del vídeo, arrastra a los lados", "Línea de tiempo, arrastra a los lados", "Lo esencial", "Lo esencial {0}", "Este sitio no puede reproducir vídeos largos", "reproducir desde {0}", "Vídeo: {0}", "Velocidad {0}×, pulsa para cambiar"],
  "fr": ["Retour à l’article", "Retour au parcours", "Parcourir le film", "Lire {0}", "Animer", "Figer", "Lire", "Pause", "Scène précédente", "Scène suivante", "Couper le son", "Activer le son", "Plein écran", "Plein écran (F)", "Quitter le plein écran", "Quitter le plein écran (F)", "Chargement", "Chargement du film {0} %", "Appuyez sur lecture pour commencer", "Le film n’a pas pu être chargé. Revenez en arrière et réessayez", "Touchez une image pour la lire, ou écartez deux doigts", "Survolez pour un aperçu, cliquez pour lire", "Écartez deux doigts pour entrer", "Touchez pour animer", "Position du film, glissez à gauche ou à droite", "Frise temporelle, glissez à gauche ou à droite", "Temps forts", "Temps forts {0}", "Ce site ne peut pas lire les longs films", "lire à partir de {0}", "Vidéo : {0}", "Vitesse {0}×, appuyez pour changer"],
  "de": ["Zurück zum Artikel", "Zurück zur Übersicht", "Film erkunden", "Abspielen {0}", "Bewegen", "Anhalten", "Abspielen", "Pause", "Vorige Szene", "Nächste Szene", "Stumm", "Ton an", "Vollbild", "Vollbild (F)", "Vollbild beenden", "Vollbild beenden (F)", "Wird geladen", "Film wird geladen {0} %", "Zum Starten auf Abspielen drücken", "Der Film konnte nicht geladen werden. Zurückgehen und erneut versuchen", "Bild antippen zum Abspielen oder zwei Finger spreizen", "Darüberfahren für Vorschau, klicken zum Abspielen", "Zwei Finger spreizen und eintauchen", "Antippen, um es zu beleben", "Filmposition, nach links oder rechts ziehen", "Zeitleiste, nach links oder rechts ziehen", "Höhepunkte", "Höhepunkte {0}", "Diese Website kann lange Filme nicht abspielen", "ab {0} abspielen", "Video: {0}", "Tempo {0}×, drücken zum Ändern"],
};
const code = l => l.toLowerCase().replace(/^zh-(cn|sg|my)$/, 'zh-hans').replace(/^zh(-(tw|hk|mo))?$/, 'zh-hant');
class GoodPart extends (globalThis.HTMLElement ?? class {}) {   // 在伺服器上被 import 時不出錯
  static version = '1.4.0'; static words = { en: EN, ...Object.fromEntries(Object.entries(LANG).map(([k, v]) => [k, Object.fromEntries(Object.keys(EN).map((w, i) => [w, v[i]]))])) };
  // 語言：跟隨網頁；網頁沒有標明，便跟隨影片的文字；都沒有便用英文
  get tongue() { return code(this.closest('[lang]')?.lang || this.d?.lang || 'en'); }
  pair(a, b) { return a + (/^(zh|ja)/.test(this.tongue) ? '，' : ', ') + b; }
  dress(d) {                                 // 一條片可帶幾種語言的文字，畫面和影片共用
    const l = this.tongue, own = code(d.lang || ''), keys = Object.keys(d.words || {}), near = k => k.split('-')[0] === l.split('-')[0]; if (own === l) return; const k = keys.find(k => code(k) === l) || !near(own) && keys.find(k => near(code(k))); if (!k) return;
    const w = d.words[k], m = d.map; d.lang = k; d.title = w.title; d.layouts = w.layouts; d.panels.forEach((p, i) => { [p.note, p.why] = w.panels[i]; }); d.texts.forEach((t, i) => { t[t.ask ? 'ask' : 'say'] = w.texts[i]; });
    if (m) { m.moments.forEach((x, i) => { x.say = w.moments[i]; }); (m.chapters || m.topics || []).forEach((g, i) => { [g.name, g.gist] = w.groups[i]; }); }
  }
  t(key, ...x) { const l = this.tongue, W = GoodPart.words, w = W[l] || W[l.replace(/^(zh-hans).*/, '$1')] || W[l.split('-')[0]] || (l.startsWith('zh') ? {} : EN); return (w[key] ?? key).replace(/\{(\d)\}/g, (_, i) => x[i]); }
  // —— 給網站用的接口 ——
  // go('browse')、go('play', 秒數)、go('article')；事件：gp-layer、gp-play、gp-pause、gp-ended、gp-error
  get layer() { return this.mode !== 'open' ? 'article' : this.grip ? this.level || 'article' : this.level = this.goal === .5 ? 'browse' : this.goal === 1 ? 'play' : 'article'; }
  get currentTime() { return this.v?.currentTime || 0; }
  go(layer, at) {
    if (!this.wall || layer === this.layer && at == null) return; if (layer === 'browse') return this.mode === 'open' ? this.goal === 1 && this.map && this.up() : this.explore();
    if (layer === 'play') { if (this.mode === 'open' && this.goal === 1) return at != null && this.seek(at); if (this.mode === 'open') { this.map.play(at == null ? this.map.focus : this.map.at(at)); if (at != null) { if (this.v.readyState) { this.target = null; this.seek(at); } else this.target = at; } return; } let i = this.shown[0]; if (at != null) for (const k of this.shown) if (at >= this.d.panels[k].t - .05) i = k; return this.open(i, at ?? this.top); }
    if (this.map) this.map.direct = true; this.close();
  }
  say(name, detail = {}) { this.dispatchEvent(new CustomEvent('gp-' + name, { bubbles: true, composed: true, detail: { layer: this.layer, time: this.currentTime, title: this.d?.title, ...detail } })); }
  hear(n, type, fn, o) { n.addEventListener(type, fn, { ...(o === true ? { capture: true } : o), signal: this.life.signal }); }
  disconnectedCallback() {                   // 單頁網站會移走元件：確定不是搬位置，才清走所有監聽、影片和計時
    setTimeout(() => { if (this.isConnected || !this.wall) return; this.arrived?.(); this.lesson?.(); this.halt(); cancelAnimationFrame(this.raf); this.life.abort(); this.eyes.forEach(o => o.disconnect()); if (this.box.open) this.box.close(); for (const v of [this.v, ...this.peeks]) { v.pause(); v.removeAttribute('src'); v.load(); } this.clips.forEach(u => u && URL.revokeObjectURL(u)); this.shadowRoot.replaceChildren(); for (const k of ['wall', 'space', 'map', 'lamp', 'begun', 'filming', 'whole', 'glow', 'stripImg', 'mapImg', 'foldImg', 'taught', 'timeMap', 'pointed', 'sheets', 'cutsOf', 'rolled', 'unroll', 'brief', 'grip', 'arriving', 'arrived', 'pinched', 'mum', 'alone']) this[k] = undefined; });
  }
  static observedAttributes = ['panels', 'theme', 'motion'];
  get light() { if (this.d.map && SPACES.includes(this.motion)) return null; if (this.lamp === undefined) this.lamp = Light.make(); return this.lamp; }
  get float() { return !!this.light?.canvas.showPopover; }
  get long() { return !!this.d?.map?.chapters; }
  parts(order) { const m = this.d.map; if (!m.chapters) return null; const T = this.d.video.duration, L = m.chapters.map(c => order.map((i, k) => c.items.includes(i) ? k : -1).filter(k => k >= 0)), S = m.chapters.map((c, j) => j ? Math.min(...c.items.map(i => m.moments[i].t)) : 0); return L.map((k, j) => ({ from: k[0], to: k.at(-1), t: S[j], end: S[j + 1] ?? T })); }
  // 重點的每一段：由那一刻開始，到下一格為止，最長 15 秒
  short() { return this.cutsOf ??= (() => { const M = this.d.map.moments, T = M.map(m => m.t).sort((a, b) => a - b); return M.filter(m => m.big || m.panel != null).sort((a, b) => a.t - b.t).map(m => [m.t, Math.min(m.t + 15, T.find(t => t > m.t + 1) ?? this.d.video.duration)]); })(); }
  skim() { if (!this.brief || this.goal !== 1 || this.scrub || this.target != null || this.v.seeking || this.v.paused) return; const t = this.v.currentTime, S = this.short(), i = S.findLastIndex(x => t >= x[0] - .3); if (i >= 0 && t >= S[i][1]) { if (S[i + 1]) { if (S[i + 1][0] - t > .4) this.seek(S[i + 1][0] + .04); } else { this.brief = false; this.v.pause(); } } }
  get motion() { const m = this.getAttribute('motion'); const k = this.long && !SPACES.includes(m) ? 'reveal' : m || (this.d?.map ? 'reveal' : 'cinema'); return SPACES.includes(k) && Scene.one === null ? 'cinema' : k; }   // 有全片地圖便預設「顯像」
  attributeChangedCallback() {
    if (this.wall && this.mode === 'open') { if (this.closing && this.goal === 0) { this.p = 0; this.wash = false; cancelAnimationFrame(this.raf); this.land(); } else { this.adapt(); this.layout(); this.label(); return; } }
    if (this.wall) { this.halt(); this.step = 0; this.turn = 0; this.adapt(); this.layout(); this.wake(); }
  }
  async connectedCallback() {
    if (this.wall || this.loading) return; this.loading = true;
    const url = new URL(this.getAttribute('src'), document.baseURI);
    try { const r = await fetch(url); if (!r.ok) throw r.status; this.d = await r.json(); this.dress(this.d); }
    catch (e) { this.loading = false; console.warn(`GoodPart: could not load ${url} (${e}). Check the src path.`); this.say('error', { reason: 'data' }); return; }                        // 讀不到資料時，保留標籤內的後備文字
    this.loading = false; if (!this.isConnected) return; this.life = new AbortController(); this.eyes = []; this.base = url; this.run = (this.run || 0) + 1; this.step = 0; this.turn = 0; this.mode = 'idle'; this.files = {};
    const net = navigator.connection || {};
    this.calm = matchMedia('(prefers-reduced-motion:reduce)').matches || !!net.saveData || /2g|3g/.test(net.effectiveType || '');
    this.build();
  }
  href(name) { return new URL(name, this.base).href; }

  // —— 建立畫面 ——
  build() {
    const d = this.d, ar = d.video.w / d.video.h, root = this.shadowRoot || this.attachShadow({ mode: 'open' });
    if ('adoptedStyleSheets' in root && CSSStyleSheet.prototype.replaceSync) { const [a, b] = root.adoptedStyleSheets = [new CSSStyleSheet(), new CSSStyleSheet()]; a.replaceSync(CSS); this.site = { set textContent(v) { b.replaceSync(v); } }; }   // 嚴格的內容安全政策（CSP）不准網頁內嵌樣式，用這個方法便不受影響
    else { root.append(el('style'), this.site = el('style')); root.firstChild.textContent = CSS; }
    this.adapt();
    const wrap = el('div', 'root'), sheet = el('div', 'sheet'), wall = this.wall = el('div', 'wall'), n = d.panels.length;
    wall.setAttribute('role', 'group'); wall.setAttribute('aria-label', this.t('影片：{0}', d.title));
    wall.append(this.probe = el('div', 'probe'));
    this.tail = 0; this.clips = [];
    // 預覽只用兩個播放器：一個在播，一個預備下一格。手機每頁能開的播放器有限，一篇文章要放得下多條片
    this.peeks = [0, 1].map(() => { const v = el('video'); v.at = -1; v.muted = v.defaultMuted = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.disablePictureInPicture = true; v.onplaying = () => v.parentNode?.classList.add('has'); v.ontimeupdate = () => v.parentNode?.style.setProperty('--f', v.duration ? v.currentTime / v.duration : 0); return v; });
    this.cells = d.panels.map((p, i) => {
      const c = el('button', 'cell'), img = el('img');
      c.setAttribute('aria-label', this.pair(p.note, this.t('由 {0} 播放', mmss(p.t))));
      img.src = this.href(p.still); img.alt = '';
      c.append(img, el('i')); c.onclick = () => { if (!this.pinched) this.open(i, this.top); }; this.press(c, i); return c;
    });
    this.texts = d.texts.map(x => {
      const t = el('button', x.ask ? 'text ask' : 'text'); t.append(el('span', '', x.ask || x.say)); if (x.ask) { const at = mmss(d.panels[x.to - 1].t), go = el('span', '', at); go.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON.play}"/></svg>`); t.append(go); t.setAttribute('aria-label', x.ask + ' ' + this.t('由 {0} 播放', at)); }   // 寫時間，不寫「看答案」：在有廣告的網頁，問題加連結會被當成廣告
      t.onclick = () => { if (!this.pinched) this.open(x.to - 1, d.panels[x.to - 1].t, t); };
      return t;
    });
    // 按閱讀次序放進頁面，鍵盤和讀屏次序與畫面一致
    for (const row of d.layouts[n].wide) for (const [k, i] of row.items) wall.append(k === 'p' ? this.cells[i] : this.texts[i]);

    // 播放器：畫面上不放任何控制，全部在影片下方；菲林帶就是進度條
    const box = this.box = el('dialog'), player = this.player = el('div', 'player'), screen = this.screen = el('div', 'screen'), hold = this.hold = el('canvas', 'hold'), v = this.v = el('video');
    v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
    this.tell = el('div', 'tell'); this.tell.setAttribute('aria-live', 'polite'); screen.append(v, hold, this.tell);
    const ctrl = this.ctrl = el('div', 'ctrl'), key = (name, label, act) => { const b = el('button'); icon(b, name, label); b.onclick = act; ctrl.append(b); return b; };
    this.playKey = key('pause', this.t('暫停'), () => this.toggle());
    key('prev', this.t('上一幕'), () => this.skip(-1)).classList.add('hop'); key('next', this.t('下一幕'), () => this.skip(1)).classList.add('hop');
    this.clock = el('div', 'clock'); ctrl.append(this.clock);
    this.rate = 1; if (d.video.duration >= 60) { const b = this.rateKey = el('button', 'rate', '1×'), say = () => b.setAttribute('aria-label', this.t('播放速度 {0} 倍，按一下改變', this.rate)); say(); b.onclick = () => { const R = [1, 1.25, 1.5, 2]; this.rate = R[(R.indexOf(this.rate) + 1) % 4]; v.playbackRate = this.rate; b.textContent = this.rate + '×'; say(); }; ctrl.append(b); ctrl.classList.add('rated'); }
    const mute = key('sound', this.t('關聲'), () => { v.muted = !v.muted; }); if (d.map) key('grid', this.t('瀏覽全片'), () => this.browse()).title = this.t('瀏覽全片'); const wide = key('full', this.t('全螢幕'), () => this.fullscreen()); wide.title = this.t('全螢幕（F）'); this.backKey = key('shrink', this.t('返回文章'), () => this.close());
    player.append(screen, this.film = this.reelUI(), ctrl); box.append(this.veil = el('div', 'veil'), this.slit = el('div', 'slit'), player);
    box.setAttribute('aria-label', d.title); box.addEventListener('cancel', e => { e.preventDefault(); this.close(); });
    for (const n of ['keydown', 'pointerdown']) this.hear(window, n, () => { this.keyed = n === 'keydown'; }, true);
    screen.onclick = () => { if (!this.pinched) this.toggle(); };
    screen.ondblclick = () => { if (!this.pinched) this.fullscreen(); };
    box.addEventListener('keydown', e => { if (/^f$/i.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && this.goal === 1) { e.preventDefault(); this.fullscreen(); } });
    // 全螢幕時控制自動收起；一動便回來
    const awake = () => { player.classList.remove('rest'); clearTimeout(this.nap); if (player.classList.contains('wide')) this.nap = setTimeout(() => { if (!v.paused && !this.scrub) player.classList.add('rest'); }, 2600); };
    this.hear(document, 'fullscreenchange', () => { const on = document.fullscreenElement === this; player.classList.toggle('wide', on); wide.title = on ? this.t('離開全螢幕（F）') : this.t('全螢幕（F）'); wide.setAttribute('aria-label', on ? this.t('離開全螢幕') : this.t('全螢幕')); awake(); });
    for (const n of ['pointermove', 'pointerdown', 'keydown', 'focusin']) player.addEventListener(n, awake); v.addEventListener('pause', awake); v.addEventListener('play', awake);
    v.addEventListener('webkitendfullscreen', () => { if (this.mode === 'open' && !this.closing) setTimeout(() => v.play().catch(() => {}), 60); });   // iPhone 用系統全螢幕，離開後會自己暫停
    v.addEventListener('ended', () => this.goal === 1 && this.say('ended')); v.onplay = v.onpause = () => { if (this.goal === 1 && !this.mum) this.say(v.paused ? 'pause' : 'play'); v.playbackRate = v.muted && this.goal === .5 ? 1 : this.rate; icon(this.playKey, v.paused ? 'play' : 'pause', v.paused ? this.t('播放') : this.t('暫停')); };
    v.onseeked = () => { const t = this.reel.scrollLeft / this.pps; if (this.scrub && Math.abs(t - v.currentTime) > .08) this.seek(t); };   // 拖得快時補回最後位置
    v.onvolumechange = () => icon(mute, v.muted ? 'mute' : 'sound', v.muted ? this.t('開聲') : this.t('關聲'));
    v.onplaying = () => { clearTimeout(this.slow); if (this.target == null) this.fresh = true; if (this.target == null) this.tell.textContent = ''; };
    v.onwaiting = () => { clearTimeout(this.slow); this.slow = setTimeout(() => { if (this.mode === 'open' && v.src && !v.paused && v.readyState < 3) this.tell.textContent = this.t('緩衝中'); }, 600); };
    v.onerror = () => {                      // 串流失敗便自動改為整個取回，再試一次
      if (this.whole || !v.src || v.src.startsWith('blob:')) return this.failed();
      this.whole = true; this.filming = null; v.removeAttribute('src'); if (this.mode === 'open') { this.target ??= v.currentTime; this.tell.textContent = this.t('載入影片 {0}%', 0); } this.fetchFilm();
    };

    const row = el('div', 'row'); this.why = el('div', 'why'); this.why.setAttribute('aria-hidden', 'true');
    this.moveBtn = el('button', '', this.t('讓畫面動')); this.mapBtn = el('button', '', this.t('瀏覽全片')); this.mapBtn.onclick = () => this.explore(); this.mainBtn = el('button', 'main');
    this.mainText = el('span', '', this.t('播放全片 {0}', mmss(d.video.duration))); this.mainBtn.append(this.mainText);
    row.append(this.why, this.mapBtn, this.moveBtn, this.mainBtn); sheet.append(wall, row); if (d.credit) { const a = el('a', 'credit', d.credit.label); a.href = d.credit.url; a.target = '_blank'; a.rel = 'noopener'; sheet.append(a); } wrap.append(sheet); root.append(wrap, box); this.pinch();
    this.moveBtn.onclick = () => { this.calm = this.mode === 'relay'; this.turn = 0; this.calm ? this.halt() : this.wake(); this.label(); };
    this.mainBtn.onclick = () => this.open(this.shown[0], 0);

    const size = new ResizeObserver(() => this.layout()); this.eyes.push(size); size.observe(wall); size.observe(this.probe);   // 闊度或間距一變便重排
    this.layout(); this.darken(); this.mouse();
    const sight = new IntersectionObserver(e => { this.seen = e[e.length - 1].isIntersecting; this.wake(); }, { threshold: .1 }); sight.observe(wall);
    this.hear(document, 'visibilitychange', () => this.wake());
    // 網站換深淺色或樣式遲到時，重新讀取
    const again = () => { clearTimeout(this.later); this.later = setTimeout(() => this.adapt(), 60); };
    const watch = new MutationObserver(again); this.eyes.push(sight, watch); for (const n of [document.documentElement, document.body]) watch.observe(n, { attributes: true }); watch.observe(document.head, { childList: true });
    this.hear(matchMedia('(prefers-color-scheme:dark)'), 'change', again); this.hear(window, 'load', again);
    this.hear(document, 'transitionend', e => { if (e.target === document.body || e.target === document.documentElement) again(); });   // 底色慢慢轉的網站：轉完再讀一次，不停在半途的顏色
  }
  adapt() { this.site.textContent = this.hasAttribute('theme') ? '' : readSite(this); }

  // —— 排版：橫行由程式預先計好；裁切由「必須看見的範圍」即時推算，任何尺寸和間距都成立 ——
  layout() {
    const W = this.wall.clientWidth, gap = this.probe.offsetWidth, counts = Object.keys(this.d.layouts).map(Number);
    if (!W) return;
    const want = Math.max(1, parseInt(this.getAttribute('panels')) || Infinity), n = Math.min(Math.max(want, counts[0]), counts[counts.length - 1]), wide = this.clientWidth >= WIDE;
    const rows = want < counts[0] ? this.few(want, wide) : this.d.layouts[n][wide ? 'wide' : 'narrow'], on = rows.flatMap(r => r.items.filter(i => i[0] === 'p').map(i => i[1]));
    if (this.tail || this.wall.classList.contains('shaking')) this.calmDown(); this.shown = on; this.cells.forEach((c, i) => { c.hidden = !on.includes(i); }); this.texts.forEach(t => { t.hidden = want < counts[0]; });
    if (this.alone !== (on.length === 1)) { this.alone = on.length === 1; this.why.textContent = this.alone ? this.d.title : ''; on.forEach(i => this.cells[i].setAttribute('aria-label', this.pair(this.d.panels[i].note, this.alone ? this.mainText.textContent : this.t('由 {0} 播放', mmss(this.d.panels[i].t))))); }
    let y = 0;
    for (const row of rows) {
      const inner = W - gap * (row.items.length - 1), h = Math.round(row.h * W); let x = 0;
      row.items.forEach(([kind, i, share], k) => {
        const w = k === row.items.length - 1 ? W - x : Math.round(share * inner), node = kind === 'p' ? this.cells[i] : this.texts[i];
        Object.assign(node.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
        if (kind === 'p') this.crop(i, w, h);
        x += w + gap;
      });
      y += h + gap;
    }
    this.wall.style.height = y - gap + 'px';
  }
  // 1 至 3 格：由最少格數的排版推算，所以任何影片資料都適用，舊的也不用重做。主角是佔位最大的一格；文字格收起
  few(n, wide) {
    const { layouts, panels, video, safe } = this.d, L = layouts[Math.min(...Object.keys(layouts))], big = {}, A = video.w * safe[2] / (video.h * safe[3]);
    for (const m of ['wide', 'narrow']) for (const r of L[m]) for (const [k, i, share] of r.items) if (k === 'p') big[i] = (big[i] || 0) + r.h * share;
    const all = Object.keys(big).map(Number).sort((a, b) => a - b), k = all.reduce((a, i, j) => big[i] > big[all[a]] ? j : a, 0), hero = all[k], rest = k < all.length / 2 ? all.slice(k + 1) : all.slice(0, k);   // 其餘的取自同一邊：主角便在最前或最後，可以獨佔一行
    const on = [hero, ...(n < 2 ? [] : n < 3 ? [k ? all[0] : all.at(-1)] : [rest[0], rest.at(-1)])].sort((a, b) => a - b);
    const row = set => { const r = set.map(i => { const [, , w, h] = panels[i].focus; return Math.min(1.9, Math.max(.7, w * video.w / (h * video.h))); }), at = set.indexOf(hero); if (at >= 0) r[at] = 1.2 * Math.max(...r); const sum = r.reduce((a, b) => a + b); return { h: 1 / sum, items: set.map((i, j) => ['p', i, r[j] / sum]) }; };
    const full = i => ({ h: Math.min(1.25, 1 / Math.min(2.1, A)), items: [['p', i, 1]] });
    if (n === 1) return [full(hero)]; if (wide) return [row(on)];
    const others = on.filter(i => i !== hero), pair = n === 2 ? full(others[0]) : row(others); return hero < others[0] ? [full(hero), pair] : [pair, full(hero)];
  }
  get top() { return this.alone ? 0 : undefined; }     // 只有一格時像普通播放器：由頭播放
  crop(i, w, h) {
    const [l, t, vw, vh, V] = this.frame(i, w, h);
    for (const n of [this.cells[i].children[0], this.on(i)]) if (n) Object.assign(n.style, { width: V + 'px', left: -l * V + 'px', top: -t * V * this.d.video.h / this.d.video.w + 'px' });
    this.cells[i].dataset.view = [l, t, vw, vh].map(n => n.toFixed(4)).join();
  }
  frame(i, w, h) {
    const { video, safe: [sx, sy, sw, sh], panels } = this.d, [fx, fy, fw, fh] = (i.focus ? i : panels[i]).focus, A = video.w / video.h;
    const cover = Math.max(w / sw, h * A / sh), fit = Math.min(w / fw, h * A / fh), V = Math.max(cover, fit), H = V / A;
    const keep = (c, size, lo, len, full) => Math.min(Math.max(c * full - size / 2, lo * full), (lo + len) * full - size);
    return [keep(fx + fw / 2, w, sx, sw, V) / V, keep(fy + fh / 2, h, sy, sh, H) / H, w / V, h / H, V];
  }

  // —— 載入：首兩格預覽最優先；之後一邊補其餘預覽，一邊在背後取正片 ——
  async load() {
    if (this.begun) return; this.begun = true;
    const [a, b, ...rest] = this.shown;
    await this.peek(a, 'high'); if (b != null) await this.peek(b); this.fetchFilm();
    if (this.d.strip.src) { this.stripImg = new Image(); this.stripImg.src = this.href(this.d.strip.src); } if (this.d.map) { this.mapImg = new Image(); this.mapImg.crossOrigin = 'anonymous'; this.mapImg.src = this.href(this.d.map.small?.src || this.d.map.src); } if (this.d.fold) { this.foldImg = new Image(); this.foldImg.src = this.href(this.d.fold); }
    for (const i of rest) await this.peek(i);
  }
  peek(i, priority = 'auto') {
    const name = this.d.panels[i].peek;
    return this.files[name] ??= fetch(this.href(name), { priority }).then(r => { if (!r.ok) throw r.status; return r.blob(); })
      .then(b => { this.clips[i] = URL.createObjectURL(b); return true; }).catch(() => { delete this.files[name]; return false; });
  }
  on(i) { return this.peeks.find(v => v.at === i); }
  sit(i) {                                   // 把一個閒着的播放器移到這格；原來那格先換回靜止圖
    const now = this.on(i); if (now) return now; const v = this.peeks.find(v => !v.parentNode?.classList.contains('live') && v.paused) || this.peeks[0], c = this.cells[i];
    v.parentNode?.classList.remove('has'); v.at = i; v.style.cssText = c.children[0].style.cssText; c.children[0].after(v); v.src = this.clips[i]; v.load(); return v;
  }
  async ready(i, run) {                      // 換格後，等淡出完成才移走上一格的播放器，再預備下一格
    await wait(480); if (run !== this.run) return; const old = this.peeks.find(v => !v.parentNode?.classList.contains('live')); if (old?.at === i) return; old?.parentNode?.classList.remove('has');
    await wait(280); if (run === this.run && await this.peek(i) && run === this.run) this.sit(i);
  }
  // 正片：伺服器支援分段讀取便直接串流，點到哪裡讀到哪裡；不支援才整個取回
  fetchFilm() {
    return this.filming ??= (async () => {
      const url = this.href(this.d.video.src), ready = src => { if (this.v.src) return; this.v.src = src; this.v.load(); if (this.target != null) this.start(); };
      if (this.needRange) throw 0;
      if (!this.whole) {
        const p = await fetch(url, { headers: { Range: 'bytes=0-1' } }); p.body?.cancel();
        if (p.status === 206) return ready(url); if (this.d.video.duration > 300 && this.d.video.bytes > 45e6) { this.whole = true; this.needRange = true; throw 0; }
      }
      const r = await fetch(url); if (!r.ok) throw r.status;
      const parts = [], read = r.body.getReader(); let n = 0;
      for (;;) {
        const { done, value } = await read.read(); if (done) break;
        parts.push(value); n += value.length; this.pct = Math.min(99, Math.round(n / this.d.video.bytes * 100));
        if (this.target != null && !this.v.src) this.tell.textContent = this.t('載入影片 {0}%', this.pct);
      }
      ready(URL.createObjectURL(new Blob(parts, { type: 'video/mp4' })));
    })().catch(() => { this.filming = null; if (this.target != null && !this.v.src) this.failed(); });
  }

  // —— 播放器：單一影片檔、原生控制列 ——
  // 按住牆上一格：原位播放正片，再按下去便慢慢放大，約兩秒後進入播放器；中途放手便縮回
  press(c, i) {
    let t = 0, d = null; const up = () => c.classList.remove('press'), off = () => { clearTimeout(t); d = null; up(); };
    c.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button || this.mode === 'open') return; d = [e.clientX, e.clientY]; if (this.motion === 'reveal' && !this.calm && !this.arriving) { c.style.transformOrigin = `${e.offsetX}px ${e.offsetY}px`; c.classList.add('press'); setTimeout(up, 230); } clearTimeout(t); t = setTimeout(() => { if (d && this.mode !== 'open' && !this.grip) this.take(i); }, 380); });
    c.addEventListener('pointermove', e => { if (d && !this.grip && Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 10) off(); });
    for (const n of ['pointerup', 'pointercancel']) this.hear(window, n, () => { off(); if (this.grip === 'hold') this.letGo(); else if (this.pinched && !this.grip) setTimeout(() => { if (!this.grip) this.pinched = false; }, 350); this.speak(); });
    c.addEventListener('contextmenu', e => { if (d || this.pinched) e.preventDefault(); });
  }
  take(i) { this.enter(i); if (this.map) this.map.lap = 1; this.pinched = true; this.grip = 'hold'; this.goal = 0; this.pull = 40; this.since = performance.now(); this.v.muted = true; this.mum = true; if (this.v.src) this.start(); else this.fetchFilm(); }
  letGo() { this.grip = null; setTimeout(() => { this.pinched = false; }, 350); this.pull = this.pace; if (this.p > .5) this.goal = 1; else this.leave(); }
  speak() { if (this.mum && this.grip !== 'hold' && this.goal === 1) { this.mum = false; this.v.muted = false; } }   // 手機只准在手指離開那一刻開聲
  open(i, at, from) { this.brief = false; this.enter(i, at, from); this.commit(); }
  enter(i, at, from) {                             // 擺好鏡頭；兩指拉開時由手指帶動，點按時由 commit() 推進
    this.unpoint(true); this.arrived?.(); this.lesson?.(); this.calmDown(); const p = this.d.panels[i], c = this.cells[i], peek = this.on(i), live = !!peek && c.classList.contains('live');
    this.target = at ?? (live ? p.from + peek.currentTime : p.t + (i ? .04 : 0));   // 正在動的格由眼前那一刻接着播
    if (this.v.error) { this.v.removeAttribute('src'); this.v.load(); this.filming = null; }
    this.shot = c.classList.contains('has') ? peek : c.children[0];
    this.halt(); if (live && at == null) peek.play().catch(() => {});                // 放大期間畫面繼續動，不定格
    this.begun = true; this.from = i; this.roam = false; this.fresh = false; this.mode = 'open'; this.scrub = false; this.closing = false; this.tell.textContent = ''; this.v.volume = 1;
    this.hold.classList.remove('off'); this.copy();
    if (this.d.strip.src) this.tape.style.backgroundImage ||= `url("${this.href(this.d.strip.src)}")`;
    this.box.showModal(); this.film.classList.toggle('lean', this.motion !== 'fold'); { const a = getComputedStyle(this.wall.parentNode).getPropertyValue('--gp-accent').trim(); this.film.style.setProperty('--gp-mark', a && contrast(rgba(a), [0, 0, 0]) >= 4.5 ? a : '#fff'); } this.playKey.focus({ preventScroll: true }); this.map = this.d.map && SPACES.includes(this.motion) && Scene.make() ? this.space ??= this.makeSpace() : null; if (this.space) this.space.box.hidden = !this.map;
    this.p = this.pv = this.dx = this.dy = this.lu = this.lv = this.dusk = 0; this.soft = 1; this.wash = this.keep = false; if (this.map) this.map.dk = this.map.dv = 0; this.goal = 0; this.rest = new Rest(this.motion); this.opened = (this.opened || 0) + 1; this.pace = this.rest.style.speed * (this.rest.style.fold && this.opened > 2 ? 1.35 : 1); this.pull = this.pace; this.slowFrames = 0; this.rich ??= 1; this.still = matchMedia('(prefers-reduced-motion:reduce)').matches; if (this.map) { this.map.lap = 1; this.map.direct = true; } if (this.rest.style.glow && this.map && !this.still) { this.glow ??= Glow.make(); if (this.glow) this.box.append(this.glow.canvas); } else this.glow?.canvas.remove(); if (this.keyed) this.lightAt = null; if (this.light && !this.still && !this.map) { this.light.dust = []; this.box.insertBefore(this.light.canvas, this.player); this.player.style.zIndex = this.rest.kind === 'sharp' ? 0 : 1; this.light.canvas.removeAttribute('style'); this.light.canvas.className = 'fx'; this.light.canvas.style.zIndex = this.rest.kind === 'sharp' ? 1 : 0; }
    this.aim(i, from); this.draw(0); this.last = 0; cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(t => this.tick(t));
  }
  makeSpace() { const s = new Space(this); this.box.insertBefore(s.box, this.player); return s; }
  explore() {                                // 由牆直接進入影片空間
    const i = this.shown[0]; this.enter(i); if (!this.map) return; this.map.jump(this.map.doors[0].i, true); this.map.lap = 0; this.map.direct = false; this.goal = .5; this.pull = this.pace; this.push(1);
  }
  playAt(t, i, run) { this.target = t; this.roam = true; this.fresh = false; this.scrub = false; this.closing = false; this.v.volume = 1; if (run) { this.shot = this.v; this.copy(); } this.hold.classList.remove('off'); this.shot = null; const m = this.d.map, h = this.hold; if (!run) { h.width = m.w; h.height = m.h; } if (!run) { const g = this.map.pic(i); if (g?.im.naturalWidth) { const w = g.im.naturalWidth / g.cols, H = g.im.naturalHeight / g.rows; h.getContext('2d').drawImage(g.im, g.src[0] * w, g.src[1] * H, w, H, 0, 0, m.w, m.h); } } this.commit(); }
  copy() {                                   // 正片第一格未到之前，先顯示牆上那格的即時畫面
    const n = this.shot, w = n.videoWidth || n.naturalWidth, h = n.videoHeight || n.naturalHeight; if (!w) return;
    if (this.hold.width !== w || this.hold.height !== h) { this.hold.width = w; this.hold.height = h; } this.hold.getContext('2d').drawImage(n, 0, 0);
  }
  commit() {
    this.goal = 1; this.keep = false; this.pull = this.pace; this.push(1);
    if (this.v.src) this.start();
    else { this.tell.textContent = this.t('載入影片 {0}%', this.pct || 0); this.v.play().catch(() => {}); this.fetchFilm(); }   // 緊接手勢，先取得發聲許可
  }
  // 量度：牆上那格的畫面，與播放器內的畫面，要由哪裡走到哪裡
  aim(i, from) {
    const c = from || this.cells[i], q = c.getBoundingClientRect(), C = { left: q.left, top: q.top, right: q.right, bottom: q.bottom, width: q.width, height: q.height }, S = this.screen, B = this.box.getBoundingClientRect(), A = this.d.video.w / this.d.video.h;
    const [l, t, vw] = this.frame(i, C.width, C.height), V = C.width / vw, sx = B.left + S.offsetLeft, sy = B.top + S.offsetTop, sw = S.offsetWidth, sh = S.offsetHeight, Pw = Math.min(sw, sh * A), k = V / Pw;
    const fx = C.left + C.width / 2, fy = C.top + C.height / 2, reach = Math.hypot(innerWidth, innerHeight) * .62, far = b => clamp(Math.hypot(b.left + b.width / 2 - fx, b.top + b.height / 2 - fy) / reach), round = parseFloat(getComputedStyle(this.cells[i]).borderTopLeftRadius) || 0;
    this.eye = { i, c, C, k, x0: C.left - l * V, y0: C.top - t * V / A, x1: sx + (sw - Pw) / 2, y1: sy + (sh - Pw / A) / 2, px: (sw - Pw) / 2, py: (sh - Pw / A) / 2, sx, sy, sw, sh, Pw, Ph: Pw / A, fx, fy, reach, round, text: from ? this.texts.indexOf(from) : -1, wall: (w => ({ left: w.left, right: w.right, top: w.top, bottom: w.bottom }))(this.wall.getBoundingClientRect()), at: [scrollX, scrollY], paper: ground(this) };
    this.eye.nodes = [...this.shown.map(j => this.cells[j]), ...this.texts.filter(n => !n.hidden)].map(n => { const b = n.getBoundingClientRect(); return { n, b: [b.left, b.top, b.width, b.height], d: far(b) }; });
    if (this.map) { const s = this.map; s.scene = Scene.make().for(this); if (s.scene.canvas.parentNode !== s.box) s.mood.after(s.scene.canvas); s.wall(); s.size(); if (this.p === 0 || s.stale) { const k = s.M.findIndex(m => m.panel === i); s.jump(from && this.target != null ? s.M.reduce((a, m, j) => m.t <= this.target + .1 && m.t > s.M[a].t ? j : a, 0) : k); s.stale = false; } return; }
    this.tint(); if (this.light && !this.still) this.gather(far);
  }
  follow() {
    if (this.map) return;
    const e = this.eye, x = e.at[0] - scrollX, y = e.at[1] - scrollY; if (!x && !y) return; e.at = [scrollX, scrollY];
    const go = b => { b.left += x; b.right += x; b.top += y; b.bottom += y; }; [e.C, e.wall, ...(e.things || []).map(o => o.b)].forEach(go); for (const o of e.nodes) { o.b[0] += x; o.b[1] += y; } e.x0 += x; e.y0 += y; e.fx += x; e.fy += y;
  }
  // 收集牆上所有物件（影片格、每一行文字）和前後時刻的畫面，各自記下位置和遠近
  gather(far) {
    const e = this.eye, D = Math.min(2, devicePixelRatio || 1), put = [], seen = b => b.bottom > -innerHeight * .9 && b.top < innerHeight * 1.9;
    for (const j of this.shown) { const n = this.cells[j], b = n.getBoundingClientRect(); if (n !== e.c && !seen(b)) continue; const img = n.classList.contains('has') ? this.on(j) : n.children[0], v = n.dataset.view.split(',').map(Number), iw = img.videoWidth || img.naturalWidth, ih = img.videoHeight || img.naturalHeight; if (iw) put.push({ whole: n === e.c, b: { left: b.left, top: b.top, right: b.right, bottom: b.bottom, width: b.width, height: b.height }, d: far(b), order: j, w: b.width, h: b.height, draw: (g, x, y, w, h) => g.drawImage(img, v[0] * iw, v[1] * ih, v[2] * iw, v[3] * ih, x, y, w, h) }); }
    this.texts.forEach((n, j) => { const T = n.getBoundingClientRect(); if (n.hidden || !seen(T)) return; let row = 0;
      const lines = []; for (const sp of n.children) { const st = getComputedStyle(sp), node = sp.firstChild, r = document.createRange(); let cur; for (let i = 0; i < node.length; i++) { r.setStart(node, i); r.setEnd(node, i + 1); const b = r.getBoundingClientRect(); if (!cur || Math.abs(b.top - cur.top) > 4) lines.push(cur = { top: b.top, left: b.left, right: b.right, bottom: b.bottom, s: '', st }); cur.s += node.data[i]; cur.right = Math.max(cur.right, b.right); } }
      const ink = (g, L, x, y, z) => { g.save(); g.translate(x, y); g.scale(z, z); g.font = `${L.st.fontWeight} ${L.st.fontSize} ${L.st.fontFamily}`; g.fillStyle = L.st.color; g.textBaseline = 'middle'; g.fillText(L.s, 0, (L.bottom - L.top) / 2); g.restore(); };
      if (n === e.c) return put.push({ whole: true, w: T.width, h: T.height, draw: (g, x, y, w) => lines.forEach(L => ink(g, L, x + (L.left - T.left) * w / T.width, y + (L.top - T.top) * w / T.width, w / T.width)) });
      for (const L of lines) { const b = { left: L.left, top: L.top, right: L.right, bottom: L.bottom, width: L.right - L.left, height: L.bottom - L.top }; put.push({ b, d: clamp(far(b) - .05 + .06 * (row++ % 3)), word: true, w: b.width, h: b.height, draw: (g, x, y, w) => ink(g, L, x, y, w / b.width) }); }
    });
    // 全部拼進一張貼圖，上載一次便夠；畫布放在頁面內，字體才會與網頁一致
    const sheet = this.sheetMap ??= this.box.appendChild(el('canvas', 'off')), N = 2048; sheet.width = sheet.height = N; const g = sheet.getContext('2d'); let z = D;
    for (; z > .2; z *= .8) { let x = 4, y = 4, row = 0, ok = true; for (const o of put) { const w = Math.min(N - 8, Math.ceil(o.w * z)), h = Math.ceil(o.h * z); if (x + w + 4 > N) { x = 4; y += row + 8; row = 0; } if (y + h + 4 > N) { ok = false; break; } o.at = [x, y, w, h]; x += w + 8; row = Math.max(row, h); } if (ok) break; }
    for (const o of put) { o.draw(g, ...o.at); o.crop = o.at.map(v => v / N); } this.light.load('wall', sheet);
    e.things = put.filter(o => !o.whole).sort((a, b) => b.d - a.d); e.words = put.find(o => o.whole && (e.text < 0 || o.d == null))?.crop; e.path = e.things.filter(o => o.order != null).sort((a, b) => a.order - b.order);
    e.scale = Math.min(D, Math.sqrt((this.rich < 1 ? 9e5 : 2.4e6) / (innerWidth * innerHeight)));
    if (this.rest.style.fold) return this.foldRows();
    // 前後層：焦點前後時刻的真實畫面，散佈在鏡頭前方不同深度
    const K = this.d.strip, now = Math.floor(this.d.panels[e.i].t / K.step), n = innerWidth < 700 ? 18 : 26, side = 8, gw = 1024 / side, gh = Math.round(gw * K.h / K.w), m = this.timeMap ??= document.createElement('canvas'); m.width = 1024; m.height = Math.max(256, Math.ceil(n / side) * gh); const q = m.getContext('2d'); e.ghosts = [];
    const film = this.stripImg?.complete && this.stripImg.naturalWidth;
    for (let j = 1; j <= n; j++) { const at = ((now + (j % 2 ? 1 : -1) * Math.ceil(j / 2)) % K.n + K.n) % K.n, a = j * 2.39996, X = (j - 1) % side * gw, Y = Math.floor((j - 1) / side) * gh; if (film) q.drawImage(this.stripImg, at * K.w, 0, K.w, K.h, X, Y, gw, gh); e.ghosts.push({ z: .35 + 2 * j / n, x: Math.cos(a) * (.3 + .13 * (j % 4)), y: Math.sin(a) * (.3 + .13 * (j % 3)), photo: film && j % 3 !== 0, crop: [X / 1024, Y / m.height, gw / 1024, gh / m.height], c: this.colors[j % this.colors.length] }); }
    e.ghosts.sort((a, b) => b.z - a.z); this.light.load('time', m);
  }
  // —— 摺起的影片：整面牆是一條摺了起來的菲林，露出來的是分格，藏在格與格之間的是中間的每一刻 ——
  foldRows() {
    const e = this.eye, K = this.d.strip, img = this.foldImg, big = img?.complete && img.naturalWidth, cols = 10;
    if (big) { this.light.load('time', img); e.page = i => [i % cols / cols, Math.floor(i / cols) / Math.ceil(K.n / cols), 1 / cols, 1 / Math.ceil(K.n / cols)]; }
    else { const m = this.timeMap ??= document.createElement('canvas'), R = Math.ceil(K.n / cols); m.width = cols * K.w; m.height = R * K.h; const q = m.getContext('2d'); if (this.stripImg?.complete && this.stripImg.naturalWidth) for (let i = 0; i < K.n; i++) q.drawImage(this.stripImg, i * K.w, 0, K.w, K.h, i % cols * K.w, Math.floor(i / cols) * K.h, K.w, K.h); this.light.load('time', m); e.page = i => [i % cols / cols, Math.floor(i / cols) / R, 1 / cols, 1 / R]; }
    const T = j => this.d.panels[j].t, B = this.box.getBoundingClientRect(); e.slot = { x: B.left + this.film.offsetLeft + this.film.offsetWidth / 2, y: B.top + this.film.offsetTop + this.reel.offsetTop + 28 };
    const things = new Map(e.nodes.map(o => [o.n, []])); for (const t of e.things) { const n = t.order != null ? this.cells[t.order] : this.texts.find(n => { const b = things.get(n) && e.nodes.find(o => o.n === n).b; return b && t.b.left >= b[0] - 2 && t.b.right <= b[0] + b[2] + 2 && t.b.top >= b[1] - 2 && t.b.bottom <= b[1] + b[3] + 2; }); things.get(n)?.push(t); }
    e.rows = []; for (const o of [...e.nodes].sort((a, b) => a.b[1] - b.b[1] || a.b[0] - b.b[0])) { const j = this.cells.indexOf(o.n), it = { o, t: j < 0 ? null : T(j), things: things.get(o.n) }, row = e.rows.at(-1); row && Math.abs(row.items[0].o.b[1] - o.b[1]) < 3 ? row.items.push(it) : e.rows.push({ items: [it] }); }
    const all = Array.from({ length: K.n }, (_, i) => i), at = i => i * K.step; let past = 0;
    for (const w of e.rows) {
      const ts = w.items.map(i => i.t).filter(t => t != null), t0 = ts[0] ?? past, t1 = ts.at(-1) ?? past; past = t1; w.home = w.items.some(i => i.o.n === e.c);
      w.before = all.filter(i => at(i) < t0).reverse(); w.after = all.filter(i => at(i) >= t1); w.gaps = w.items.slice(0, -1).map((it, k) => { if (it.t == null) return []; const next = w.items.slice(k + 1).find(i => i.t != null)?.t; return next == null ? [] : all.filter(i => at(i) >= it.t && at(i) < next); });
      if (w.home) w.a = w.items.findIndex(i => i.o.n === e.c); else { const off = i => Math.abs(i.o.b[0] + i.o.b[2] / 2 - e.fx); w.a = w.items.reduce((m, i, k) => off(i) < off(w.items[m]) ? k : m, 0); }
    }
    // 同一鏡頭的時刻歸為一個弧面；太長的鏡頭每 7 個時刻分一段
    const cuts = this.d.cuts || [0], shot = i => cuts.findLastIndex(c => c <= at(i) + .05), arcs = list => { const out = []; for (const i of [...list].sort((a, b) => a - b)) { const g = out.at(-1); g && g.s === shot(i) && g.f.length < 7 ? g.f.push(i) : out.push({ s: shot(i), f: [i] }); } return out; };
    for (const w of e.rows) { w.before = arcs(w.before).reverse(); w.after = arcs(w.after); w.gaps = w.gaps.map(arcs); }
    e.rows.sort((a, b) => a.home - b.home);
  }
  camera(p) { const e = this.eye, m = smooth(p / .4), k = 1 - (innerWidth < 700 ? .46 : .32) * m; return { k, m, x: e.fx + (innerWidth / 2 - e.fx) * m, y: e.fy + (clamp(e.fy, innerHeight * .3, innerHeight * .66) - e.fy) * m, part: innerHeight * 1.05 * smooth((p - .4) / .58) }; }
  // b 是主角格此刻的位置：同一行的菲林緊貼着它，跟它一起變大、一起移動；其他行向上下讓開，露出影片的黑
  fold(gl, p, cam, b) {
    const e = this.eye, C = e.C, D = 1100, v = smooth((p - .5) / .48), A = this.d.video.w / this.d.video.h, K = this.d.strip, now = this.target ?? this.v.currentTime, mix = (a, b, k) => a + (b - a) * k, W = innerWidth, safe = this.d.safe || [0, 0, 1, 1], ry = b[3] / C.height, mx = b[0] + b[2] / 2, my = b[1] + b[3] / 2, pages = [], flat = [];
    const lens = (x, y, z) => { const o = (x - W / 2) / W, k = D / (D + z + 300 * o * o * cam.m); return [W / 2 + (x - W / 2) * k, y, k]; };      // 兩端微微退向遠處，看得見更多時刻
    for (const w of e.rows) {
      const [, y, , h] = w.items[0].o.b, Y = y + h / 2, up = Y < e.fy ? -1 : 1, rowY = w.home ? my + (Y - e.fy) * ry : cam.y + (Y - e.fy) * cam.k + up * cam.part, zoom = w.home ? ry : cam.k;
      if (rowY + h * zoom < -20 || rowY - h * zoom > innerHeight + 20 || !w.home && !this.rich) continue;
      const P = w.home ? (X, z) => lens(X >= C.right - 1 ? b[0] + b[2] + (X - C.right) * ry : b[0] + (X - C.left) * ry, rowY, z) : (X, z) => lens(cam.x + (X - e.fx) * cam.k, rowY, z);
      const d = clamp(Math.abs(Y - e.fy) / e.reach), u = smooth((p - .06 * d) / .42);
      // 一個鏡頭一段：由左至右是同一鏡頭由早到遲的切片，合起來是一幅完整畫面；轉鏡的地方才有摺痕
      const arc = (f, left, right, wide) => {
        const n = f.length, k = Math.ceil(6 / n), S = n * k, hs = safe[3], cw = Math.min(1, wide / h / A * hs), dep = mix(wide * .8, wide * .13, u); let shown = false;
        for (let j = 0; j < S; j++) {
          const a = j / S, c1 = (j + 1) / S, bend = t => dep * (1 - Math.sin(Math.PI * t)) ** 1.5, l = P(mix(left, right, a), bend(a)), q = P(mix(left, right, c1), bend(c1)), fall = x => w.home ? smooth(v * 1.3 - .3 * clamp(((x - mx) / W) ** 2 * 1.8)) : 0, gl_ = fall(l[0]), gr = fall(q[0]), go = (gl_ + gr) / 2;
          if (!go && (Math.max(l[0], q[0]) < -30 || Math.min(l[0], q[0]) > W + 30)) continue; shown = true;
          const near = g => smooth(g * 2.4), down = g => smooth((g - .12) / .88), gx = near(go), tone = t => 1 - .5 * mix(1.3, 1, u) * Math.abs(2 * t - 1) ** 5, i = f[Math.floor(j / k)], m = j % k, c = e.page(i), step = K.step * this.pps, X = e.slot.x + (i * K.step - now) * this.pps + step * m / k;   // 先在主角格背後合攏，再落成菲林帶，中間不留缺口
          pages.push(mix(l[0], X, near(gl_)), mix(l[1], e.slot.y, down(gl_)), mix(h / 2 * zoom * l[2], 28, down(gl_)), mix(q[0], X + step / k, near(gr)), mix(q[1], e.slot.y, down(gr)), mix(h / 2 * zoom * q[2], 28, down(gr)), c[0] + c[2] * mix(.5 - cw / 2 + cw * a, m / k, gx), c[1] + c[3] * mix(safe[1], 0, go), c[2] * mix(cw / S, 1 / k, gx), c[3] * mix(hs, 1, go), mix(tone(a), 1, go), mix(tone(c1), 1, go), smooth(p * 14), 0);
        }
        return shown;
      };
      const wideOf = g => h * Math.min(A / safe[3], 1.6) * Math.min(1, .34 + .13 * g.f.length), put = (it, x) => { if (it.o.n !== e.c) flat.push([it, x, w, P, rowY, zoom]); }, walk = dir => {
        const start = w.items[w.a].o.b; let X = dir > 0 ? start[0] + start[2] : start[0];
        for (let i = w.a; ; i += dir) {
          const next = w.items[i + dir], open = !next, list = open ? (dir > 0 ? w.after : w.before) : dir > 0 ? w.gaps[i] : [...w.gaps[i - 1]].reverse(), g = open ? 0 : dir > 0 ? next.o.b[0] - w.items[i].o.b[0] - w.items[i].o.b[2] : w.items[i].o.b[0] - next.o.b[0] - next.o.b[2];
          if (!list.length) X += dir * g; else { let miss = 0; for (const G of list) { const wide = wideOf(G), size = mix(open ? 0 : g / list.length, wide, u), to = X + dir * size; if (!arc(G.f, Math.min(X, to), Math.max(X, to), wide) && open && ++miss > 2 && !(w.home && v > 0)) break; X = to; } }
          if (open) break; const nw = next.o.b[2]; put(next, dir > 0 ? X : X - nw); X += dir * nw;
        }
      };
      if (w.items[w.a].things.length || w.home) { put(w.items[w.a], w.items[w.a].o.b[0]); if (w.home || w.items.some(i => i.t != null)) { walk(-1); walk(1); } }
    }
    gl.leaves(pages, 'time'); const wall = [], ink = 10 + smooth(cam.part / 60);
    for (const [it, x, w, P, rowY, zoom] of flat) for (const o of it.things) { const X = x + o.b.left - it.o.b[0], y = rowY + (o.b.top + o.b.height / 2 - it.o.b[1] - it.o.b[3] / 2) * zoom, l = P(X, 0), r = P(X + o.b.width, 0); wall.push(l[0], y, o.b.height / 2 * zoom * l[2], r[0], y, o.b.height / 2 * zoom * r[2], ...o.crop, ...(o.word && w.home ? [ink, ink] : [1, 1]), w.home ? 1 - smooth(v * 2.2) : 1, 0); }
    gl.leaves(wall, 'wall');
  }
  tint() {                                   // 粒子和線框的顏色取自那格的畫面
    const t = document.createElement('canvas'), n = 6; t.width = t.height = n; const g = t.getContext('2d', { willReadFrequently: true }); this.colors = [[1, 1, 1]];
    try { g.drawImage(this.hold, 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data, all = []; for (let i = 0; i < d.length; i += 4) all.push([d[i], d[i + 1], d[i + 2]]); this.colors = all.sort((a, b) => (Math.max(...b) - Math.min(...b)) - (Math.max(...a) - Math.min(...a))).slice(0, 9).map(c => { const up = Math.max(1, 190 / Math.max(...c, 1)); return c.map(v => Math.min(1, v * up / 255)); }); } catch {}
  }
  // 落定：主角格輕輕壓入牆面，旁邊的格被推開幾個像素，然後一次過回位；形狀不變，也不會推出牆外
  shake() {
    const e = this.eye, R = this.rest; this.wall.classList.add('shaking');
    for (const { n, b, d } of e.nodes) {
      const x = b[0] + b[2] / 2 - e.fx, y = b[1] + b[3] / 2 - e.fy, l = Math.hypot(x, y), f = R.push(d) * 5, F = e.wall;
      n.style.transform = !f ? '' : l < 2 ? `scale(${1 - R.push(0) * .012})` : `translate(${clamp(x / l * f, F.left - b[0], F.right - b[0] - b[2])}px,${clamp(y / l * f, F.top - b[1], F.bottom - b[1] - b[3])}px)`;
      n.style.opacity = l < 2 ? '' : R.lit(d);
    }
  }
  // 畫一刻：p 是鏡頭位置，0 在牆上，1 在播放器。所有物件都由同一個 p 推算，所以停在中途、反方向都連貫
  draw(p, dt = 0, tail = 0) {
    if (this.map) return this.map.draw(p);
    this.follow();
    const e = this.eye, S = this.screen.style, far = this.rest.style.fold && !this.still ? 1 : 0, out = far ? smooth((p - .45) / .47) : p, s = e.k ** (1 - out), q = Math.abs(e.k - 1) < .01 ? 1 - out : (s - 1) / (e.k - 1), pan = 1 - smooth(p), open = 1 - smooth(out * 1.15), at = (a, b) => a * open + b * (1 - open);
    const ox = e.x1 + (e.x0 - e.x1) * q + this.dx * pan, oy = e.y1 + (e.y0 - e.y1) * q + this.dy * pan, tx = ox - e.px * s - e.sx, ty = oy - e.py * s - e.sy;   // 畫面左上角
    const L = at((e.C.left - e.x0) / e.k + e.px, e.px), T = at((e.C.top - e.y0) / e.k + e.py, e.py), R = at(e.sw - ((e.C.right - e.x0) / e.k + e.px), e.px), M = at(e.sh - ((e.C.bottom - e.y0) / e.k + e.py), e.py), live = !this.still && this.rest.live, mid = p < 1 && (p > 0 || tail > 0), gl = this.still ? null : this.light;
    S.clipPath = p >= 1 ? 'none' : `inset(${T}px ${R}px ${M}px ${L}px round ${e.round * open / s}px)`;
    S.opacity = gl ? (p >= 1 ? 1 : .01) : this.closing ? clamp(p / .1) : e.text >= 0 ? clamp(p * 4) : 1; this.veil.style.opacity = smooth(p / (far ? .16 : .42)); this.veil.style.background = far ? e.paper : ''; if (far) { const c = this.camera(p), half = e.C.height / 2 * c.k; Object.assign(this.slit.style, { display: '', top: c.y - half - c.part + 'px', height: c.part ? 2 * (half + c.part) + 'px' : 0 }); } else this.slit.style.display = 'none';
    this.wall.classList.toggle('away', !!gl && p > (this.closing ? this.float ? 0 : .1 : .004));
    const rise = (n, a, b) => { const v = smooth((p - a) / (b - a)); n.style.opacity = v; n.style.transform = `translateY(${(1 - v) * 36}px)`; }; if (this.rest.style.fold) { this.film.style.opacity = smooth((p - .88) / .12); this.film.style.transform = ''; } else rise(this.film, .5, .86); rise(this.ctrl, .66, .98);   // 先菲林，後控制
    const w = [e.sx + tx + L * s, e.sy + ty + T * s, (e.sw - L - R) * s, (e.sh - T - M) * s]; this.win = w; this.cut = [(w[0] - ox) / (e.Pw * s), (w[1] - oy) / (e.Ph * s), w[2] / (e.Pw * s), w[3] / (e.Ph * s)]; 
    const Z = this.rest, Y = Z.style, cam = far ? this.camera(p) : null, z = (1 + Z.push(0) * (p >= 1 ? .008 : -.012)) * (cam ? cam.k + (1 - cam.k) * out : 1), b = [w[0] + w[2] * (1 - z) / 2 + (cam ? (cam.x - e.fx) * (1 - out) : 0), w[1] + w[3] * (1 - z) / 2 + (cam ? (cam.y - e.fy) * (1 - out) : 0), w[2] * z, w[3] * z];
    S.transform = p >= 1 && !live ? 'none' : `translate(${b[0] - e.sx}px,${b[1] - e.sy}px) scale(${z}) translate(${e.sx - w[0]}px,${e.sy - w[1]}px) translate(${tx}px,${ty}px) scale(${s})`;
    if (!gl) return;   // cut：窗內是影片的哪一部分
    const cx = w[0] + w[2] / 2, cy = w[1] + w[3] / 2, eye = [cx, cy], span = Math.max(innerWidth, innerHeight), K = Math.min(1 / e.k, 9), peak = Math.sin(Math.PI * p), glow = Z.glow * .45, wave = p * span * .95, seed = this.closing ? 1 - p : p;
    gl.canvas.style.opacity = tail ? tail * tail * (3 - 2 * tail) : this.closing && !this.float ? clamp(p / .1) : 1; gl.begin(innerWidth, innerHeight, e.scale, performance.now() / 1000 % 1000);
    // 最遠：一片光點，光波由主角格流出去，越遠越弱；到位後隨餘震一起暗下來
    if (Y.dots && this.rich && p > 0 && (mid || live)) gl.box({ kind: 1, box: [0, 0, innerWidth, innerHeight], eye, alpha: Math.max(peak * .55, glow * smooth(p * 2)), grid: 8, wave, band: 34 + span * .05 * (1 - p), reach: e.reach });
    if (mid) {
      if (!tail) gl.load('film', this.hold.classList.contains('off') ? this.v : this.hold);
      // 前後時刻的畫面和線框：鏡頭穿過它們，太近太遠都散焦
      if (Y.fold && !tail) { this.fold(gl, p, cam, b); const h = Math.min(26, b[3] * .2); gl.box({ kind: 2, box: [b[0] + h, b[1] + h, b[2] - 2 * h, b[3] - 2 * h], line: 3 * h, blur: h * 1.3, alpha: .8 * smooth(out * 5) * (1 - smooth(p * 4 - 3)), tint: [0, 0, 0] }); }   // 抽出來的一格在牆上投下陰影
      if (this.rich && !Y.fold) for (const [j, o] of e.ghosts.entries()) { if (Y.photo < 1 && (!Y.photo || j % 3)) continue;
        const z = o.z - 1.8 * p; if (z < .08) continue; const u = 1 / (z + .32), h = span * .08 * u, b = [cx + o.x * span * u * .85 - h * this.d.strip.w / this.d.strip.h / 2, cy + o.y * span * u * .85 - h / 2, h * this.d.strip.w / this.d.strip.h, h];
        const a = clamp(p * 5) * clamp((1 - p) * 2.8) * clamp((z - .08) * 5), blur = clamp(Math.abs(z - .75) - .18, 0, 1.4) * 13 * (z < .75 ? 1.6 : 1) * Y.blur, radius = 3 + e.round * u * .3;
        if (o.photo && Y.photo) gl.box({ map: 'time', box: b, crop: o.crop, alpha: a * .9 * Y.photo * (this.closing && Y.photo < 1 ? smooth(p * 2 - .4) : 1), blur, radius, base: clamp(z - 1.1) * .8 * Y.dots, grid: 5 }); if (Y.frame) gl.box({ kind: 2, box: b, alpha: a * .75, blur: blur * .5, radius, line: .8 + u * .5, tint: o.c });
      }
      // 牆上物件：近的先動走得快，遠的後動走得慢；光波經過時向外推一下
      const spot = o => { const own = clamp(p * 1.4 - .4 * o.d), z = K ** ((1.3 - .85 * o.d) * own), bx = o.b.left + o.b.width / 2 - e.fx, by = o.b.top + o.b.height / 2 - e.fy, len = Math.hypot(bx, by) || 1, push = Math.sin(Math.PI * clamp((p * 2.4 - o.d) / .7)) * 46 * Math.exp(-1.7 * o.d) / len; return { own, z, x: cx + bx * (z + push), y: cy + by * (z + push) }; };
      if (Y.frame) for (let j = 1; j < e.path.length; j++) { const a = spot(e.path[j - 1]), b = spot(e.path[j]), n = 14; for (let i = 0; i < n; i++) { const t = (i + .5) / n; gl.box({ kind: 2, box: [a.x + (b.x - a.x) * t - 1, a.y + (b.y - a.y) * t - 1, 2, 2], line: 1.6, alpha: peak * (1 - (a.own + b.own) / 2) * .6, tint: this.colors[j % this.colors.length] }); } }   // 因果線：把各格按次序連起
      if (!tail && !Y.fold) for (const o of e.things) { if (o.word && this.closing && !this.float && p < .1) continue; const m = spot(o), W = o.b.width * m.z, H = o.b.height * m.z; gl.box({ map: 'wall', box: [m.x - W / 2, m.y - H / 2, W, H], crop: o.crop, alpha: (1 - m.own) ** 1.15 * (this.closing && Z.kind === 'sharp' ? .75 : 1), blur: m.own * (o.word ? 9 : 10 + 16 * o.d) * Y.blur, radius: o.word ? 0 : e.round * m.z, eye, wave, dots: o.word ? 0 : .95 * smooth(p * 6) * Y.dots, base: o.word ? 0 : m.own * .45 * Y.dots, band: span * .13, grid: 7 }); }
      // 主角格：保持清晰，光波經過之處化成三色光點，再凝聚
      const reachIn = Math.hypot(w[2], w[3]) * .62, words = e.text >= 0;
      gl.box({ box: b, crop: this.cut, radius: e.round * open, eye, wave: seed * reachIn * 1.75 - reachIn * .2, band: reachIn * .34, dots: .6 * smooth(p * 6) * Y.dots, grid: 7, swap: words ? 1 : 0, crop2: e.words || [0, 0, 1, 1] });
      if ((this.closing || tail) && e.back) gl.box({ map: 'home', box: b, crop: this.cut, radius: e.round * open, alpha: smooth((.99 - p) / .14) });
    }
    // 銳利科技：角框由外面扣住主角格，跟到終點鎖定；隨即收起
    if (Z.kind === 'sharp' && (mid || live)) {
      const on = p > 0 && p < 1, out = on ? 5 + 16 * Math.sin(Math.PI * p) : 5 * Z.left, len = Math.min(30, b[2] * .14, b[3] * .2), alpha = on ? clamp(p * 9) : Z.left, W = Math.min(2, len), i0 = p >= 1 ? 7 : 0;   // 影片貼着屏幕邊，所以在播放器內向內收
      const [x0, y0, x1, y1] = [Math.max(4, b[0] - out + i0), Math.max(4, b[1] - out + i0), Math.min(innerWidth - 4, b[0] + b[2] + out - i0), Math.min(innerHeight - 4, b[1] + b[3] + out - i0)], bar = (x, y, w, h, a = alpha) => { gl.box({ kind: 2, box: [x - 1, y - 1, w + 2, h + 2], line: 2, alpha: a * .35, tint: [0, 0, 0] }); gl.box({ kind: 2, box: [x, y, w, h], line: W, alpha: a, tint: [1, 1, 1] }); };
      for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { bar(sx > 0 ? x : x - len, y - .5, len, 1); bar(x - .5, sy > 0 ? y : y - len, 1, len); }
      if (on) for (const o of e.things) if (!o.word) { const own = clamp(p * 1.4 - .4 * o.d), z = K ** ((1.3 - .85 * o.d) * own), x = cx + (o.b.left + o.b.width / 2 - e.fx) * z, y = cy + (o.b.top + o.b.height / 2 - e.fy) * z; gl.box({ kind: 2, box: [x - o.b.width * z / 2, y - o.b.height * z / 2, o.b.width * z, o.b.height * z], line: 1, radius: e.round * z, alpha: .35 * peak * (1 - own * .6), tint: this.colors[(o.order || 0) % this.colors.length] }); }
    }
    if (dt) { const n = Math.min(16, Math.abs(p - (this.pp ?? p)) * 60 * this.rich * Y.dots); if (n >= 1 || Math.random() < n) gl.burst(Math.ceil(n), w, this.colors, span * .75, this.closing); gl.points(dt, p >= 1 ? Z.glow * .8 : this.closing ? smooth(p * 3) : 1); }
    this.pp = p;
  }
  tick(now) {
    this.tellLayer(); if (this.mode !== 'open') return;
    const dt = this.last ? Math.min(.034, (now - this.last) / 1000) : .016; if (this.last && now - this.last > (this.rest.style.glow ? 45 : 30) && this.p > 0 && this.p < 1) { if (++this.slowFrames === 6 && this.rich === 1) { this.rich = .5; this.eye.scale *= .65; } else if (this.slowFrames > 14) this.rich = 0; } this.last = now;   // 手機跟不上便自動減層
    if (this.grip === 'hold') { const k = clamp((performance.now() - this.since - 500) / 1500); this.goal = k ** 1.7; if (k === 1) { this.grip = null; this.pull = this.pace; } }
    { const on = this.mum && this.mode === 'open' && this.fresh && !this.closing ? 1 : 0; this.inplace = (this.inplace || 0) + (on - (this.inplace || 0)) * (1 - Math.exp(-14 * dt)); }
    if (this.fresh && (this.p > (this.rest.style.kick ? .93 : .999) || this.mum) && !this.closing) this.hold.classList.add('off');   // 途中保持你點的那個畫面，到位後才溶接到正片
    const R = this.rest, busy = [this.map?.step(dt), this.map?.board(dt)].some(Boolean), wash = this.wash; if (this.p !== this.goal || wash || this.grip === 'hold' || R.live || this.stir || busy || this.closing && !this.grip && this.goal === 0) {
      if (this.still && !this.grip) this.p = this.goal; else this.move(dt); this.stir = R.live; this.wash = this.drift(dt); if (!R.live && this.p === 1 && this.light) this.light.dust = [];
      this.p = clamp(this.p); if (this.shot && !this.hold.classList.contains('off') && this.shot.videoWidth) this.copy();
      this.ticking = true; this.draw(this.p, dt); this.ticking = false; if (!this.grip) { const f = Math.exp(-9 * dt); this.dx *= f; this.dy *= f; }
      if (this.map && this.p === 1) this.map.lap = 0; if (this.map && this.goal === .5 && this.closing) { this.v.volume = clamp((this.p - .55) * 2.4); if (this.p === .5) { if (this.keep) { const s = this.map; s.on = s.focus; s.quietBy ??= this.v.muted; this.v.muted = true; s.ready = true; s.vivid = 1; this.keep = false; } else this.v.pause(); this.closing = false; this.v.volume = 1; } } else if (this.closing) { this.v.volume = clamp(this.p * 1.2); if (this.p === 0 && !this.grip && !this.wash) return this.land(); }
    }
    this.skim(); if (!this.scrub) { const t = this.target ?? this.v.currentTime; this.reel.scrollLeft = t * this.pps; this.show(t); }
    if (!(this.beat = (this.beat || 0) + 1 & 15)) { const v = this.v, D = this.d.video.duration, home = this.map && !this.map.direct ? this.t('返回瀏覽') : this.t('返回文章'); if (this.backKey.title !== home) { this.backKey.title = home; this.backKey.setAttribute('aria-label', home); } const got = !v.src ? (this.pct ? [[0, this.pct / 100 * D]] : []) : v.src.startsWith('blob:') ? [[0, D]] : [...Array(v.buffered.length)].map((_, i) => [v.buffered.start(i), Math.min(D, v.buffered.end(i))]); this.rule.load(got); this.map?.rule.load(got); }
    this.raf = requestAnimationFrame(t => this.tick(t));
  }
  // 光有自己的重量：跟着畫面走，遲一點起步，衝過一點才停。用手指帶動時也一樣，停手後光仍會滑行一下
  drift(dt) {
    if (!this.map || !this.glow || !this.rest.style.glow || this.still) return false; const lap = this.map.lap, to = mixn(clamp((this.p - .5) * 2), this.p, lap), w = this.closing ? 21 : 12.5, z = this.grip ? .55 : .82, n = Math.max(1, Math.round(dt * 240)), h = dt / n;
    for (let k = 0; k < n; k++) { this.lv += ((to - this.lu) * w * w - 2 * z * w * this.lv) * h; this.lu += this.lv * h; }
    const dim = this.closing ? (lap ? smooth((this.p - .35) / .6) : smooth((this.p - .55) / .4)) : lap ? smooth((this.p - .04) / .4) : smooth((this.p - .5) / .3); this.dusk += (dim - this.dusk) * (1 - Math.exp((this.closing ? -15 : -11) * dt)); if (Math.abs(dim - this.dusk) < .004) this.dusk = dim;   // 四周轉暗也遲一點，看得見旁邊的格向外退開
    if (Math.abs(to - this.lu) < .003 && Math.abs(this.lv) < .04 && this.dusk === dim) { this.lu = to; this.lv = 0; return false; } return true;
  }
  // 鏡頭：跟手指時貼着走；放手後保留原有速度，柔和到位
  move(dt) {
    const n = Math.max(1, Math.round(dt * 240)), h = dt / n, w = this.pull * (this.grip ? 1 : this.soft), z = this.grip ? 1 : this.rest.style.ease;
    this.soft += (1 - this.soft) * (1 - Math.exp(-9 * dt));
    for (let k = 0; k < n; k++) {
      const side = Math.sign(this.goal - this.p); this.rest.t += h; if (!side) continue;
      this.pv += ((this.goal - this.p) * w * w - 2 * z * w * this.pv) * h; this.p += this.pv * h; const gap = this.goal - this.p;
      if (!this.grip && gap * side <= 0 || Math.abs(gap) < .003 && Math.abs(this.pv) < .12) { this.p = this.goal; this.pv = 0; if (!this.grip) this.rest.t = 0; }
    }
  }
  // 兩指：畫面跟着手指的距離和位置；電腦觸控板的縮放手勢相同
  pinch() {
    for (const n of ['pointerdown', 'pointermove', 'touchmove']) for (const b of [this.wall, this.box]) b.addEventListener(n, e => { const t = e.touches; if (t?.length > 1) this.lightAt = mid(t); else if (t || e.buttons) this.lightAt = [(t ? t[0] : e).clientX, (t ? t[0] : e).clientY]; }, { passive: true });   // 光由手指的位置開始
    const far = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), mid = t => [(t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2];
    let d0 = 0, p0 = 0, m0, more = 0, near = null, straight = false, roll = null;
    const grab = (e, how) => { e.preventDefault(); this.pinched = true; this.grip = how; d0 = far(e.touches); m0 = mid(e.touches); p0 = this.p; this.goal = this.p; this.pull = 30; };
    this.wall.addEventListener('touchstart', e => {
      if (e.touches.length !== 2 || this.mode === 'open') return; const [x, y] = mid(e.touches);
      const inside = n => { const b = n.getBoundingClientRect(); return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom; };
      const i = this.shown.find(i => inside(this.cells[i])), j = this.texts.findIndex(n => !n.hidden && inside(n)); if (i == null && j < 0) return;
      if (i != null) this.enter(i, this.top); else { const to = this.d.texts[j].to - 1; this.enter(to, this.d.panels[to].t, this.texts[j]); } if (this.map) this.map.lap = 0; tried(9); grab(e, 'in');
    }, { passive: false });
    this.box.addEventListener('touchstart', e => {
      if (e.touches.length !== 2 || this.mode !== 'open' || this.grip) return; if (document.fullscreenElement) { near = far(e.touches); more = 0; this.pinched = true; return; } more = 0; straight = !!this.map?.direct && this.p === 1;
      if (this.map) { this.map.cancel(); if (this.p === 1) { this.up(); this.goal = 1; } else if (this.p === .5) this.back(); } else if (this.p === 1) this.back(); grab(e, 'out'); if (this.map) this.map.p0 = p0;
    }, { passive: false });
    // 播放時一指上下推：畫面跟着手指縮細，放手才返回；推得太少便彈回播放
    let one = null, down = 0; this.box.addEventListener('touchstart', e => { const P = e.composedPath(), alone = e.touches.length === 1 && this.mode === 'open' && !this.grip; one = alone && this.p === 1 && !document.fullscreenElement && P.includes(this.screen) || alone && this.p === .5 && this.goal === .5 && this.space?.gate && Math.abs(this.space.c - this.space.floor()) < .05 && P.includes(this.space.box) && !P.includes(this.space.dock) ? e.touches[0] : null; }, { passive: true });
    const drop = (e, x, y) => { if (!this.grip) { if (y < 0 || Math.abs(x) > Math.abs(y)) { one = null; return; } e.preventDefault(); if (y < 14) return; this.map.cancel(); this.back(); this.pinched = true; this.grip = 'drop'; this.pull = 30; down = y; } e.preventDefault(); this.goal = .5 - .5 * clamp((y - down) / (innerHeight * .6)); };
    const pull = e => {
      const t = e.touches[0], x = t.clientX - one.clientX, y = t.clientY - one.clientY; if (this.grip === 'drop' || !this.grip && this.p === .5) return drop(e, x, y);
      if (!this.grip) { if (Math.abs(y) < 12 || Math.abs(y) < Math.abs(x) * 1.3) return; if (this.map) { this.map.cancel(); this.map.direct ? this.back() : this.up(); this.map.p0 = 1; } else this.back(); this.goal = 1; this.pinched = true; this.grip = 'pull'; this.pull = 30; down = y; }
      e.preventDefault(); this.goal = 1 - (this.map && !this.map.direct ? .5 : 1) * clamp(Math.abs(y - down) / (innerHeight * .6)); this.dx = x; this.dy = y;
    };
    const move = e => {
      if (this.grip === 'hold') return e.preventDefault(); if (one && e.touches.length === 1 && (!this.grip || this.grip === 'pull' || this.grip === 'drop')) return pull(e);
      if (near && e.touches.length === 2) { more = Math.log(far(e.touches) / near); return e.preventDefault(); }
      if (!this.grip || e.touches.length !== 2) return; e.preventDefault();
      // 以倍數計：手指拉開多少倍，畫面便放大多少倍
      const zoom = Math.log(far(e.touches) / d0), room = this.map ? 2.1 : Math.max(.75, Math.abs(Math.log(this.eye.k))), [x, y] = mid(e.touches);
      more = p0 === 1 ? zoom : 0; this.goal = clamp(p0 + zoom / room); this.dx = x - m0[0]; this.dy = y - m0[1];
    };
    const end = e => {
      one = null; if (near) { if (e.touches.length > 1) return; near = null; setTimeout(() => { this.pinched = false; }, 350); if (more < -.25) document.exitFullscreen(); return; } if (this.grip === 'hold') return this.letGo(); if (this.grip === 'drop') { const far = (.5 - this.p) * 2 - this.pv * .12; this.grip = null; setTimeout(() => { this.pinched = false; }, 350); this.pull = this.pace; if (far > .25) this.leave(); else { this.closing = false; this.goal = .5; } return; } if (this.grip === 'pull') { const wide = this.map && !this.map.direct ? .5 : 1, far = (1 - this.p) / wide - this.pv * .12; this.grip = null; setTimeout(() => { this.pinched = false; }, 350); this.pull = this.pace; if (far > .25) { this.closing = true; this.goal = 1 - wide; } else { this.closing = false; this.goal = 1; this.v.volume = 1; } return; }
      if (!this.grip || e.touches.length > 1) return; const how = this.grip, push = roll ?? this.p + this.pv * .12; roll = null; this.grip = null; setTimeout(() => { this.pinched = false; }, 350);
      if (this.map) { this.pull = this.pace; const s = this.map; if (push > .74) { if (p0 < 1) s.play(s.focus); else { this.goal = 1; this.closing = false; this.v.volume = 1; s.direct = straight; if (more > .25) this.fullscreen(); } } else if (push > .16) { if (this.goal !== .5) { this.closing = p0 === 1; this.goal = .5; } this.hold.classList.add('off'); if (p0 < 1) { this.closing = false; this.target = null; if (p0 === 0) this.v.pause(); } } else this.leave(); return; }
      if (how === 'in' ? push > .3 : push > .72) { this.closing = false; this.v.volume = 1; if (how === 'in') this.commit(); else { this.goal = 1; if (more > .25) this.fullscreen(); } } else this.leave(); this.pull = this.pace;
    };
    for (const n of [this.wall, this.box]) { n.addEventListener('touchmove', move, { passive: false }); n.addEventListener('touchend', end); n.addEventListener('touchcancel', end); }
    for (const n of ['touchend', 'touchcancel']) this.hear(window, n, end, true);   // 手指在別處放開也要收尾，不會停在半途
    // 滑鼠按住影片拖動，等於一指推走
    this.screen.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button && this.mode === 'open' && this.goal === 1 && this.p > .9 && !this.grip && !document.fullscreenElement) { e.preventDefault(); one = e; } });
    this.hear(window, 'pointermove', e => { if (e.pointerType === 'mouse' && one && e.buttons) pull({ touches: [e], preventDefault() {} }); });
    this.hear(window, 'pointerup', e => { if (e.pointerType === 'mouse' && one) end({ touches: [] }); });
    // 滾輪和觸控板：遠近連續跟着轉動，停手才到位，一次只過一層。文章上普通滾輪只捲動網頁，要用觸控板拉開（或 Ctrl＋滾輪）
    let sum = 0, base = 0, rolling = false, rest; const stop = () => { if (!rolling) return; rolling = false; if (!this.grip) return; const to = base === 1 ? (sum < -.25 ? .5 : 1) : base === .5 ? (sum > .25 ? 1 : sum < -.25 ? 0 : .5) : sum > .25 ? Math.max(.5, this.goal > .74 ? 1 : .5) : 0; this.p = clamp(this.p); roll = to; end({ touches: [] }); };
    const turn = (z, e) => {
      if (!rolling) {
        if (this.grip) return; more = 0; sum = 0;
        if (this.mode === 'open') { base = this.goal === 1 && this.p > .6 ? 1 : this.map && this.goal === .5 && Math.abs(this.p - .5) < .2 ? .5 : 0; if (!base) return; straight = !!this.map?.direct && base === 1; if (this.map) { if (base === 1) { this.up(); this.goal = 1; } else { this.map.cancel(); this.back(); } } else this.back(); this.grip = 'out'; }
        else { const i = this.cells.findIndex(c => e.composedPath().includes(c)); if (i < 0 || z < 0) return; base = 0; this.enter(i); if (this.map) this.map.lap = 0; this.grip = 'in'; }
        rolling = true; p0 = base; this.goal = this.p; this.pull = 20; this.pinched = true;
      }
      if (!this.grip) { rolling = false; return; } this.lightAt = [e.clientX, e.clientY]; sum += z; this.goal = clamp(base + sum / 2.1, base === 1 ? .5 : 0, 1); clearTimeout(rest); rest = setTimeout(stop, 130);
    };
    const wheel = (n, act) => n.addEventListener('wheel', e => { const d = clamp(e.deltaY * (e.deltaMode ? 33 : 1), -60, 60); act(e, d); }, { passive: false });
    wheel(this.wall, (e, d) => { if (!e.ctrlKey) return; e.preventDefault(); turn(-d * .011, e); });
    wheel(this.box, (e, d) => { if (this.mode !== 'open' || e.composedPath().some(x => x === this.film || x === this.space?.dock)) return; const deep = rolling ? base === 1 : this.goal === 1; if (!e.ctrlKey && !deep) return; e.preventDefault(); turn(-d * (e.ctrlKey ? .011 : .009), e); });
  }
  reelUI() {
    const { strip: k, video, panels } = this.d, film = el('div', 'film'), reel = this.reel = el('div', 'reel'), tape = this.tape = el('div', 'tape');
    this.pps = 56 * k.w / k.h / k.step;      // 每秒佔多少 px
    tape.style.width = video.duration * this.pps + 'px'; tape.style.backgroundSize = `${k.n * k.step * this.pps}px 100%`;
    if (k.pages) { const span = k.per * k.step * this.pps, P = k.pages.map((x, i) => { const n = el('i', 'leaf'); n.style.left = i * span + 'px'; n.style.width = x.n * k.step * this.pps + 'px'; tape.append(n); return n; }); this.unroll = t => { const c = Math.floor(t / k.step / k.per); if (c === this.rolled) return; this.rolled = c; P.forEach((n, i) => { n.style.backgroundImage = Math.abs(i - c) <= 1 ? `url("${this.href(k.pages[i].src)}")` : 'none'; }); }; }
    panels.slice(1).forEach(p => { const b = el('b'); b.style.left = p.t * this.pps + 'px'; tape.append(b); });
    { let was = 'article'; this.tellLayer = () => { const l = this.layer; if (l !== was) { const from = was; was = l; this.say('layer', { from }); } }; }
    const M = this.d.map?.moments, T = (M || panels).map(m => m.t).sort((a, b) => a - b), order = M?.map((_, i) => i).sort((a, b) => M[a].t - M[b].t), of = t => (this.d.map?.chapters || this.d.map?.topics)?.findIndex(g => g.items.some(i => M[i].t === t)), kin = T.map(of), rule = this.rule = new Ruler(video.duration, T, this.t('時間尺，左右拖動'), this.long ? this.parts(order) : null); reel.append(tape); film.append(reel, rule.root); reel.tabIndex = 0;
    rule.start = () => { hold(); from = {}; film.classList.add('on'); }; rule.move = x => { const t = rule.t(x); reel.scrollLeft = t * this.pps; this.show(t); }; rule.end = () => { from = null; film.classList.remove('on'); settle(); }; rule.key = d => this.seek(this.v.currentTime + d * 2);
    this.ruled = t => { if (!rule.fit()) return; let k = 0; T.forEach((a, i) => { if (t >= a - .05) k = i; }); rule.nowAt = t; rule.draw(rule.x(t), k, i => kin[k] == null || kin[i] === kin[k]); };
    for (const [a, x] of Object.entries({ role: 'slider', 'aria-label': this.t('影片位置，左右拖動'), 'aria-valuemin': 0, 'aria-valuemax': Math.round(video.duration) })) reel.setAttribute(a, x);
    // 用戶拖動：先停在手指所在的畫面，放手並停定後才繼續播
    let from = null, idle;
    const hold = () => { if (this.mode === 'open' && !this.scrub) { this.scrub = this.roam = true; this.brief = false; this.resume = !this.v.paused; this.v.pause(); } clearTimeout(idle); };
    const settle = () => { clearTimeout(idle); idle = setTimeout(() => { if (!this.scrub || from) return; this.seek(reel.scrollLeft / this.pps); this.scrub = false; if (this.resume) this.v.play().catch(() => {}); }, 160); };
    reel.addEventListener('pointerdown', e => { hold(); from = { x: e.clientX, left: reel.scrollLeft, mouse: e.pointerType === 'mouse', moved: false }; if (from.mouse) { reel.setPointerCapture(e.pointerId); reel.classList.add('grab'); } });
    reel.addEventListener('pointermove', e => { if (from?.mouse) { from.moved ||= Math.abs(e.clientX - from.x) > 4; if (from.moved) reel.scrollLeft = from.left - (e.clientX - from.x); } });
    const up = e => { if (!from) return; const f = from; from = null; reel.classList.remove('grab');
      if (e.type === 'pointerup' && Math.abs(e.clientX - f.x) < 5 && Math.abs(reel.scrollLeft - f.left) < 2) { const b = reel.getBoundingClientRect(); reel.scrollLeft = f.left + e.clientX - b.left - b.width / 2; }   // 點一下菲林：跳到該處
      settle(); };
    for (const n of ['pointerup', 'pointercancel']) reel.addEventListener(n, up);
    reel.addEventListener('wheel', e => { hold(); if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); reel.scrollLeft += e.deltaY; } settle(); }, { passive: false });
    reel.addEventListener('touchend', () => { from = null; settle(); });
    reel.addEventListener('scroll', () => { if (!this.scrub) return; const t = reel.scrollLeft / this.pps; this.show(t); if (!this.v.seeking) this.seek(t); if (!from) settle(); });
    reel.addEventListener('keydown', e => { const d = { ArrowLeft: -2, ArrowRight: 2, PageUp: -10, PageDown: 10 }[e.key]; if (d) { e.preventDefault(); this.seek(this.v.currentTime + d); } });
    return film;
  }
  seek(t) { this.v.currentTime = Math.min(Math.max(t, 0), this.d.video.duration - .05); }
  show(t) { const s = Math.round(t); if (s !== this.sec) { this.sec = s; this.reel.setAttribute('aria-valuenow', s); this.reel.setAttribute('aria-valuetext', mmss(t)); } this.unroll?.(t); this.clock.textContent = `${this.brief ? this.t('重點') + ' ' : ''}${mmss(t)} / ${mmss(this.d.video.duration)}`; this.ruled(t); }
  toggle() { const v = this.v; if (v.src && this.target == null) v.paused ? v.play().catch(() => {}) : v.pause(); }
  skip(d) {
    this.roam = true; const P = this.d.panels, t = this.v.currentTime; let i = 0; P.forEach((p, k) => { if (t >= p.t - .05) i = k; });
    if (d < 0 && t - P[i].t > 2) d = 0;
    this.seek(P[Math.min(Math.max(i + d, 0), P.length - 1)].t + .04);
  }
  fullscreen() {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (this.player.requestFullscreen) this.player.requestFullscreen().catch(() => this.v.webkitEnterFullscreen?.()); else this.v.webkitEnterFullscreen?.();
  }
  start() {
    const v = this.v, t = this.target; if (t == null) return;
    const jump = () => { if (this.target !== t) return; if (Math.abs(v.currentTime - t) > .3) v.currentTime = t; this.target = null; if (!v.seeking && !v.paused) this.fresh = true; };
    v.readyState ? jump() : v.addEventListener('loadedmetadata', jump, { once: true });
    v.play().then(() => { this.tell.textContent = ''; }, e => { if (e.name === 'NotAllowedError') { this.target = null; this.tell.textContent = this.t('按播放鍵開始'); } });
  }
  failed() {
    clearTimeout(this.slow);
    this.say('error', { reason: this.needRange ? 'range' : 'film', code: this.v.error?.code }); if (this.mode !== 'open') return;
    this.tell.textContent = this.t(this.needRange ? '這個網站未能播放長片' : '影片未能載入，請返回文章再試一次') + (this.v.error ? ` (${this.v.error.code})` : '');
    this.v.removeAttribute('src'); this.filming = null;
  }
  // 縮回：落在正在播那一幕的格；途中影片繼續播，聲音漸細
  back() {
    if (this.map) { const s = this.map, straight = this.p === 1; if (straight) { const t = this.v.currentTime; if (this.v.readyState > 1) { this.shot = this.v; this.copy(); this.hold.classList.add('off'); this.shot = null; } const on = this.roam ? s.at(t) : s.M.findIndex(m => m.panel === this.from); s.jump(on < 0 ? s.at(t) : on); } else s.hush(); const m = s.M[s.home]; let i = this.shown[0]; for (const k of this.shown) if (m.t >= this.d.panels[k].t - .05) i = k; if (m.panel != null && this.shown.includes(m.panel)) i = m.panel; const b = this.cells[i].getBoundingClientRect(); if (b.bottom < 40 || b.top > innerHeight - 40) this.cells[i].scrollIntoView({ block: 'center' }); this.closing = true; s.lap = straight || s.lap ? 1 : 0; return this.aim(i); }
    const t = this.roam ? this.v.currentTime : this.d.panels[this.from].t; let i = this.shown[0]; for (const k of this.shown) if (t >= this.d.panels[k].t - .05) i = k;   // 放回抽出來的位置；用戶自己跳到別處，才落在當時那一幕
    const c = this.cells[i], b = c.getBoundingClientRect(); if (b.bottom < 40 || b.top > innerHeight - 40) c.scrollIntoView({ block: 'center' });
    this.closing = true; if (this.v.readyState > 1) { this.shot = this.v; this.copy(); this.hold.classList.add('off'); this.shot = null; } this.aim(i); const n = c.classList.contains('has') ? this.on(i) : c.children[0]; this.eye.back = !!(n.videoWidth || n.naturalWidth); if (this.light && this.eye.back) this.light.load('home', n);
  }
  browse() { if (this.mode !== 'open' || this.goal !== 1 || this.grip) return; if (document.fullscreenElement) document.exitFullscreen(); this.up(); }
  up() {                                     // 由播放退回影片空間：停在正在播的那一格
    const s = this.map, i = s.at(this.v.currentTime); s.direct = false; if (this.v.readyState > 1) { this.shot = this.v; this.copy(); this.hold.classList.add('off'); this.shot = null; }
    s.lap = 0; s.jump(i); this.closing = true; this.keep = !!this.rest.style.kick && !this.still && this.v.readyState > 1; this.target = null; this.tell.textContent = ''; this.goal = .5; this.pull = this.pace; this.push(-1); s.nodes[i].n.focus({ preventScroll: true });
  }
  close() { if (this.map && this.mode === 'open' && this.goal === 1 && !this.map.direct) { if (document.fullscreenElement) document.exitFullscreen(); return this.up(); } if (this.mode !== 'open' || (this.closing && this.goal === 0)) return; if (document.fullscreenElement) document.exitFullscreen(); this.back(); this.leave(); this.pull = Math.max(this.pace, this.rest.style.speed * (this.rest.style.fold ? 1.35 : 1)); }
  push(way) { const k = this.rest.style.kick; const v = this.pv * way; if (k && !this.still && v < -.2) this.soft = .55; else if (k && !this.still && v < k * .5) this.pv = way * k * (this.map?.lap ? 1 : .5); }   // 按下去的力，令畫面立即起步；正在動的便保留原有動量，自然掉頭
  leave() { this.keep = false; if (this.p > .02) this.push(-1); this.closing = true; this.target = null; this.tell.textContent = ''; this.goal = 0; }
  land() {
    queueMicrotask(() => this.tellLayer()); this.grip = null; setTimeout(() => { if (this.mode !== 'open') this.pinched = false; }, 60);
    if (this.mum) { this.mum = false; this.v.muted = false; } this.inplace = 0;
    if (this.map) { this.draw(0); this.map.hush(); this.v.pause(); this.v.volume = 1; this.closing = false; this.box.close(); this.mode = 'idle'; this.turn = CYCLES; this.wall.classList.remove('lent'); this.cells[this.eye.i].focus({ preventScroll: true, focusVisible: !!this.keyed }); this.shown.forEach(i => this.peek(i)); return this.label(); }
    const e = this.eye, c = this.light?.canvas; this.draw(0); this.v.pause(); this.v.volume = 1;
    if (!this.still && this.float) { this.box.after(c); c.popover = 'manual'; c.showPopover(); this.tail = 1; }   // 光點移到不阻礙操作的一層，慢慢淡出
    this.closing = false; this.box.close(); this.mode = 'idle'; this.turn = CYCLES; this.wall.classList.remove('away');
    if (!this.still) { let last = performance.now(); const go = now => {
      const dt = clamp((now - last) / 1000, .001, .034); last = now; this.move(dt); this.tail = Math.max(0, this.tail - dt / .34);
      if (!this.rest.live && !this.tail) return this.calmDown();
      this.shake(); if (this.tail) this.draw(0, dt, this.tail); else c?.popover && c.matches(':popover-open') && c.hidePopover(); this.raf = requestAnimationFrame(go);
    }; if (this.tail) this.draw(0, .001, 1); this.shake(); cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(go); }
    this.cells[e.i].focus({ preventScroll: true, focusVisible: !!this.keyed }); this.shown.forEach(i => this.peek(i)); this.label();
  }
  calmDown() {                               // 餘震完結，或用戶已開始下一個動作：全部歸位
    if (this.mode !== 'open') cancelAnimationFrame(this.raf); this.tail = 0; const c = this.light?.canvas; if (c?.popover) { if (c.matches(':popover-open')) c.hidePopover(); c.popover = null; c.remove(); }
    this.wall.classList.remove('shaking'); for (const n of [...this.cells, ...this.texts]) n.style.transform = n.style.opacity = n.style.filter = '';
  }

  // —— 入場 ——
  // 圖未到時是暗的光點底；牆進入畫面、圖片齊了，一道光掃過，約 1 秒。每頁只有第一條片做，其餘淡入
  darken() {
    if (this.motion !== 'reveal' || this.calm || !this.d.map) return; this.wall.classList.add('dark'); this.first = !GoodPart.greeted?.isConnected; if (this.first) GoodPart.greeted = this;
    let go; this.arriving = new Promise(r => { go = r; }); let light, raf, over = false;
    this.arrived = () => { if (over) return; over = true; cancelAnimationFrame(raf); light?.end(); if (!light) this.wall?.classList.add('fade'); this.wall?.classList.remove('dark'); setTimeout(() => this.wall?.classList.remove('fade'), 600); this.arrived = this.arriving = null; go(); };
    const view = () => { const b = this.wall.getBoundingClientRect(), t = Math.max(b.top, 0), e = Math.min(b.bottom, innerHeight); return [b, t, e, e - t]; };
    let y1st, t1st; const look = now => { if (over) return; const [b, , , h] = view(); if (t1st && now > t1st) this.fast = mixn(this.fast || 0, Math.abs(scrollY - y1st) / (now - t1st), .4); y1st = scrollY; t1st = now; if (h > Math.min(innerHeight * .42, b.height * .6)) return start(); raf = requestAnimationFrame(look); };
    const start = async () => {
      const [b, t, e] = view(), y0 = Math.max(0, t - b.top), y1 = Math.min(b.height, e - b.top + innerHeight * .25), on = this.shown.map(i => this.cells[i]).filter(c => c.offsetTop < y1 && c.offsetTop + c.offsetHeight > y0), pics = on.map(c => c.children[0]);
      await Promise.race([Promise.all(pics.map(n => n.decode().catch(() => {}))), wait(1500)]); if (over) return;
      const g = this.first && document.visibilityState === 'visible' ? Glow.make() : null; if (!g || g.canvas.isConnected) return this.arrived();
      const H = y1 - y0, W = b.width, seenH = e - b.top - y0, far = Math.hypot(W * .9, seenH), cells = on.filter(c => c.children[0].naturalWidth).map(c => { const n = c.children[0], x = c.offsetLeft, y = c.offsetTop - y0, w = c.offsetWidth, h = c.offsetHeight; return { c, src: n, home: [x, y, w, h], in: [n.offsetLeft, n.offsetTop, n.offsetWidth, n.offsetHeight], at: ((x + w * .3) / W + (y + h * .3) / seenH) / 4 + Math.hypot(x + w * .3 - W * .1, y + h * .3) / far / 2, t: null }; });
      const pose = (o, k) => { const z = 1 - .035 * k, [x, y, w, h] = o.home, X = x + w * (1 - z) / 2, Y = y + h * (1 - z) / 2 + 14 * k; o.b = [X, Y, w * z, h * z]; o.pic = [X + o.in[0] * z, Y + o.in[1] * z, o.in[2] * z, o.in[3] * z]; o.c.style.transform = k ? `translateY(${14 * k}px) scale(${z})` : ''; }; cells.forEach(o => pose(o, 1));
      light = g.wall(cells, W, H, seenH, parseFloat(getComputedStyle(on[0]).borderRadius) || 0); if (!light) return this.arrived();
      const c = g.canvas; c.classList.add('sweep'); Object.assign(c.style, { left: 0, top: y0 + 'px', width: W + 'px', height: H + 'px' }); light.draw(-.12); this.wall.append(c); this.wall.classList.add('rise'); this.wall.classList.remove('dark');
      const stop = light.end; light.end = () => { c.classList.remove('sweep'); stop(); on.forEach(n => { n.style.transform = ''; }); requestAnimationFrame(() => this.wall?.classList.remove('rise')); }; let last, slow = 0, x = -.12, vx = 1 + Math.min(1.2, this.fast || 0), age = 0; let before = 0; const step = now => { if (last && now - last > 60 && ++slow > 5) return this.arrived(); last = now; const dt = Math.min(.034, before ? (now - before) / 1000 : .016); before = now; age += dt;
        vx += (2.1 - vx) * (1 - Math.exp(-3.2 * dt)); vx *= x > .75 ? Math.exp(-2.2 * dt) : 1; x += vx * dt;   // 光有慣性：滑得越快，光起步越快
        let rest = true; for (const o of cells) { if (o.hit == null && x > o.at) o.hit = age; const t = o.hit == null ? 0 : age - o.hit, k = o.hit == null ? 1 : Math.exp(-8.5 * t) * (Math.cos(8 * t) + .85 * Math.sin(8 * t)); pose(o, t > .62 ? 0 : k); if (o.hit == null || t <= .62) rest = false; }
        if (x > 1.45 && rest || age > 2.2) return this.arrived(); light.draw(x, .62 * smooth(age / .16), Math.min(9, vx * 3.6)); raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(look);
  }

  // —— 滑鼠：移過去等於把手指放在畫面上 ——
  mouse() {
    const W = this.wall, over = e => { if (e.pointerType !== 'mouse' || this.mode === 'open' || this.arriving) return; const i = this.cells.findIndex(c => e.composedPath().includes(c)); if (i < 0) return this.unpoint(); if (this.pointed === i) return; this.unpoint(true); this.pointed = i; this.cells[i].classList.add('hot'); clearTimeout(this.linger); this.linger = setTimeout(() => this.preview(i), 80); };
    W.addEventListener('pointermove', over); W.addEventListener('pointerleave', () => this.unpoint());
  }
  unpoint(moving) { if (this.pointed == null) return; const i = this.pointed; this.pointed = null; this.cells[i].classList.remove('hot'); clearTimeout(this.linger); if (!moving) this.linger = setTimeout(() => this.resume(i), 240); }
  async preview(i) {
    if (this.still || this.mode === 'open') return; const run = ++this.run; this.load(); if (!await this.peek(i) || run !== this.run || this.pointed !== i) return;
    this.peeks.forEach(v => v.pause()); this.cells.forEach((c, j) => c.classList.toggle('live', j === i)); const v = this.sit(i); v.loop = true; if (v.readyState) v.currentTime = 0; this.mode = 'relay'; this.wall.classList.add('relay'); this.why.textContent = this.alone ? this.d.title : this.d.panels[i].why; v.play().catch(() => {});
  }
  resume(i) { if (this.pointed != null || this.mode === 'open') return; if (this.turn < CYCLES && !this.calm && this.seen) { this.step = (this.shown.indexOf(i) + 1) % this.shown.length; this.relay(); } else { this.halt(); this.label(); } }

  // —— 牆面接力 ——
  wake() {
    if (this.mode === 'open') return;
    const on = this.seen && !document.hidden && !this.calm && this.turn < CYCLES;
    if (on && this.mode === 'idle') { this.load(); this.relay(); }
    if (!on && this.mode === 'relay') this.halt();
    this.label();
  }
  label() {
    if (this.motion === 'reveal' && !this.glow && !this.calm) setTimeout(() => { this.glow ??= Glow.make(); if (this.d.map) { const first = Scene.one === undefined, S = Scene.make(); if (!S && first) this.label(); if (S && !S.host) { S.for(this); S.get(this.href(this.d.map.small?.src || this.d.map.src)); } } }, 700);
    this.mapBtn.hidden = !this.d.map || !SPACES.includes(this.motion); this.moveBtn.textContent = this.mode === 'relay' ? this.t('停住畫面') : this.t('讓畫面動'); }
  halt() { this.run++; this.mode = 'idle'; this.peeks.forEach(v => v.pause()); this.cells.forEach(c => c.classList.remove('live')); this.wall.classList.remove('relay'); }
  async relay() {
    const run = ++this.run, P = this.d.panels; this.mode = 'relay'; this.peeks.forEach(v => { v.loop = false; }); if (this.arriving) await this.arriving;
    while (run === this.run) {
      const S = this.shown, k = this.step % S.length, i = S[k], last = k === S.length - 1, ok = await this.peek(i);
      if (run !== this.run) return;
      if (ok && k && await this.teach(i) && run !== this.run) return;
      if (ok) {
        const v = this.sit(i); if (v.readyState) v.currentTime = 0; this.cells.forEach((c, j) => c.classList.toggle('live', j === i)); this.wall.classList.add('relay');
        const played = await v.play().then(() => true, e => e.name !== 'NotAllowedError');
        if (run !== this.run) return;
        if (!played) return this.locked();
        this.why.textContent = this.alone ? this.d.title : P[i].why; this.ready(S[(k + 1) % S.length], run);
        await wait(((v.duration || 3) + .15) * 1000);
      } else await wait(300);
      if (run !== this.run) return;
      this.step = (k + 1) % S.length;
      if (last && ++this.turn >= CYCLES) { this.halt(); this.why.textContent = this.alone ? this.d.title : TOUCH() ? this.t('點一格播放，或用兩指拉開') : this.t('移過去預覽，點一下播放'); this.label(); return; }
    }
  }
  // 手機第一次看見這面牆：在畫面上示範一次「兩指拉開」。用過，或已看過兩次，便不再出現
  async teach(i) {
    if (this.taught || !TOUCH() || this.calm || tried() >= 2) return; const c = this.cells[i], b = c.getBoundingClientRect(); if (b.top < 0 || b.bottom > innerHeight || b.width < this.wall.clientWidth * .45) return;
    this.taught = true; tried(tried() + 1); this.cells.forEach(n => n.classList.toggle('live', n === c)); this.why.textContent = ''; const how = el('span', 'how', this.t('兩指拉開，走進影片')); c.append(how);
    const w = b.width, h = b.height, x = c.offsetLeft + w / 2, y = c.offsetTop + h / 2, far = Math.min(w, h * 1.6) * .3, go = { duration: 3000, easing: 'linear' }, S = 'cubic-bezier(.45,0,.15,1)', tips = [-1, 1].map(k => { const n = el('i', 'tip'); this.wall.append(n); const at = (d, z) => `translate(${x + k * d}px,${y - k * d * .55}px) scale(${z})`; n.animate([{ opacity: 0, transform: at(15, 1.5) }, { opacity: 1, transform: at(15, 1), offset: .16, easing: S }, { opacity: 1, transform: at(far, 1), offset: .56 }, { opacity: 1, transform: at(far, 1), offset: .68 }, { opacity: 0, transform: at(far, 1.5), offset: .8 }, { opacity: 0, transform: at(far, 1.5) }], go); return n; });
    c.style.zIndex = 5; const grow = c.animate([{ transform: 'none' }, { transform: 'none', offset: .16, easing: S }, { transform: 'scale(1.1)', offset: .56 }, { transform: 'scale(1.1)', offset: .7, easing: S }, { transform: 'none' }], go);
    how.animate([{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .86 }, { opacity: 0 }], go);
    this.lesson = () => { how.remove(); grow.cancel(); tips.forEach(n => n.remove()); c.style.zIndex = ''; this.lesson = null; }; await Promise.race([grow.finished.catch(() => {}), wait(3400)]); this.lesson?.(); return true;
  }
  locked() {                                 // 裝置禁止自動播放（例如省電模式）：第一下觸碰便啟動
    this.halt(); this.mode = 'locked'; this.why.textContent = this.t('點一下，讓畫面動起來');
    this.hear(document, 'pointerup', () => { if (this.mode === 'locked') { this.mode = 'idle'; this.wake(); } }, { once: true });
  }
}
if (globalThis.customElements && !customElements.get('good-part')) customElements.define('good-part', GoodPart);
