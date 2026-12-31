import { useDesignSystem } from '../../provider/DesignSystemProvider'

/** The current time from the provider's clock (the real clock by default). */
export const useNow = (): Date => useDesignSystem().now()
