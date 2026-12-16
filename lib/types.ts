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
  image?: string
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
  ownerid?: string
  createdAt?: string
  updatedAt?: string
}

/**
 * The product API is built from a multipart form, so `price` and `quantity`
 * can arrive as strings even though the app treats them as numbers.
 */
export type EquipmentApiRecord = Omit<Equipment, "price" | "quantity"> & {
  price: number | string
  quantity: number | string
}

/** A user row shown in the admin user-management table. */
export type AdminUser = {
  _id: string
  name: string
  email: string
  role: Role
  createdAt?: string
}

export type RentalStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "rejected"

export type RentalPaymentStatus = "paid" | "unpaid" | "refunded"

/** A rental/booking returned by the rentals API. */
export type Rental = {
  _id: string
  userId: string
  userName: string
  userEmail: string
  productId: string
  productName: string
  owner?: string
  ownerid?: string | null
  rentalType: RentalType
  startDate: string
  endDate: string
  days: number
  units?: number
  quantity: number
  rate?: number
  subtotal?: number
  fee?: number
  total: number
  contactNumber: string
  deliveryAddress: string
  notes?: string
  status: RentalStatus
  paymentStatus: RentalPaymentStatus
  createdAt: string
  updatedAt?: string
}

/** A saved favorite returned by the favorites API. */
export type Favorite = {
  _id: string
  userId: string
  productId: string
  createdAt?: string
  product?: Equipment | null
}

/** Monthly booking point used by the admin analytics chart. */
export type MonthlyBookingPoint = {
  month: string
  label: string
  bookings: number
  revenue: number
}

/** Monthly earning point used by the owner analytics chart. */
export type MonthlyEarningPoint = {
  month: string
  label: string
  bookings: number
  earnings: number
}

export type AdminAnalytics = {
  totalUsers: number
  totalEquipment: number
  totalBookings: number
  pendingApprovals: number
  completedRentals: number
  totalRevenue: number
  totalPayments: number
  monthlyBookings: MonthlyBookingPoint[]
}

export type OwnerAnalytics = {
  totalEquipment: number
  pendingEquipment: number
  totalBookings: number
  completedRentals: number
  totalEarnings: number
  monthlyEarnings: MonthlyEarningPoint[]
}

/** The signed-in user passed from the server details page to the client UI. */
export type DetailsUser = {
  id: string
  name: string
  email: string
  role: Role
}

/** The draft saved in sessionStorage before the payment step. */
export type BookingDraft = {
  rentalId?: string
  equipmentId: string
  equipmentName: string
  rentalType: RentalType
  startDate: string
  endDate: string
  quantity: number
  contactNumber: string
  deliveryAddress: string
  notes: string
  days: number
  units: number
  rate: number
  subtotal: number
  fee: number
  total: number
}
