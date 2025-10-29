import { useRef, useEffect } from 'react';

/**
 * Hook personalizado para implementar debounce
 * @param callback - Função a ser executada após o delay
 * @param delay - Tempo de delay em milissegundos
 * @param dependencies - Array de dependências para o useEffect
 */
export function useDebounce(callback: () => void, delay: number, dependencies: any[]) {
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        // Limpa o timeout anterior se existir
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        // Cria um novo timeout
        timeoutRef.current = setTimeout(() => {
            callback();
        }, delay);

        // Cleanup function - limpa o timeout quando o componente for desmontado
        // ou quando as dependências mudarem
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, dependencies); // eslint-disable-line react-hooks/exhaustive-deps

    // Função para cancelar manualmente o debounce
    const cancel = () => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    };

    return { cancel };
}