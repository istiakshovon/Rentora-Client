import { API_BASE_URL } from "@/lib/api/config"

// Change the parameter type to accept the object instead of FormData
export const createproducts = async (data: Record<string, unknown>) => {
    const res = await fetch(`${API_BASE_URL}/products`, {
        method: "POST",
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data), // Stringify the object
    });
    
    if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    return res.json();
}


export const deleteProduct = async (productId: string)=> {
    const res = await fetch (`${API_BASE_URL}/products/${productId}`,{
        method: 'DELETE'
    });
    return res.json();
}