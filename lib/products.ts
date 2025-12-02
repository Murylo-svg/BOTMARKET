// Bot plans are defined per bot in the database, but this file
// can be used for platform-wide product definitions if needed
export interface Plan {
  id: string
  name: string
  price_cents: number
  features: string[]
}
