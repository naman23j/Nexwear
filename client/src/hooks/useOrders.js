import { useState, useEffect, useCallback } from 'react';
import orderService from '../services/orderService';

/**
 * Custom hook for order list management
 */
const useOrders = (initialParams = {}) => {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [params, setParams] = useState({ page: 1, limit: 20, ...initialParams });

  const fetchOrders = useCallback(async (queryParams = params) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await orderService.getAll(queryParams);
      setOrders(data.data);
      setPagination(data.pagination || {});
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch orders.');
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchOrders(params);
  }, [params]);

  const filterByStatus = (status) => setParams((p) => ({ ...p, status, page: 1 }));
  const search = (searchTerm) => setParams((p) => ({ ...p, search: searchTerm, page: 1 }));
  const changePage = (page) => setParams((p) => ({ ...p, page }));
  const refetch = () => fetchOrders(params);

  return {
    orders,
    pagination,
    loading,
    error,
    filterByStatus,
    search,
    changePage,
    refetch,
    setParams,
  };
};

export default useOrders;
