"""拍 README 的動圖 promo/hero.webp：逐格推進網頁時鐘，所以在慢電腦上也順暢。"""
import sys; sys.path.insert(0, str(__import__('pathlib').Path(__file__).resolve().parent.parent / 'tests'))
import subprocess, tempfile
from common import *
from PIL import Image

FPS, W, H = 15, 1000, 625
CLOCK = """(()=>{let now=0,id=0;const q=new Map,timers=new Map,on=new WeakSet,rate=1;
performance.now=()=>now;const D=Date.now();Date.now=()=>D+now;
window.requestAnimationFrame=f=>(q.set(++id,f),id);window.cancelAnimationFrame=i=>q.delete(i);
window.setTimeout=(f,ms=0,...a)=>(timers.set(++id,{f,a,at:now+Math.max(1,+ms||0)}),id);window.clearTimeout=i=>timers.delete(i);
window.setInterval=(f,ms=0,...a)=>(timers.set(++id,{f,a,at:now+Math.max(1,ms),every:Math.max(1,ms)}),id);window.clearInterval=window.clearTimeout;
const M=HTMLMediaElement.prototype,all=window.__v=new Set;M.play=function(){if(!on.has(this)){on.add(this);all.add(this);this.dispatchEvent(new Event('play'));this.dispatchEvent(new Event('playing'))}return Promise.resolve()};
M.pause=function(){if(on.has(this)){on.delete(this);all.delete(this);this.dispatchEvent(new Event('pause'))}};Object.defineProperty(M,'paused',{get(){return !on.has(this)}});
if(M.requestVideoFrameCallback||HTMLVideoElement.prototype.requestVideoFrameCallback)HTMLVideoElement.prototype.requestVideoFrameCallback=function(f){return requestAnimationFrame(t=>f(t,{mediaTime:this.currentTime}))};
window.__step=async ms=>{now+=ms;
 for(const [i,t] of [...timers])if(t.at<=now){if(t.every)t.at=now+t.every;else timers.delete(i);try{t.f(...t.a)}catch(e){console.error(e)}}
 await Promise.all([...all].map(v=>new Promise(r=>{if(v.readyState<1)return r();const end=v.duration-.05,to=v.currentTime+ms/1000;let done=0;const ok=()=>{if(!done){done=1;v.removeEventListener('seeked',ok);v.dispatchEvent(new Event('timeupdate'));r()}};v.addEventListener('seeked',ok);v.currentTime=to>end?(v.loop?0:end):to;setTimeoutReal(ok,700)})));
 for(const a of document.getAnimations()){if(a.__t===undefined){a.__t=now-ms;a.pause()}try{const e=a.effect.getComputedTiming().endTime;const t=now-a.__t;if(t>=e)a.finish();else a.currentTime=t}catch(e){}}
 const run=[...q.values()];q.clear();for(const f of run)try{f(now)}catch(e){console.error(e)}}})();"""
CLOCK = 'window.setTimeoutReal=window.setTimeout.bind(window);' + CLOCK

def main():
    with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
        b = browser(pw); g = b.new_page(viewport=dict(width=W, height=H)); g.on('pageerror', lambda e: print('ERR', e)); g.add_init_script("localStorage.setItem('gp-pinch',9);" + CLOCK); g.goto(serve(ROOT) + '/examples/basic.html')
        step = lambda ms=1000 / FPS: g.evaluate(f'__step({ms})')
        for i in range(400):
            step(50)
            if i == 40: g.evaluate(f"document.querySelector('h1').scrollIntoView();scrollBy(0,-12)")
            if i > 80 and g.evaluate(f'!!({Q}.wall&&!{Q}.arriving&&{Q}.v.readyState>1&&{Q}.mapImg?.complete)'): break
        acts = {3.4: f'{Q}.explore()', 5.6: f'{Q}.space.turn(1)', 7.2: f'{Q}.space.turn(3)', 9: f'{Q}.space.go({Q}.space.at0+2)', 11: f'{Q}.map.play({Q}.space.focus)'}; n = 0
        for k in range(int(14 * FPS)):
            for t in [t for t in acts if t <= k / FPS]: g.evaluate(f'void {acts.pop(t)}')
            step(); g.wait_for_timeout(12); g.screenshot(path=f'{tmp}/{k:04}.png'); n += 1
        b.close(); (ROOT / 'promo').mkdir(exist_ok=True)
        if '--frames' in sys.argv: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '15', '-i', f'{tmp}/%04d.png', '-vf', 'fps=1.5,scale=320:-1,tile=6x4', '-frames:v', '1', '/tmp/hero.png'], check=True)
        # 每格獨立儲存（kmax=1）：只存差異會留下一塊塊殘影。900 闊已是 README 顯示的大小
        F = [Image.open(f'{tmp}/{k:04}.png').convert('RGB').resize((900, round(900 * H / W)), Image.LANCZOS) for k in range(n)]; F[0].save(ROOT / 'promo/hero.webp', save_all=True, append_images=F[1:], duration=round(1000 / FPS), loop=0, quality=42, method=6, kmin=0, kmax=1)
    print('promo/hero.webp', (ROOT / 'promo/hero.webp').stat().st_size // 1024, 'KB')

if __name__ == '__main__': main()
