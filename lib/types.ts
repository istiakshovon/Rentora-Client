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

export type RoleKey = "customer" | "owner" | "admin"

export type EquipmentStatus = "Approved" | "Pending" | "Rejected"

export type RentalType = "Daily" | "Weekly" | "Monthly"

export type EquipmentCondition = "New" | "Like new" | "Good" | "Fair"

export type Equipment = {
  _id: string
  name: string
  image?: string | null
  category: string
  price: number
  quantity: number
  status: EquipmentStatus
  brand?: string
  model?: string
  location?: string
  rentalType?: RentalType
  condition?: EquipmentCondition
  description?: string
  rentalTerms?: string
  owner?: string
}
