import { API_BASE_URL } from "@/lib/api/config"

export const getProduct = async (query='') => {
    const res = await fetch(`${API_BASE_URL}/products?${query}`);
    return res.json();
}
