import React from 'react'

import type { SVGProps } from 'react'

/** Props of the inline icons: the SVG props, with a `size` in px (each icon has its own default). */
export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'width' | 'height'> {
  size?: number
}

const base = (
  size: number,
  viewBox: string,
  strokeWidth: number,
  rest: Omit<IconProps, 'size'>,
) => ({
  width: size,
  height: size,
  viewBox,
  'aria-hidden': true as const,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth,
  strokeLinecap: 'round' as const,
  ...rest,
})

/** A cross, 18px by default (the Epic Tracker's drawer close). */
export const CloseIcon = ({ size = 18, ...rest }: IconProps) => (
  <svg {...base(size, '0 0 20 20', 1.8, rest)}>
    <path d="M5 5l10 10M15 5L5 15" />
  </svg>
)

/** Three bars, 20px by default (the Epic Tracker's menu button). */
export const MenuIcon = ({ size = 20, ...rest }: IconProps) => (
  <svg {...base(size, '0 0 20 20', 1.8, rest)}>
    <path d="M3 5h14M3 10h14M3 15h14" />
  </svg>
)

/** A magnifier, 16px by default (the Epic Tracker's filter field). */
export const SearchIcon = ({ size = 16, ...rest }: IconProps) => (
  <svg {...base(size, '0 0 16 16', 1.6, rest)}>
    <circle cx="7" cy="7" r="4.5" />
    <path d="m10.5 10.5 3 3" />
  </svg>
)
