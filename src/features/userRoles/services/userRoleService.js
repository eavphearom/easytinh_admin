import apiClient from "../../../services/apiClient";
const unwrap = ({ data }) => { if (data.error) throw new Error(data.message); return data; };
const endpoint = "/admin/users";
export const userPayload = values => {
  const data = new FormData();
  for (const key of ["name", "email", "phone", "role"]) data.append(key, values[key] || "");
  if (values.password) data.append("password", values.password);
  return data;
};
const config = { headers: { "Content-Type": "multipart/form-data" } };
export default {
  getAll: async signal => unwrap(await apiClient.get(endpoint, { signal })),
  getRoles: async signal => unwrap(await apiClient.get(`${endpoint}/roles`, { signal })),
  create: async values => unwrap(await apiClient.post(endpoint, userPayload(values), config)),
  update: async ({ id, values }) => unwrap(await apiClient.put(`${endpoint}/${id}`, userPayload(values), config)),
  remove: async id => unwrap(await apiClient.delete(`${endpoint}/${id}`)),
};
