import { apiRequest } from './client.ts'
import type { Coin } from '../types/api.ts'

export async function getCoins(): Promise<Coin[]> {
  return apiRequest<Coin[]>('/api/coins')
}
