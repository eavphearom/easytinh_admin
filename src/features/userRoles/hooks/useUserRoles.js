import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../auth/hooks/useAuth";
import service from "../services/userRoleService";
export default function useUserRoles() {
  const { user } = useAuth();
  const client = useQueryClient();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const query = useQuery({ queryKey: ["users", user?.id], queryFn: ({ signal }) => service.getAll(signal) });
  const roles = useQuery({ queryKey: ["user-roles", user?.id], queryFn: ({ signal }) => service.getRoles(signal) });
  const refresh = () => Promise.all([client.invalidateQueries({ queryKey: ["users"] }), client.invalidateQueries({ queryKey: ["customers"] }), client.invalidateQueries({ queryKey: ["dashboard"] })]);
  const create = useMutation({ mutationFn: service.create, onSuccess: refresh });
  const update = useMutation({ mutationFn: service.update, onSuccess: refresh });
  const remove = useMutation({ mutationFn: service.remove, onSuccess: refresh });
  const filtered = (query.data?.data || []).filter(item => (!roleFilter || item.role === roleFilter) && `${item.name} ${item.email}`.toLowerCase().includes(search.toLowerCase()));
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * perPage;
  const roleOptions = (roles.data?.data || []).map(role => ({ value: role.code, label: role.name }));
  const error = query.error || roles.error;
  return { users: filtered.slice(startIndex, startIndex + perPage), search, roleFilter,
    onSearch: value => { setSearch(value); setPage(1); }, onRoleFilter: value => { setRoleFilter(value); setPage(1); },
    roleOptions: [{ value: "", label: "All Roles" }, ...roleOptions], formRoleOptions: roleOptions,
    page: currentPage, onPageChange: setPage, perPage, startIndex, totalPages, totalItems: filtered.length,
    handlePerPageChange: value => { setPerPage(Number(value)); setPage(1); },
    addUser: create.mutateAsync, updateUser: (id, values) => update.mutateAsync({ id, values }), deleteUser: remove.mutateAsync,
    pending: create.isPending || update.isPending || remove.isPending, loading: query.isPending || roles.isPending,
    error: error?.response?.data?.message || error?.message, retry: () => { query.refetch(); roles.refetch(); } };
}
