import { Clock3, Headphones, ShieldCheck, type LucideIcon } from "lucide-react"

import type { Category, Product, Role } from "@/lib/types"

export const CATEGORIES: Category[] = [
  {
    id: "construction",
    name: "Construction Equipment",
    short: "Construction",
    count: "Excavators, drills & more",
  },
  {
    id: "photography",
    name: "Photography Equipment",
    short: "Photography",
    count: "Cameras, lenses & lighting",
  },
  {
    id: "vehicles",
    name: "Vehicles & Transportation",
    short: "Vehicles",
    count: "Cars, bikes & transport",
  },
  {
    id: "agriculture",
    name: "Agriculture Equipment",
    short: "Agriculture",
    count: "Tractors, pumps & tools",
  },
  {
    id: "electronics",
    name: "Electronics",
    short: "Electronics",
    count: "Laptops, audio & gadgets",
  },
  {
    id: "event",
    name: "Event Equipment",
    short: "Event Gear",
    count: "Sound, stage & party gear",
  },
]

export const PRODUCTS: Product[] = [
  {
    id: "camera",
    name: "Canon EOS R50",
    category: "cameras",
    price: 800,
    rating: 4.8,
    reviews: 124,
    location: "Dhaka",
    tag: "Popular",
    colors: ["#cfe3bd", "#9cc07f"],
    image: "/images/camera.jpg",
    fit: "contain",
  },
  {
    id: "laptop",
    name: "MacBook Air M2",
    category: "electronics",
    price: 1500,
    rating: 4.9,
    reviews: 98,
    location: "Rajshahi",
    tag: "Best deal",
    colors: ["#dfe8d3", "#a9c493"],
    image: "/images/laptop.jpg",
    fit: "cover",
  },
  {
    id: "drill",
    name: "Cordless Drill Machine",
    category: "tools",
    price: 300,
    rating: 4.7,
    reviews: 76,
    location: "Dhaka",
    colors: ["#e8e6c9", "#bdbd84"],
    image: "/images/drill.jpg",
    fit: "contain",
  },
  {
    id: "tent",
    name: "Adventure Camping Tent",
    category: "camping",
    price: 250,
    rating: 4.8,
    reviews: 65,
    location: "Sylhet",
    colors: ["#cde5cf", "#86b48d"],
    image: "/images/tent.jpg",
    fit: "contain",
  },
  {
    id: "speaker",
    name: "Portable Bluetooth Speaker",
    category: "electronics",
    price: 700,
    rating: 4.9,
    reviews: 112,
    location: "Chattogram",
    colors: ["#d9e6e0", "#9bbfb0"],
    image: "/images/speaker.jpg",
    fit: "contain",
  },
  {
    id: "bike",
    name: "Mountain Bike",
    category: "sports",
    price: 450,
    rating: 4.6,
    reviews: 53,
    location: "Dhaka",
    colors: ["#e5ebc9", "#b4c77c"],
    image: "/images/bike.jpg",
    fit: "cover",
  },
]

export const HERO_IMAGES = {
  drill: "/images/hero-drill.jpg",
  tent: "/images/hero-tent.jpg",
}

export const CATEGORY_BY_ID: Record<string, Category> = Object.fromEntries(
  CATEGORIES.map((category) => [category.id, category]),
)

export const PRODUCT_BY_ID: Record<string, Product> = Object.fromEntries(
  PRODUCTS.map((product) => [product.id, product]),
)

export const FILTER_CATEGORIES = CATEGORIES.filter((category) => category.short)

export const NAV_LINKS = [
  { label: "Home", id: "/" },
  { label: "All Equipment", id: "browse-products" },
  { label: "Categories", id: "categories" },
  { label: "About", id: "why-us" },
  { label: "Contact", id: "footer" },
]

export const FEATURES: {
  icon: LucideIcon
  title: string
  text: string
}[] = [
  {
    icon: ShieldCheck,
    title: "Safe & Trusted",
    text: "Browse quality-checked listings and rent with confidence.",
  },
  {
    icon: Clock3,
    title: "Quick & Easy Booking",
    text: "Find what you need and arrange your rental without the hassle.",
  },
  {
    icon: Headphones,
    title: "Here When You Need Us",
    text: "Get help from our support team throughout your rental journey.",
  },
]

export const FOOTER_COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "Categories", id: "categories" },
      { label: "Browse rentals", id: "browse" },
      { label: "How it works", id: "why-us" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", id: "why-us" },
      { label: "Contact", id: "footer" },
      { label: "Help & support", id: "footer" },
    ],
  },
]

export const ROLES: { role: Role; description: string }[] = [
  { role: "Customer", description: "Rent items" },
  { role: "Owner", description: "List items" },
  { role: "Admin", description: "Manage site" },
]
