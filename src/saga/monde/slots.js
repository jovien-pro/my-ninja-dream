import { bellCount, restore, saveKey, slots } from '../state.js'
import { levelOf, ranks } from '../rules.js'

// Three save slots. A slot that cannot be read is set aside, never overwritten.
export function saveShelf(storage, clock = Date.now) {
  const key = (slot) => saveKey + '.' + slot
  function open(slot) {
    let raw = null
    try {
      raw = storage.getItem(key(slot))
      if (!raw) return { empty: true }
      const box = JSON.parse(raw), save = restore(box.save)
      return save ? { save, at: box.at || 0 } : { broken: true, raw }
    } catch {
      return raw ? { broken: true, raw } : { empty: true }
    }
  }
  function write(slot, save) {
    try {
      const old = open(slot)
      if (old.broken) storage.setItem(key(slot) + '.abime', old.raw)
      storage.setItem(key(slot), JSON.stringify({ at: clock(), save }))
      return true
    } catch {
      return false
    }
  }
  return {
    // Nothing can even be read: not a lack of space, the browser refuses.
    get barred() { try { storage.getItem(saveKey); return false } catch { return true } },
    load: (slot) => open(slot).save ?? null,
    write,
    // What the slot holds, to the letter: to know whether somebody else wrote there.
    text(slot) { try { return storage.getItem(key(slot)) } catch { return null } },
    erase(slot) {
      try { storage.removeItem(key(slot)) } catch {}
    },
    list: () => Array.from({ length: slots }, (_, slot) => {
      const { save, at, empty = false, broken = false } = open(slot)
      if (!save) return { slot, empty, broken }
      return {
        slot, empty, broken, at, name: save.name, rank: ranks[save.rank], level: levelOf(save.xp).level,
        bells: bellCount(save), seconds: save.seconds,
      }
    }),
    // The game most recently played, for the title screen.
    get latest() {
      return this.list().filter((s) => s.name).sort((a, b) => b.at - a.at)[0] ?? null
    },
  }
}

// Writes soon after something matters, and every half minute for the position.
// `current` gives the save to write. trouble('full' | 'moved'): 'moved' when the slot is
// no longer as this game left it, because another tab played on or because its page was
// struck out. This game then never writes there again.
export function autosave(shelf, slot, save, trouble = () => {}, current = () => save) {
  let wait = Infinity, routine = 30, failed = false, moved = false, mine = shelf.text(slot)
  const check = () => {
    if (!moved && shelf.text(slot) !== mine) {
      moved = true
      trouble('moved')
    }
    return !moved
  }
  function flush() {
    wait = Infinity
    routine = 30
    if (!check()) return false
    const ok = shelf.write(slot, current())
    mine = shelf.text(slot)
    if (!ok && !failed) trouble('full')
    failed = !ok
    return ok
  }
  return {
    flush,
    check,
    touch: () => (wait = Math.min(wait, 1.5)),
    tick(dt) {
      wait -= dt
      routine -= dt
      if (wait <= 0 || routine <= 0) flush()
    },
  }
}
