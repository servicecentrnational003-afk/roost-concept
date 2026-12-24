// The places. hor: horizon in the photo; band and cut: a strip of open water that may be squeezed in low windows; water: where the water ends;
// high: where the horizon should sit in the window, at least; home: where a drone stands when it is down.
export const ASPECT = 16 / 9;
export const scenes = {
  lake: {
    hor: .532, band: [.56, .715], cut: .115, water: .80, high: .47, mask: 'lake-mask',
    home(d, v, out) {
      const dist = 3.30 + (2.56 - 3.30) * d.row / 11;
      out[0] = (d.col - 24.5) * .0435 / dist * v.field; out[1] = .532 + 1 / dist; out[2] = .0195 / dist / .39 * v.field ** .5;
    },
  },
  river: { hor: .541, band: [.56, .69], cut: .10, water: .748, high: .45, lamp: .68, mask: 'river-mask' },
  farm: { hor: .53, band: [.7, .7], cut: 0, water: 0, high: .43 },
  snow: { hor: .60, band: [.7, .7], cut: 0, water: 0, high: .48, lamp: .46, snow: 1 },
  field: {
    hor: .535, band: [.7, .7], cut: 0, water: 0, high: .42, lamp: .5, more: ['field-day', 'field-dusk'],
    // ten abreast, sixty deep, one step apart: the same spacing as in the text
    home(d, v, out) {
      const n = d.row * 50 + d.col, deep = 59 - Math.floor(n / 10), D = 6.9 + deep;
      out[0] = (n % 10 - 4.5) / D * v.field + .02; out[1] = .535 + 1.75 / D; out[2] = .40 / D;
    },
  },
  boat: { hor: .503, band: [.515, .60], cut: .075, water: 1, high: .46, mask: 'boat-mask' },
};
