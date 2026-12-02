import { getProduct } from '@/lib/api/product';
import React from 'react';

const BrowseProductsPage =async ({searchParams}: {searchParams: Promise<{[key:string]:string| string[] | undefined}>}) => {

const search = await searchParams;
console.log('search params', search)
const urlSearch = new URLSearchParams(search as Record<string, string>);
const query = urlSearch.toString();

const products = await getProduct(query)

    return (
        <div>
            
        </div>
    );
};

export default BrowseProductsPage;