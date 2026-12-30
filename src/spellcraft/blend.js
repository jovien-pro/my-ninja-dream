import * as T from 'three'

// Premultiplied "over". Alpha zero is pure light, alpha one hides the scene.
export const over = {
  transparent: true,
  depthTest: false,
  depthWrite: false,
  blending: T.CustomBlending,
  blendSrc: T.OneFactor,
  blendDst: T.OneMinusSrcAlphaFactor,
  blendSrcAlpha: T.OneFactor,
  blendDstAlpha: T.OneMinusSrcAlphaFactor,
}
// Overlapping segments of one stroke must not add up at every joint.
export const brightest = {
  transparent: true,
  depthTest: false,
  depthWrite: false,
  blending: T.CustomBlending,
  blendEquation: T.MaxEquation,
  blendSrc: T.OneFactor,
  blendDst: T.OneFactor,
  blendEquationAlpha: T.MaxEquation,
  blendSrcAlpha: T.OneFactor,
  blendDstAlpha: T.OneFactor,
}
