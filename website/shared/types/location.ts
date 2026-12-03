export interface City {
  comune: string
  lng: number
  lat: number
}

export interface Province {
  sigla: string
  provincia: string
}

export interface Region {
  regione: string
}

export type LocationQueryName = 'region' | 'province' | 'city'

export interface LocationSuggestion {
  type: LocationQueryName
  value: string
  location: string
}
