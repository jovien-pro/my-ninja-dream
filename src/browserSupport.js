// Some Android WebViews have WebGL 2 and native dialogs but lack the
// collection methods used to build the world. Leave native methods alone.
function install(target, name, value) {
  if (!target[name]) Object.defineProperty(target, name, { value, writable: true, configurable: true })
}
function at(index) {
  let i = Math.trunc(index) || 0
  if (i < 0) i += this.length
  if (i >= 0 && i < this.length) return this[i]
}
for (const prototype of [Array.prototype, String.prototype, Object.getPrototypeOf(Int8Array.prototype)]) {
  install(prototype, 'at', at)
}
install(Object, 'hasOwn', (object, key) => Object.prototype.hasOwnProperty.call(object, key))
install(Array.prototype, 'findLast', function (test, receiver) {
  if (typeof test !== 'function') throw new TypeError('Expected a function')
  for (let i = this.length - 1; i >= 0; i--) {
    const item = this[i]
    if (test.call(receiver, item, i, this)) return item
  }
})
