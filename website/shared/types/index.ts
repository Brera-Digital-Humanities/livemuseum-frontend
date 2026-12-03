import type { Footprint } from './footprint'

export type WithFootprint<T> = T & {
  footprint?: Footprint
}
