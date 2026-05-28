export type Coin = {
  symbol: string
  name: string
  logoUrl?: string
}

export type ListingStatus = 'PENDING_PAYMENT' | 'ACTIVE' | 'SUSPENDED'

export type Listing = {
  id: string
  ownerId: string
  coinSymbol: string
  coinName: string
  description?: string
  status: ListingStatus
  stripeSessionId?: string
  subscriberCount: number
  createdAt: string
  activatedAt?: string
}

export type Subscription = {
  id: string
  subscriberId: string
  listingId: string
  subscribedAt: string
  listing: Listing
}

export type PriceEvent = {
  listingId: string
  symbol: string
  coinName: string
  price: number
  change: number
  changePercent: number
  timestamp: string
}

export type AuthResponse = {
  accessToken: string
  refreshToken: string
  userId: string
  role: 'SUBSCRIBER' | 'LISTER'
}

export type ApiError = {
  status: number
  error: string
  message: string
  path: string
  timestamp: string
}

export type PaymentSession = {
  sessionId: string
  checkoutUrl: string
}

export type RegisterPayload = {
  email: string
  password: string
}

export type LoginPayload = {
  email: string
  password: string
}

export type CreateListingPayload = {
  coinSymbol: string
  description?: string
}
