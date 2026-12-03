import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/hooks/useAuth";
import customerService from "../services/customerService";
export default function useCustomers() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const query = useQuery({ queryKey: ["customers", user?.id, search, page, perPage],
    queryFn: ({ signal }) => customerService.getAll({ search, pageNo: page, perPage }, signal) });
  return { customers: query.data?.data || [], search, page, perPage,
    onSearch: value => { setSearch(value); setPage(1); }, onPageChange: setPage,
    handlePerPageChange: value => { setPerPage(Number(value)); setPage(1); },
    totalPages: query.data?.pagination?.total_page || 0, totalItems: query.data?.pagination?.total || 0,
    startIndex: (page - 1) * perPage, loading: query.isPending,
    error: query.error?.response?.data?.message || query.error?.message, retry: query.refetch };
}
