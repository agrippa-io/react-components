// Pure colour helpers for the colour field: parse hex and rgb() text, print it back.

export interface Rgb {
  r: number
  g: number
  b: number
  a: number
}

const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n))

const byte = (n: number) => Math.round(clamp(n, 255))

/** Parse `#rgb`, `#rrggbb`, `#rrggbbaa`, `rgb(r, g, b)` or `rgba(r, g, b, a)`. Null when it is neither. */
export const parseColour = (text: string): Rgb | null => {
  const s = text.trim().toLowerCase()
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(s)
  if (hex) {
    let h = hex[1]
    if (h.length === 3) h = [...h].map((c) => c + c).join('')
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16)
    return {
      r: n(0),
      g: n(2),
      b: n(4),
      a: h.length === 8 ? Math.round((n(6) / 255) * 100) / 100 : 1,
    }
  }
  const fn =
    /^rgba?\(\s*(\d+(?:\.\d+)?)\s*[, ]\s*(\d+(?:\.\d+)?)\s*[, ]\s*(\d+(?:\.\d+)?)\s*(?:[,/]\s*(\d*\.?\d+)\s*)?\)$/.exec(
      s,
    )
  if (!fn) return null
  const [r, g, b] = [fn[1], fn[2], fn[3]].map((v) => Number(v))
  if (r > 255 || g > 255 || b > 255) return null
  const a = fn[4] === undefined ? 1 : Number(fn[4])
  return a > 1 ? null : { r: byte(r), g: byte(g), b: byte(b), a }
}

const two = (n: number) => byte(n).toString(16).padStart(2, '0')

/** `#rrggbb`, or `#rrggbbaa` when not opaque. */
export const toHex = ({ r, g, b, a }: Rgb): string =>
  `#${two(r)}${two(g)}${two(b)}${a < 1 ? two(a * 255) : ''}`

/** `rgb(r, g, b)`, or `rgba(r, g, b, a)` when not opaque. */
export const toRgbString = ({ r, g, b, a }: Rgb): string =>
  a < 1
    ? `rgba(${byte(r)}, ${byte(g)}, ${byte(b)}, ${a})`
    : `rgb(${byte(r)}, ${byte(g)}, ${byte(b)})`

/** The `#rrggbb` an `<input type="color">` takes (no alpha); `#000000` when the text is no colour. */
export const toPickerValue = (text: string): string => {
  const c = parseColour(text)
  return c ? toHex({ ...c, a: 1 }) : '#000000'
}
