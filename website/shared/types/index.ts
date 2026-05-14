export interface Record {
  id: string
  id_opendata: string
  type: string
  title: string
  fulladdress: string | null
  address: string | null
  region: string
  province: string
  city: string
  zipcode: string | null
  lat: string | null
  lng: string | null
  image_url: string | null
  services: string[] | null
}
