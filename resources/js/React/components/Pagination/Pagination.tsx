import { PaginationProps } from './Pagination.types';

export default function Pagination({ 
    currentPage, 
    totalPages, 
    hasNext, 
    hasPrevious, 
    onPageChange, 
    loading = false 
}: PaginationProps) {
    
    // Se há apenas uma página ou menos, não mostra a paginação
    if (totalPages <= 1) {
        return null;
    }

    const handlePreviousClick = () => {
        if (hasPrevious && !loading) {
            onPageChange(currentPage - 1);
        }
    };

    const handleNextClick = () => {
        if (hasNext && !loading) {
            onPageChange(currentPage + 1);
        }
    };

    const handlePageClick = (page: number) => {
        if (page !== currentPage && !loading) {
            onPageChange(page);
        }
    };

    // Gera array de páginas para mostrar
    const getVisiblePages = () => {
        const pages = [];
        const maxVisiblePages = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        // Ajusta o início se não temos páginas suficientes no final
        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }

        return pages;
    };

    const visiblePages = getVisiblePages();

    return (
        <nav aria-label="Navegação de páginas">
            <ul className="pagination justify-content-center">
                {/* Botão Anterior */}
                <li className={`page-item ${!hasPrevious || loading ? 'disabled' : ''}`}>
                    <button 
                        className="page-link" 
                        onClick={handlePreviousClick}
                        disabled={!hasPrevious || loading}
                        aria-label="Página anterior"
                    >
                        {loading ? (
                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                        ) : (
                            '‹'
                        )}
                    </button>
                </li>

                {/* Primeira página (se não estiver visível) */}
                {visiblePages[0] > 1 && (
                    <>
                        <li className="page-item">
                            <button 
                                className="page-link" 
                                onClick={() => handlePageClick(1)}
                                disabled={loading}
                            >
                                1
                            </button>
                        </li>
                        {visiblePages[0] > 2 && (
                            <li className="page-item disabled">
                                <span className="page-link">...</span>
                            </li>
                        )}
                    </>
                )}

                {/* Páginas visíveis */}
                {visiblePages.map(page => (
                    <li 
                        key={page} 
                        className={`page-item ${page === currentPage ? 'active' : ''}`}
                    >
                        <button 
                            className="page-link" 
                            onClick={() => handlePageClick(page)}
                            disabled={loading}
                            aria-label={page === currentPage ? `Página atual: ${page}` : `Ir para página ${page}`}
                        >
                            {page}
                        </button>
                    </li>
                ))}

                {/* Última página (se não estiver visível) */}
                {visiblePages[visiblePages.length - 1] < totalPages && (
                    <>
                        {visiblePages[visiblePages.length - 1] < totalPages - 1 && (
                            <li className="page-item disabled">
                                <span className="page-link">...</span>
                            </li>
                        )}
                        <li className="page-item">
                            <button 
                                className="page-link" 
                                onClick={() => handlePageClick(totalPages)}
                                disabled={loading}
                            >
                                {totalPages}
                            </button>
                        </li>
                    </>
                )}

                {/* Botão Próximo */}
                <li className={`page-item ${!hasNext || loading ? 'disabled' : ''}`}>
                    <button 
                        className="page-link" 
                        onClick={handleNextClick}
                        disabled={!hasNext || loading}
                        aria-label="Próxima página"
                    >
                        {loading ? (
                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                        ) : (
                            '›'
                        )}
                    </button>
                </li>
            </ul>
        </nav>
    );
}