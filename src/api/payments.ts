import { apiRequest } from './client.ts'
import type { PaymentSession } from '../types/api.ts'

export async function createPaymentSession(listingId: string): Promise<PaymentSession> {
  return apiRequest<PaymentSession>('/api/payments/create-session', {
    method: 'POST',
    body: { listingId },
  })
}
