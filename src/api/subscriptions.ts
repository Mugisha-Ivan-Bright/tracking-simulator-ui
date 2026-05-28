import { apiRequest } from './client.ts'
import type { Subscription } from '../types/api.ts'

export async function getMySubscriptions(): Promise<Subscription[]> {
  return apiRequest<Subscription[]>('/api/subscriptions/mine')
}

export async function subscribe(listingId: string): Promise<Subscription> {
  return apiRequest<Subscription>(`/api/subscriptions/${listingId}`, { method: 'POST' })
}

export async function unsubscribe(listingId: string): Promise<void> {
  await apiRequest(`/api/subscriptions/${listingId}`, { method: 'DELETE' })
}
