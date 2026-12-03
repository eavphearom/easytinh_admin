import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useAuth } from "../../auth/hooks/useAuth";
import departmentService from "../services/departmentService";

export default function useDepartments() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const queryKey = ["departments", user?.id];

  const query = useQuery({
    queryKey: [...queryKey, { search: search.trim(), page, perPage }],
    queryFn: async ({ signal }) => {
      const response = await departmentService.getAll({
        pageNo: page,
        perPage,
        search: search.trim(),
      }, signal);
      if (!Array.isArray(response.data)) throw new Error("Unexpected department list response.");
      return {
        departments: response.data.map(department => ({
          ...department,
          status: department.is_active ? "Active" : "Inactive",
          createdAt: department.created_at || department.createdAt || "-",
        })),
        totalItems: response.pagination?.total ?? response.data.length,
        totalPages: response.pagination?.total_page ?? 1,
        page,
        perPage,
      };
    },
    placeholderData: keepPreviousData,
    // Reuse fresh results for 30 seconds when returning to this page.
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    retry: (count, error) => count < 1 && (!error.response || error.response.status >= 500),
  });

  // Refresh cached lists and details after a successful change.
  const refresh = () => Promise.all([
    queryClient.invalidateQueries({ queryKey }),
    queryClient.invalidateQueries({ queryKey: ["product-create-options", user?.id] }),
    queryClient.invalidateQueries({ queryKey: ["product-filter-options", user?.id] }),
    queryClient.invalidateQueries({ queryKey: ["products", user?.id] }),
  ]);
  const createMutation = useMutation({ mutationFn: departmentService.create, onSuccess: refresh });
  const updateMutation = useMutation({ mutationFn: departmentService.update, onSuccess: refresh });
  const deleteMutation = useMutation({
    mutationFn: departmentService.remove,
    onSuccess: refresh,
  });
  const lastPage = Math.max(1, Number(query.data?.totalPages) || 1);
  if (query.isSuccess && !query.isPlaceholderData && page > lastPage) {
    setPage(lastPage);
  }

  return {
    departments: query.data?.departments ?? [],
    search,
    handleSearch: value => { setSearch(value); setPage(1); },
    page: query.data?.page ?? page,
    setPage: value => { if (!query.isPlaceholderData) setPage(value); },
    totalPages: query.data?.totalPages ?? 0,
    totalItems: query.data?.totalItems ?? 0,
    startIndex: ((query.data?.page ?? page) - 1) * (query.data?.perPage ?? perPage),
    perPage,
    handlePerPageChange: value => { setPerPage(Number(value)); setPage(1); },
    addDepartment: createMutation.mutateAsync,
    updateDepartment: (id, values) => updateMutation.mutateAsync({ id, values }),
    deleteDepartment: deleteMutation.mutateAsync,
    creating: createMutation.isPending,
    updating: updateMutation.isPending,
    deleting: deleteMutation.isPending,
    loading: query.isPending,
    fetching: query.isFetching,
    error: query.error?.response?.data?.message || query.error?.message || "",
    retry: query.refetch,
  };
}
