import { API_BASE_URL } from "@/lib/api/config"

export const getProduct = async () => {
    const res = await fetch(`${API_BASE_URL}/products`);
    return res.json();
}
