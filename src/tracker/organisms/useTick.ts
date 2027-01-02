import { useEffect, useState } from 'react'

import { useDesignSystem } from '../../provider/DesignSystemProvider'

/**
 * The time in ms: the `override` when given, else the provider's clock, read
 * again every second while `active` (the expiry count-down).
 */
export function useTick(active: boolean, override?: number): number {
  const { now } = useDesignSystem()
  const [tick, setTick] = useState(() => now().getTime())
  useEffect(() => {
    if (!active || override !== undefined) return
    const id = setInterval(() => setTick(now().getTime()), 1000)
    return () => clearInterval(id)
  }, [active, override, now])
  return override ?? tick
}
