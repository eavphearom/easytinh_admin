import apiClient from "../../../services/apiClient";
export default { get: async signal => {
  const { data } = await apiClient.get("/admin/dashboard", { signal });
  if (data.error) throw new Error(data.message);
  return data.data;
} };
