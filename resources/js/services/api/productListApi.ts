import { ListApi, ProductModel } from "@app/js/app.types";
import { baseAxios } from "../axiosApi";
import catchError from "../catchError";

interface ProductListParams {
    limit?: number;
    page?: number;
    orderBy?: string;
    search?: string;
}

export default async function productListApi(params: ProductListParams = {}) {
    const {
        limit = 10,
        page = 1,
        orderBy = "id,desc",
        search = ""
    } = params;

    const query = new URLSearchParams({
        "orderBy": orderBy,
        "limit": limit.toString(),
        "page": page.toString()
    });

    if (search.trim()) {
        query.append("search", search.trim());
    }

    try {
        const { data } = await baseAxios.get<ListApi<ProductModel>>(`api/products?${query}`);

        return data;
    } catch (error) {
        return catchError(error);
    }
}
