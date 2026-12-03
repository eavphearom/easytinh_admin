import apiClient from "../../../services/apiClient";
const getAll = async (params, signal) => {
  const { data } = await apiClient.get("/admin/customers", { params, signal });
  if (data.error) throw new Error(data.message);
  return data;
};
export default { getAll };
