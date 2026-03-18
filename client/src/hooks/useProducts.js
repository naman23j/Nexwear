import { useState, useEffect, useCallback } from 'react';
import productService from '../services/productService';

/**
 * Custom hook for product list management
 * Handles fetching, searching, and pagination
 */
const useProducts = (initialParams = {}) => {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [params, setParams] = useState({ page: 1, limit: 20, ...initialParams });

  const fetchProducts = useCallback(async (queryParams = params) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await productService.getAll(queryParams);
      setProducts(data.data);
      setPagination(data.pagination || {});
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch products.');
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchProducts(params);
  }, [params]);

  const search = (searchTerm) => setParams((p) => ({ ...p, search: searchTerm, page: 1 }));
  const filterByCategory = (category) => setParams((p) => ({ ...p, category, page: 1 }));
  const changePage = (page) => setParams((p) => ({ ...p, page }));
  const refetch = () => fetchProducts(params);

  return {
    products,
    pagination,
    loading,
    error,
    search,
    filterByCategory,
    changePage,
    refetch,
    setParams,
  };
};

export default useProducts;
