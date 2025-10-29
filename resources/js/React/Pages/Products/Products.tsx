
import ProductList from "@app/js/React/components/ProductList/ProductList";
import ProductCreateForm from "@app/js/React/components/ProductCreateForm/ProductCreateForm";
import SearchInput from "@app/js/React/components/SearchInput/SearchInput";
import Pagination from "@app/js/React/components/Pagination/Pagination";
import { useEffect, useState } from "react";
import { ProductModel, ListApi } from "@app/js/app.types";
import productListApi from "@app/js/services/api/productListApi";
import { useDebounce } from "@app/js/React/hooks/useDebounce";

export default function Products() {

    const [productList, setProductList] = useState<ProductModel[] | "error">();
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [paginationData, setPaginationData] = useState<{
        totalPages: number;
        hasNext: boolean;
        hasPrevious: boolean;
        count: number;
    }>({
        totalPages: 1,
        hasNext: false,
        hasPrevious: false,
        count: 0
    });

    const listApi = async (page = currentPage, search = searchTerm) => {
        setLoading(true);
        try {
            const resp = await productListApi({
                limit: 10,
                page: page,
                orderBy: "id,desc",
                search: search
            });

            if ("error" in resp) {
                setProductList("error");
                return;
            }

            setProductList(resp.rows);
            setPaginationData({
                totalPages: resp.totalPages || 1,
                hasNext: resp.hasNext || false,
                hasPrevious: resp.hasPrevious || false,
                count: resp.count
            });
        } catch (error) {
            setProductList("error");
        } finally {
            setLoading(false);
        }
    };

    // Hook de debounce para busca
    useDebounce(() => {
        if (currentPage === 1) {
            listApi(1, searchTerm);
        } else {
            // Se mudou a busca e não estava na primeira página, volta para a primeira
            setCurrentPage(1);
            listApi(1, searchTerm);
        }
    }, 500, [searchTerm]);

    // Carrega dados iniciais
    useEffect(() => {
        listApi();
    }, []);

    // Atualiza quando a página muda (mas não na busca)
    useEffect(() => {
        if (currentPage !== 1) {
            listApi(currentPage, searchTerm);
        }
    }, [currentPage]);

    const createProductHandler = () => {
        // Após criar, recarrega a página atual
        listApi(currentPage, searchTerm);
    }

    const deleteProductHandler = () => {
        // Após deletar, recarrega a página atual
        listApi(currentPage, searchTerm);
    }

    const handleSearchChange = (value: string) => {
        setSearchTerm(value);
    };

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    return (
        <div className="row g-4">
            <ProductCreateForm onCreate={createProductHandler} />
            
            <div className="col-12">
                <div className="row g-3 align-items-center">
                    <div className="col-12 col-md-6">
                        <SearchInput
                            value={searchTerm}
                            onChange={handleSearchChange}
                            placeholder="Buscar produtos..."
                            loading={loading}
                        />
                    </div>
                    <div className="col-12 col-md-6 text-md-end">
                        <small className="text-muted">
                            {loading ? (
                                "Carregando..."
                            ) : (
                                paginationData.count > 0 ? 
                                    `${paginationData.count} produto${paginationData.count === 1 ? '' : 's'} encontrado${paginationData.count === 1 ? '' : 's'}` 
                                    : "Nenhum produto encontrado"
                            )}
                        </small>
                    </div>
                </div>
            </div>

            <ProductList 
                products={productList} 
                onDelete={deleteProductHandler} 
            />

            <div className="col-12">
                <Pagination
                    currentPage={currentPage}
                    totalPages={paginationData.totalPages}
                    hasNext={paginationData.hasNext}
                    hasPrevious={paginationData.hasPrevious}
                    onPageChange={handlePageChange}
                    loading={loading}
                />
            </div>
        </div>
    );
}
