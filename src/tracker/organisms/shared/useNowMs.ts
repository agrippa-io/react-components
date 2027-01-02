import { useDesignSystem } from '../../../provider/DesignSystemProvider'

/** "Now" in epoch ms: the ISO time a panel was given, else the provider's clock (fixed in stories and tests). */
export const useNowMs = (now?: string): number => {
  const { now: clock } = useDesignSystem()
  return now ? Date.parse(now) : clock().getTime()
}
