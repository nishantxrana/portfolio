// Panel colours for the workflow diagrams, used by the page and the share images. Dark enough for
// white text (≥ 7:1, checked by the tests) and muted enough to sit next to the photographs.
export const tones = {
  plum: '#57394f',
  blue: '#2c4a78',
  pine: '#1e3f38',
  brick: '#7b3a2d',
  ochre: '#6b4a14',
  slate: '#3a4650',
} as const

export type Tone = keyof typeof tones
export const toneNames = Object.keys(tones) as [Tone, ...Tone[]]
