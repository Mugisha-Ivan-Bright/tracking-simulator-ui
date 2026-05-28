import { apiRequest } from './client.ts'
import type { Listing, CreateListingPayload } from '../types/api.ts'

export async function getListings(): Promise<Listing[]> {
  return apiRequest<Listing[]>('/api/listings')
}

export async function getMyListings(): Promise<Listing[]> {
  return apiRequest<Listing[]>('/api/listings/mine')
}

export async function getListing(id: string): Promise<Listing> {
  return apiRequest<Listing>(`/api/listings/${id}`)
}

export async function createListing(payload: CreateListingPayload): Promise<Listing> {
  return apiRequest<Listing>('/api/listings', {
    method: 'POST',
    body: payload,
  })
}

export async function updateListing(id: string, payload: { description?: string }): Promise<Listing> {
  return apiRequest<Listing>(`/api/listings/${id}`, {
    method: 'PUT',
    body: payload,
  })
}

export async function deleteListing(id: string): Promise<void> {
  await apiRequest(`/api/listings/${id}`, { method: 'DELETE' })
}
