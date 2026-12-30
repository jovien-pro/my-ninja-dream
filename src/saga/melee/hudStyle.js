// Kept with the code that draws it: the offline build only inlines the sheets
// listed in index.html, and this one belongs to the fight alone.
export const style = `
/* ---- how shaken a stance is: from the centre outwards, until it gives way */
.shaken {
  --strain: 0;
  position: relative;
  height: calc(var(--face) * 0.095);
  margin: 0.32em 0 0.1em 0.3em;
  transform: skew(-15deg);
  background: #0a0f16cc;
  box-shadow: 0 0 0 1px #0e0e16, inset 0 0 0 1px #ffffff14;
  overflow: hidden;
  transition: opacity 0.4s;
}
.opponent .shaken { margin: 0.32em 0.3em 0.1em 0 }
.shaken i {
  position: absolute;
  inset: 0;
  transform: scaleX(0);
  background: color-mix(in oklab, #f4d06b, #ff4a21 calc(var(--strain) * 100%));
  box-shadow: 0 0 6px #ffb84a88;
}
.shaken b {
  position: absolute;
  inset: 0 calc(50% - 1px);
  background: #fff3d0;
  opacity: 0.75;
}
.shaken.calm { opacity: 0.42 }
.shaken.near i { background: linear-gradient(#ffe39a, #ff5a26 60%) }
.shaken.broken i { background: #fff6d8; box-shadow: 0 0 14px 3px #ffc94f }

/* ---- the logs each side can still leave behind */
.logs { display: flex; gap: 0.2em; margin: 0.22em 0 0 0.42em }
.logs[hidden] { display: none }
.logs.held { opacity: 0.4 }
.opponent .logs { flex-direction: row-reverse; margin: 0.22em 0.42em 0 0 }
.logs svg { width: calc(var(--face) * 0.29); height: calc(var(--face) * 0.135); overflow: visible; filter: drop-shadow(0 1px 1px #000a) }
.logs path, .logs ellipse { fill: #c98a4b; stroke: #1b120b; stroke-width: 1.3 }
.logs ellipse { fill: #f3d6a0 }
.logs .bark { fill: none; stroke: #7a4a22; stroke-width: 1.2 }
.logs .spent { opacity: calc(0.3 + 0.45 * var(--grown, 0)); filter: grayscale(calc(0.9 - 0.8 * var(--grown, 0))) }

#duel .duelBars { padding-block: 0.15em 0.42em }
#duelTell { margin-top: 7px }
#duel[data-threat=breaker] #duelTell { background: #a14508f2; color: #fff1dc }
#duel[data-threat=sweep] #duelTell { background: #0d5686f2; color: #eaf8ff }
#duel[data-threat=grab] #duelTell { background: #58299af2; color: #f6ecff }
#duel[data-threat=missile] #duelTell, #duel[data-threat=art] #duelTell { background: #7e2114f0 }
#duel[data-threat=help] #duelTell { background: #14603df2; color: #e9fff1 }
#duelTell > svg { display: none }

/* ---- the words of a contest and the number of opponents */
#fightTerms {
  display: grid;
  justify-items: center;
  gap: 1px;
  width: fit-content;
  margin: 4px auto 0;
  padding: 3px 14px 4px;
  color: #ffefca;
  text-align: center;
  background: linear-gradient(90deg, transparent, #0b131bd9 18% 82%, transparent);
  font: 700 13px/1.25 system-ui, sans-serif;
}
#fightTerms span { font-weight: 500; font-size: 11px; color: #cfdbe0 }
#fightTerms span:empty { display: none }
#fightTerms.late b { color: #ff8f6b }
#fightTerms.battle {
  grid-auto-flow: column;
  align-items: center;
  gap: 12px;
  padding: 5px 21px;
  background: linear-gradient(105deg, #0c1929ef 70%, #213244ed 70%);
  clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%);
  font-variant-numeric: tabular-nums;
}
#fightTerms.battle b { color: #ffca66; text-transform: uppercase; letter-spacing: .035em }
#fightTerms.battle span { color: #fff7df; font-size: inherit; font-weight: 800 }
#fightTerms:not(.battle) strong { display: none }
#fightTerms.battle strong { color: #8deaff; padding-left: 6px }
@media (max-width: 470px), (max-height: 480px) {
  .touch #fightTerms.battle { font-size: 10px; padding: 3px 13px; gap: 7px; white-space: nowrap }
}
#hitCombo.swept #comboTitle { color: #81ecff }

/* ---- what the two buttons do, right now */
#fightMoves {
  position: relative;
  display: flex;
  gap: 2px;
  width: fit-content;
  margin: 7px auto 0;
  font: 700 14px/1 system-ui, sans-serif;
  color: #fff3da;
}
#fightMoves span {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 7.6em;
  padding: 7px 16px 8px 12px;
  background: #0d1721e6;
  clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%);
}
#fightMoves span[hidden] { display: none }
#fightMoves kbd, #fightCall kbd, #elan kbd, #fightLesson kbd, #duelCue kbd {
  display: inline-grid;
  place-items: center;
  min-width: 1.75em;
  height: 1.75em;
  padding: 0 0.45em;
  box-sizing: border-box;
  color: #16202a;
  background: linear-gradient(#fffdf2, #ecd9ad);
  border: 0;
  border-radius: 4px;
  box-shadow: 0 2px 0 #8d6b36;
  font: 800 0.86em/1 system-ui, sans-serif;
}
#fightMoves.hot span { background: #8e3512ee }
#fightMoves > i {
  position: absolute;
  inset: auto 6px -4px;
  height: 3px;
  transform: scaleX(0);
  transform-origin: left;
  background: linear-gradient(90deg, #ffb257, #fff3b0);
}
#fightMoves.charging > i { background: linear-gradient(90deg, #6fd0ff, #fff) }
#fightMoves.edgeBeat > i { background: #88f7ff; box-shadow: 0 0 7px #16bdff }
#hitCombo.precise #comboTitle { color: #81ecff }

/* ---- élan: a stroke of ink that fills as the fight gets better */
#elan {
  position: absolute;
  left: 0;
  top: calc(var(--row) - var(--arena-y));
  display: flex;
  align-items: center;
  width: clamp(132px, 15vw, 200px);
  height: 25px;
  font: italic 900 14px/1 system-ui, sans-serif;
  color: #fff6df;
}
#hud:has(#unseal:not([hidden])) #elan { top: calc(var(--row) - var(--arena-y) + 37px) }
#elan[hidden], .touch #elan { display: none }
#elan svg { position: absolute; inset: 0; width: 100%; height: 100%; fill: #0c141cd9 }
#elan i {
  position: absolute;
  inset: 6px 7px 6px 9px;
  transform: scaleX(0);
  transform-origin: left;
  clip-path: polygon(3% 45%, 14% 12%, 99% 0, 94% 40%, 100% 55%, 90% 100%, 9% 100%, 13% 70%, 0 78%);
  background: linear-gradient(90deg, #a83a17, #ff8a2b 60%, #ffd269);
}
#elan span { position: relative; margin-left: 20px; letter-spacing: 0.03em; text-shadow: 0 1px 3px #000, 0 0 2px #000 }
#elan kbd { position: relative; margin-left: auto; margin-right: 12px; font-style: normal }
#elan[data-rank="3"] i { background: linear-gradient(90deg, #c04a12, #ffb02e 55%, #fff0a8) }
#elan.full i { background: linear-gradient(90deg, #ff8a1f, #ffe889 50%, #ffffff) }
#elan.full span { color: #2a1205; text-shadow: 0 0 5px #ffe7a8 }

/* ---- on the fighters */
#fightWorld { position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: 0 }
#fightWorld::before, #fightWorld::after { content: ''; position: absolute; inset: 0; opacity: 0; transition: opacity 0.16s }
#fightWorld::before { background: radial-gradient(ellipse at center, transparent 66%, #2f8fbe4a 100%) }
#fightWorld::after { background: radial-gradient(ellipse at center, transparent 64%, #b3170f61 100%); transition-duration: 0.5s }
#fightWorld.slow::before, #fightWorld.low::after { opacity: 1 }
.allyMark { position: absolute; left: 0; top: 0; width: 0; height: 0; z-index: 2 }
.allyMark[hidden] { display: none }
.allyMark p {
  position: absolute;
  bottom: 0;
  left: 0;
  translate: -50% 0;
  display: grid;
  width: max-content;
  max-width: min(17em, 62vw);
  margin: 0;
  padding: 5px 13px 7px 11px;
  color: #f3fff4;
  background: linear-gradient(90deg, #0f5a3ff2, #0c3b33e6);
  border-left: 4px solid #8ff0b1;
  clip-path: polygon(0 0, 100% 0, calc(100% - 7px) 100%, 0 100%);
  font: 700 15px/1.25 system-ui, sans-serif;
}
.allyMark b { color: #a9f5c2; font: 800 11px/1.2 system-ui, sans-serif; letter-spacing: 0.02em }
.allyMark s { position: absolute; left: 0; top: 12px; display: none; margin: -8px 0 0 -6px; border: 8px solid #0000; border-left: 12px solid #8ff0b1; border-right: 0 }
.allyMark.off s { display: block }
.allyMark.support p {
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  column-gap: 8px;
  background: linear-gradient(95deg, #10232bf5, #101c29eb);
  border-color: var(--technique);
  font-size: clamp(12px, 1.4vw, 14px);
  padding: 5px 14px 5px 5px;
}
.allyMark.support img { grid-row: 1 / 3; width: 35px; height: 35px; object-fit: cover; border-radius: 50%; border: 1px solid var(--technique) }
.allyMark.support b { align-self: end; color: var(--technique); color: color-mix(in srgb, var(--technique) 65%, white) }
.allyMark.support span { align-self: start }
.allyMark.support s { border-left-color: var(--technique) }
.foeMark { position: absolute; left: 0; top: 0; width: 0; height: 0; z-index: 1 }
.foeMark[hidden] { display: none }
.foeSign {
  position: absolute;
  left: -27px;
  bottom: 6px;
  width: 54px;
  height: 54px;
  display: none;
  place-items: center;
  border-radius: 50%;
  background: radial-gradient(circle, #0c1219f5 58%, #0c121900 72%);
}
.foeSign em { display: none; width: 34px; height: 34px; filter: drop-shadow(0 0 5px currentColor) }
.foeSign em svg { width: 100%; height: 100% }
.foeSign u { position: absolute; inset: 2px; border: 3px solid; border-radius: 50%; text-decoration: none; will-change: transform }
.foeMark[data-sign=breaker] .foeSign { display: grid; color: #ff9a3d }
.foeMark[data-sign=sweep] .foeSign { display: grid; color: #6fd3ff }
.foeMark[data-sign=grab] .foeSign { display: grid; color: #d3a0ff }
.foeMark[data-sign=blow] .foeSign { display: grid; color: #ffe3b0 }
.foeMark[data-sign=breaker] .breaker, .foeMark[data-sign=sweep] .sweep, .foeMark[data-sign=grab] .grab, .foeMark[data-sign=blow] .blow { display: block }
/* From outside the picture: the point says on which side. */
.foeSign s { position: absolute; left: 50%; top: 50%; display: none; margin: -11px 0 0 -7px; border: 11px solid #0000; border-left: 15px solid; border-right: 0 }
.foeMark.off .foeSign s { display: block }
/* They expect the next technique: an eye, and the time it stays open. */
.foeWatch {
  position: absolute;
  display: none;
  left: 0;
  bottom: 8px;
  transform: translateX(-50%);
  grid-auto-flow: column;
  align-items: center;
  gap: 6px;
  padding: 3px 11px 3px 3px;
  color: #e6f1f4;
  background: #0b1219e6;
  border-radius: 20px;
  white-space: nowrap;
}
.foeWatch svg {
  width: 22px;
  height: 22px;
  padding: 4px;
  border-radius: 50%;
  background: radial-gradient(closest-side, #0b1219 calc(100% - 4px), #0000 calc(100% - 3px)), conic-gradient(#9fe3ea calc(var(--left, 1) * 1turn), #ffffff24 0);
}
/* The other lesson they learn: whoever follows them into the air is expected. */
.foeWatch > svg + svg { background: radial-gradient(closest-side, #0b1219 calc(100% - 4px), #0000 calc(100% - 3px)), #ffb3c7; color: #ffd9e3 }
.foeWatch:not([data-why~="wary"]) > svg:first-child, .foeWatch:not([data-why~="air"]) > svg + svg, .foeWatch:not([data-why~="flaw"]) i { display: none }
/* The gesture of a school: gold, the colour of what the player can do. */
.foeWatch i { display: grid }
.foeWatch i svg { width: 30px; height: 30px; padding: 5px; color: #1b1405; background: #ffd76a }
.foeWatch[data-why~="flaw"] { color: #ffe9b0; box-shadow: 0 0 0 1px #ffd76a80 }
.foeWatch.mute { padding-right: 3px }
.foeWatch.mute b { display: none }
.foeWatch b { font: 700 13px/1 system-ui, sans-serif; letter-spacing: 0.01em }
.foeMark.wary .foeWatch { display: grid }
/* Beside the sign of an attack: above it, the plates would cover the eye. */
.foeMark.wary:not([data-sign=""]) .foeWatch { left: 34px; bottom: 19px; transform: none }
.foeMark.wary.flip:not([data-sign=""]) .foeWatch { left: auto; right: 34px }
.foeMark.others .foeWatch, .foeMark.aimed .foeWatch { bottom: 24px }
.foeMark.others .foeWatch { padding-right: 3px }
.foeMark.others .foeWatch b, .foeMark.off .foeWatch { display: none }
.foeWatch.firm { color: #0b1219; background: #dff6f8 }
.foeWatch.firm svg { color: #e6f1f4 }
.foeBars { position: absolute; display: none; left: -29px; top: -5px; width: 58px; padding: 2px; background: #0b1118d9; transform: skew(-15deg) }
.foeBars i { display: block; height: 4px; transform-origin: left; background: linear-gradient(#eccaff, #a65bf0) }
.foeBars .poise { height: 2px; margin-top: 2px; transform-origin: center; background: #ffb545 }
.foeAim { position: absolute; display: none; left: -13px; top: -22px; width: 26px; fill: #ffd98c; stroke: #1a1320; stroke-width: 1.4 }
.foeMark.others .foeBars { display: block }
.foeMark.aimed .foeAim { display: block }
.foeMark:not([data-sign=""]).aimed .foeAim { display: none }
.foeMark.off :is(.foeBars, .foeAim) { display: none }
.foeMark.off .foeSign { bottom: -27px; box-shadow: 0 0 0 2px currentColor }
#fightCall { position: absolute; left: 0; top: 0; width: 0; height: 0; color: #fff5dc; z-index: 2 }
#fightCall[hidden] { display: none }
#fightCall svg { position: absolute; left: -33px; top: -33px; width: 66px; height: 66px; transform: rotate(-90deg) }
#fightCall circle { fill: #170c0acc; stroke: #ffffff24; stroke-width: 5 }
#fightCall .left { fill: none; stroke: #ffc34d; stroke-dasharray: 1; filter: drop-shadow(0 0 4px #ff9d2e) }
#fightCall kbd { position: absolute; left: 0; top: 0; transform: translate(-50%, -50%); font-size: 18px; white-space: nowrap }
#fightCall b {
  position: absolute;
  top: 38px;
  transform: translateX(-50%);
  padding: 3px 10px;
  white-space: nowrap;
  font: italic 900 15px/1.2 system-ui, sans-serif;
  background: #170c0acc;
}

/* ---- the lessons of the first fights */
#fightLesson {
  position: absolute;
  left: 50%;
  bottom: 142px;
  display: grid;
  grid-template-columns: auto auto;
  align-items: center;
  gap: 2px 14px;
  width: max-content;
  max-width: min(560px, calc(100% - 32px));
  padding: 11px 22px 12px 16px;
  color: #fff4dc;
  background: linear-gradient(100deg, #0d1721f2, #172431ee);
  border-left: 4px solid var(--tint, #ffc34d);
  transform: translateX(-50%);
  pointer-events: none;
  z-index: 3;
}
#fightLesson[hidden] { display: none }
/* On a wide screen it sits on the floor of the picture, between the two groups of
   buttons: any higher and it hides the legs, which are half of what it talks about. */
@media (min-width: 961px) and (min-height: 581px) {
  body:not(.touch) #fightLesson {
    left: calc(var(--pad) + 2 * clamp(44px, 3.65vw, 61px) + 32px);
    right: calc(var(--pad) + 5 * clamp(52px, 4.65vw, 76px) + 4 * clamp(9px, 1.05vw, 18px) + 18px);
    bottom: 14px;
    width: fit-content;
    max-width: 560px;
    margin-inline: auto;
    transform: none;
  }
  body:not(.touch) #hud:has(#fightLesson:not([hidden])) #artStatus { visibility: hidden }
  body:not(.touch) #hud:has(#fightLesson:not([hidden])) #toast { bottom: 134px }
}
#fightLesson div { grid-row: 1 / 3; display: grid; place-items: center; min-width: 44px; color: var(--tint, #ffc34d); font-size: 22px }
#fightLesson div svg { width: 44px; height: 44px }
#fightLesson b { font: 800 17px/1.2 system-ui, sans-serif }
#fightLesson span { font: 500 14px/1.35 system-ui, sans-serif; color: #dbe5e6; text-wrap: balance }
#fightLesson.done { border-left-color: #7fe0a4 }
#fightLesson.done div { color: #7fe0a4 }
@media (prefers-reduced-motion: no-preference) {
  #fightLesson { animation: lessonIn 0.22s ease-out }
  @keyframes lessonIn { from { opacity: 0; translate: 0 10px } }
  .shaken.near i { animation: strain 0.42s ease-in-out infinite alternate }
  @keyframes strain { to { filter: brightness(1.55) } }
  #elan.full { animation: brim 0.7s ease-in-out infinite alternate }
  @keyframes brim { to { filter: brightness(1.22) drop-shadow(0 0 7px #ffb545) } }
  #fightCall svg { animation: call 0.5s ease-in-out infinite alternate }
  @keyframes call { to { scale: 1.09 } }
  #fightWorld.low::after { animation: low 0.95s ease-in-out infinite alternate }
  @keyframes low { from { opacity: 0.5 } }
}

/* ---- touch */
.touch :is(#fightMoves, #fightCall, #elan, #fightLesson, #duelCue) kbd { min-width: 0; height: auto; padding: 0.32em 0.6em; font-size: 12px }
.touch #hud #duelCue kbd, .touch #hud :is(#fightMoves, #fightCall, #elan, #fightLesson) kbd { display: inline-grid !important }
.touch #fightMoves { font-size: 12px }
.touch #fightMoves span { min-width: 0; padding: 5px 12px 6px 9px; gap: 6px }
.touch #fightLesson { bottom: auto; top: calc(var(--row, 90px) + 76px); padding: 8px 16px 9px 12px }
.touch #fightLesson b { font-size: 15px }
.touch #fightLesson span { font-size: 13px }
/* The counter and coaching card share the same space on small screens. */
.touch #hitCombo:not([hidden]) ~ #fightLesson { display: none }
.touch #fightTerms { font-size: 12px }
/* Lying down, a telephone has one free corner: under the seal, above the stick.
   The top middle belongs to the name of the coming attack. */
@media (orientation: landscape) {
  .touch #fightLesson {
    left: var(--safe-left, 10px);
    top: calc(var(--row, 62px) + 46px);
    transform: none;
    translate: none;
    grid-template-columns: 1fr;
    gap: 1px;
    max-width: clamp(140px, 25vw, 210px);
    padding: 5px 10px 6px 9px;
    border-left-width: 3px;
  }
  .touch #fightLesson div { grid-row: auto; display: flex; justify-content: start; gap: 5px; min-width: 0 }
  .touch #fightLesson div svg { width: 22px; height: 22px }
  .touch #fightLesson b { font-size: 13px; line-height: 1.15 }
  .touch #fightLesson span { font-size: 12px; line-height: 1.2 }
}
/* The name of each blow under the fighters' feet repeats what the buttons say. */
.touch #hud.fighting #artStatus { display: none }
.touch #hud:not(.fighting) :is(#guard, #aim) { display: none }
.touch #hud.knockout :is(#guard, #aim) { display: none }
.touch :is(#guard, #aim) {
  position: absolute;
  width: var(--button);
  height: var(--button);
  border-radius: 50%;
  background: #123b57e6;
  color: #eef8ff;
  border: 2px solid #bfe4ff;
  box-shadow: 0 2px 6px #0008, inset 0 0 0 3px #111f23af;
  font: bold clamp(11px, 3vmin, 15px) Georgia, serif;
  right: calc(var(--safe-right) + 2.36 * var(--button));
  bottom: calc(var(--safe-bottom) + 0.1 * var(--button));
}
.touch :is(#guard, #jump, #hit).hot { background: #a8450f; border-color: #ffd98c }
.touch #hud.fighting #hit.hot::before {
  content: '';
  position: absolute;
  inset: -5px;
  border-radius: 50%;
  background: conic-gradient(#ffe481 calc(var(--relay) * 1turn), transparent 0);
  -webkit-mask: radial-gradient(closest-side, transparent 87%, #000 89%);
  mask: radial-gradient(closest-side, transparent 87%, #000 89%);
}
.touch #hud.fighting #launch::before {
  content: '';
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  pointer-events: none;
  background: conic-gradient(#ffd269, #ff8a2b calc(var(--elan, 0) * 1turn), #0c141c99 0);
  mask: radial-gradient(closest-side, #0000 calc(100% - 5px), #000 calc(100% - 4px));
}
.touch #hud.fighting #launch.full { background: #b4520f; border-color: #ffe9a6; box-shadow: 0 0 14px 3px #ffb545 }
.touch #aim { width: calc(0.8 * var(--button)); height: calc(0.8 * var(--button)); font-size: 11px; right: calc(var(--safe-right) + 1.25 * var(--button)); bottom: calc(var(--safe-bottom) + 2.6 * var(--button)); background: var(--glass); border-color: #ffebbc }
.touch #aim[hidden] { display: none }
body:not(.touch) :is(#guard, #aim) { display: none }

@media (max-width: 960px), (max-height: 580px) {
  #fightLesson { bottom: 116px }
  #fightMoves { font-size: 12px }
  #fightMoves span { min-width: 0 }
  #elan { height: 21px; font-size: 12px }
}
@media (orientation: portrait) {
  .touch :is(#guard, #aim) { translate: 0 calc(-1 * var(--lift, 0px)) }
}
`
