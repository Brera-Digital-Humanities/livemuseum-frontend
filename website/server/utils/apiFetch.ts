import { $fetch } from 'ofetch'

export const api = $fetch.create({
  baseURL: 'https://platform.lovemuseum.quivi.it/api/v1',
  // headers: {
  //   Authorization: `Bearer ${process.env.ACCESS_TOKEN}`,
  // }
})

// TODO
export interface PaginationResult<T> {
  data: T[]
}
