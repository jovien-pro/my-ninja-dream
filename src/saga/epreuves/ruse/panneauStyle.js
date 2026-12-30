// Same ink, paper and sunset as the journal, set on the edges of the screen so
// the street stays in view. Everything fits a phone held sideways.
export const style = `
.inRuse :is(#mobility,#chakra,#skills,#bladeKeys,#artStatus,#sight,#meetStrip,#enterRoom,#hit,#launch){display:none!important}
.ruse{--night:#11192d;--paper:#fff6db;--sun:#ff922b;--jade:#5fd3b4;--verm:#ff6a4d;position:fixed;inset:0;z-index:6;pointer-events:none;color:var(--paper);font:600 15px/1.35 var(--adv-text,system-ui);text-shadow:0 1px 3px #070d21bf}
.ruse [hidden]{display:none!important}
.ruse :is(small,b,strong,em,p,li,h3){text-transform:none;letter-spacing:normal;margin:0}
.ruseAsk .sagaCaption{bottom:calc(var(--ruAsk,300px) + 44px)!important}
.ruse strong,.ruse h3,.ruClock,.ruse .ruAct{font-family:var(--adv-display,Impact,sans-serif);font-weight:400;letter-spacing:.02em}
.ruTop{position:absolute;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:grid;justify-items:center;gap:6px;width:min(440px,60vw)}
.ruTop>*{background:linear-gradient(103deg,#0d1327f5 26%,#182338ed 76%,#171a2fd6);clip-path:polygon(1.4% 0,100% 4%,98.4% 100%,0 95%)}
.ruVs{display:flex;align-items:center;gap:20px;padding:6px 26px 8px}
.ruVs span{display:grid;justify-items:center}.ruVs small{color:#ffce8b;font-size:12px}.ruVs strong{font-size:27px;line-height:1;font-variant-numeric:tabular-nums}.ruVs em{color:var(--sun);font-style:normal}
.ruClock{padding:3px 20px 5px;font-size:21px;font-variant-numeric:tabular-nums}
.ruTop ul{list-style:none;margin:0;padding:8px 20px 10px;display:grid;gap:6px;width:100%}
.ruTop li{display:grid;grid-template-columns:minmax(72px,auto) 1fr;gap:12px;align-items:center;font-size:13px}
.ruTop i{position:relative;height:9px;background:#050b1c;border-radius:5px;overflow:hidden;box-shadow:inset 0 0 0 1px #ffffff24}
.ruTop i b{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#ff7a2a,#ffc35a)}
.ruTop .ok i b{background:linear-gradient(90deg,#2ea68b,#7fe8c8)}.ruTop .bad i b{background:linear-gradient(90deg,#a4231a,#ff6a4d)}
.ruTop i u{position:absolute;inset:0;z-index:1;background:#7fe8c833;border:solid #7fe8c8;border-width:0 2px}
.ruBanner{position:absolute;top:max(15%,var(--ruTop,0px));left:50%;transform:translateX(-50%);width:max-content;max-width:min(560px,46vw);text-align:center}
.ruBanner>div{padding:7px 32px 10px;background:linear-gradient(103deg,#0d1327fa,#1b2440f2);clip-path:polygon(2% 6%,99% 0,100% 90%,0 100%);animation:ruIn .28s cubic-bezier(.2,1.4,.4,1)}
.ruBanner small{display:block;color:var(--sun);font-size:12px}.ruBanner strong{display:block;font-size:clamp(17px,1.8vw,23px);line-height:1.14;text-wrap:balance}
.ruBanner .good small{color:var(--jade)}.ruBanner .bad small{color:var(--verm)}
.ruBoard{position:absolute;right:max(18px,env(safe-area-inset-right));top:120px;width:min(290px,30vw);max-height:calc(100dvh - 270px);overflow:hidden;padding:12px 18px 14px;background:#fff3d6f2;color:#1b2138;text-shadow:none;clip-path:polygon(0 1%,99% 0,100% 99%,1% 100%);font-size:14px;line-height:1.28}
.ruse .ruBoard h3{margin:0 0 6px;font-size:19px;line-height:1.05;color:#a52e1a}
.ruBoard ol{list-style:none;margin:0;padding:0;display:grid;gap:5px}
.ruBoard li{padding-left:16px;position:relative}.ruBoard li::before{content:'';position:absolute;left:1px;top:.48em;width:7px;height:7px;border-radius:50%;box-shadow:inset 0 0 0 1.5px #1b213888}
.ruBoard .ok::before{background:#1d8a70;box-shadow:none}.ruBoard .bad::before{background:#c1331c;box-shadow:none}.ruBoard .now{font-weight:700}.ruBoard .now::before{background:#ff922b;box-shadow:none}.ruBoard .dim{color:#1b213899}.ruBoard .ok{color:#14604e}
.ruSpeech{position:absolute;left:50%;bottom:max(96px,13dvh);transform:translateX(-50%);width:min(620px,74vw);text-align:center}
.ruSpeech p{display:inline-block;margin:0;padding:10px 26px 12px;background:#0f1730e8;clip-path:polygon(1% 0,100% 3%,99% 100%,0 97%);font-size:16px;text-wrap:pretty}
.ruSpeech b,.ruAsk b{display:block;color:#ffb95c;font-size:13px}
.ruAsk{position:absolute;left:50%;bottom:max(26px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(640px,88vw);pointer-events:auto}
.ruAsk>div{display:grid;gap:7px;padding:15px 20px 17px;background:linear-gradient(103deg,#0d1327fa,#182338f7);clip-path:polygon(.8% 0,100% 1%,99.4% 100%,0 99%)}
.ruse .ruAsk p{margin:0 0 5px;font-size:16px;text-wrap:pretty}
.ruAsk button{min-height:44px;padding:8px 16px;text-align:left;color:var(--paper);background:#2a375ca6;border:0;font:inherit;line-height:1.25;cursor:pointer;touch-action:manipulation}
.ruAsk button small{display:block;font-weight:500;color:#ffdca6;font-size:13px}
.ruAsk button.on{background:linear-gradient(100deg,#ff922b,#ffb84d);color:#151c33;text-shadow:none}.ruAsk button.on small{color:#3f2708}
.ruAsk button:disabled{opacity:.42;cursor:auto;text-decoration:line-through}
.ruKeys{position:absolute;left:50%;bottom:max(24px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:20px;padding:7px 20px 8px;background:#0f1730d9;white-space:nowrap;font-size:14px}
.ruKeys span{display:flex;align-items:center;gap:8px}
.ruKeys kbd{min-width:24px;padding:2px 7px;background:#fff3d4;color:#11192d;border-radius:3px;text-shadow:none;text-align:center;font:700 12px/1.4 var(--adv-text,system-ui)}
.ruKeys .mv::before{content:'ZQSD'}.ruKeys .ac::before{content:'Espace'}
body.usingPad .ruKeys .mv::before{content:'Stick'}body.usingPad .ruKeys .ac::before{content:'A'}
body.padSimple .ruse .ruKeys .ac::before{content:var(--ruButton)!important}
body.padSimple .ruse .ruAsk button.on::before{content:var(--ruButton);display:inline-block;margin-right:10px;padding:2px 6px;background:#151c33;color:#fff4d8;border-radius:3px;font-weight:700}
body.touch .ruKeys kbd{display:none}
.ruse .ruAct{position:absolute;display:none;right:max(26px,env(safe-area-inset-right));bottom:max(30px,env(safe-area-inset-bottom));width:96px;height:96px;border-radius:50%;border:3px solid #fff3d4;background:radial-gradient(circle at 40% 32%,#ffb84d,#ef6a1e);color:#151c33;text-shadow:none;font-size:18px;line-height:1.05;pointer-events:auto;touch-action:none}
body.touch .ruse .ruAct{display:block}body.touch .ruse.asking .ruAct{display:none}
@keyframes ruIn{from{opacity:0;transform:scale(.9)}}
.ruVeil{position:absolute;inset:0;z-index:-1;background:#0a0f1e;opacity:0}.ruVeil.held{opacity:1}.ruVeil.on{animation:ruVeil .9s ease-out}@keyframes ruVeil{0%,28%{opacity:1}}
@media (prefers-reduced-motion:reduce){.ruBanner>div{animation:none}}
@media (max-width:760px),(max-height:480px){.ruBoard{width:34vw;top:76px;font-size:12px;padding:8px 12px;max-height:46dvh}.ruBoard h3{font-size:16px}.ruSpeech{bottom:74px;width:60vw}.ruSpeech p{font-size:14px;padding:7px 18px}.ruKeys{font-size:12px;bottom:12px}.ruAsk button{min-height:42px;padding:5px 12px;font-size:14px}.ruAsk>div{gap:5px;padding:10px 14px}.ruBanner{top:max(14%,var(--ruTop,0px));max-width:min(560px,56vw)}}
`
