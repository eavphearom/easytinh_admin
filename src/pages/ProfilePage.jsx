import { useEffect, useRef, useState } from 'react';
import { Camera, Save } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Button from '../components/ui/Button';
import { useAuth } from '../features/auth/hooks/useAuth';
import profileService from '../services/profileService';

export default function ProfilePage() {
  const { updateProfile } = useAuth();
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const input = useRef(null);
  useEffect(() => {
    const controller = new AbortController();
    profileService.get(controller.signal).then(data => {
      if (controller.signal.aborted) return;
      setProfile(data); setName(data.name || ''); setPhone(data.phone || ''); setError('');
    }).catch(error => {
      if (!controller.signal.aborted) setError(error.response?.data?.message || error.message);
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [attempt]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const reset = () => {
    setName(profile.name || ''); setPhone(profile.phone || ''); setFile(null); setError('');
    if (input.current) input.current.value = '';
  };
  const save = async event => {
    event.preventDefault();
    if (saving) return;
    setSaving(true); setError('');
    try {
      const data = await profileService.update({ name, phone, file });
      setProfile(data); setName(data.name || ''); setPhone(data.phone || ''); setFile(null);
      if (input.current) input.current.value = '';
      updateProfile(data); toast.success('Profile updated successfully.');
    } catch (error) { setError(error.response?.data?.message || error.message || 'Unable to update profile.'); }
    finally { setSaving(false); }
  };
  const image = file ? preview : profile?.profile_url;
  const fieldClass = 'h-11 w-full rounded-lg border border-[#DFE5DF] px-3 text-sm outline-none focus:border-[#345C48] focus:ring-2 focus:ring-[#345C48]/10';
  return <div className="space-y-5">
    <header><h1 className="text-[28px] font-bold text-[#202923]">My Profile</h1><p className="mt-1 text-sm text-[#647067]">Manage your personal information and profile photo.</p></header>
    {loading && <p role="status">Loading profile...</p>}
    {error && <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}{!profile && <button className="ml-3 underline" onClick={() => { setLoading(true); setAttempt(value => value + 1); }}>Try again</button>}</div>}
    {profile && <form onSubmit={save} className="max-w-4xl rounded-xl border border-[#DFE5DF] bg-white p-5 shadow-sm sm:p-7">
      <fieldset disabled={saving} className="space-y-6">
        <div className="flex flex-wrap items-center gap-5 border-b border-[#EDF2ED] pb-6">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#EDF2ED] text-2xl font-semibold text-[#345C48]">
            {image ? <img src={image} alt="Your profile" className="h-full w-full object-cover" /> : profile.name?.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0"><h2 className="text-lg font-semibold">{profile.name}</h2><p className="break-all text-sm text-[#647067]">{profile.email}</p><span className="mt-2 inline-block rounded bg-[#EDF2ED] px-2 py-1 text-xs text-[#345C48]">{profile.role}</span></div>
        </div>
        <div><label htmlFor="profile-image" className="mb-2 flex items-center gap-2 text-sm font-medium"><Camera size={16}/>Profile photo</label>
          <input ref={input} id="profile-image" type="file" accept="image/png,image/jpeg" className="max-w-full text-sm" onChange={event => {
            const selected = event.target.files?.[0];
            if (selected && (!['image/png', 'image/jpeg'].includes(selected.type) || selected.size > 2 * 1024 * 1024)) {
              setError('Choose a PNG or JPG image up to 2 MB.'); event.target.value = ''; setFile(null); return;
            }
            setFile(selected || null); setPreview(selected ? URL.createObjectURL(selected) : ''); setError('');
          }}/><p className="mt-2 text-xs text-[#647067]">Optional PNG or JPG, up to 2 MB.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="space-y-2 text-sm font-medium"><span>Name</span><input className={fieldClass} value={name} onChange={event => setName(event.target.value)} required maxLength={100} autoComplete="name" /></label>
          <label className="space-y-2 text-sm font-medium"><span>Phone</span><input className={fieldClass} value={phone} onChange={event => setPhone(event.target.value)} type="tel" maxLength={30} autoComplete="tel" /></label>
          <label className="space-y-2 text-sm font-medium sm:col-span-2"><span>Email</span><input className={`${fieldClass} bg-[#F3F5F2]`} value={profile.email || ''} readOnly type="email" /></label>
        </div>
        <div className="flex justify-end gap-3 border-t border-[#EDF2ED] pt-5"><Button type="button" variant="secondary" onClick={reset}>Cancel</Button><Button type="submit" loading={saving} disabled={!name.trim()}><Save size={16}/>{saving ? 'Saving...' : 'Save Changes'}</Button></div>
      </fieldset>
    </form>}
  </div>;
}
