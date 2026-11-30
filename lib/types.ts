export type Role = "Customer" | "Owner" | "Admin"

export type Category = {
  id: string
  name: string
  short?: string
  count: string
}

export type Product = {
  id: string
  name: string
  category: string
  price: number
  rating: number
  reviews: number
  location: string
  tag?: string
  colors: [string, string]
  image: string
  fit: "contain" | "cover"
}

export type User = {
  name: string
  email: string
  role: Role
}

export type AuthResult = {
  ok: boolean
  message: string
  user?: User
}

export type CartItem = {
  id: string
  days: number
}

export type CartLine = {
  product: Product
  days: number
}
