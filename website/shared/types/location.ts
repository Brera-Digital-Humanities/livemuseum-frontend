export type LocationQueryName = 'region' | 'province' | 'city'
export type LocationName = 'regione' | 'provincia' | 'comune'
export type Location<T extends LocationName> = {
  [K in T]: string
} & (T extends 'comune' ? { lng: any, lat: any } : T extends 'provincia' ? { sigla: string } : object)
