import apiClient from "../../../services/apiClient";
import { departmentPayload } from "../departmentModel";

function unwrap(response) {
  if (response.data?.error) throw new Error(response.data.message || "Department request failed.");
  return response.data;
}
const path = id => "/admin/departments/" + encodeURIComponent(id);
const getAll = async (params, signal) => unwrap(await apiClient.get("/admin/departments", { params, signal, skipGlobalLoading: true }));
const getById = async (id, signal) => unwrap(await apiClient.get(path(id), { signal, skipGlobalLoading: true }));
const create = async values => unwrap(await apiClient.post("/admin/departments", departmentPayload(values), { skipGlobalLoading: true }));
const update = async ({ id, values }) => unwrap(await apiClient.put(path(id), departmentPayload(values), { skipGlobalLoading: true }));
const remove = async id => unwrap(await apiClient.delete(path(id), { skipGlobalLoading: true }));
export default { getAll, getById, create, update, remove };
