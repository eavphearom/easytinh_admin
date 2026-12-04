import apiClient from './apiClient';
const unwrap = ({ data }) => {
  if (data.error || !data.data) throw new Error(data.message || 'Unable to load your profile.');
  return data.data;
};
export default {
  get: signal => apiClient.get('/admin/account/profile', { signal }).then(unwrap),
  update: values => {
    const body = new FormData();
    body.append('name', values.name.trim());
    body.append('phone', values.phone.trim());
    if (values.file) body.append('profile', values.file);
    return apiClient.put('/admin/account/profile', body, { headers: { 'Content-Type': undefined } }).then(unwrap);
  },
};
