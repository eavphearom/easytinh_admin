import { useState } from "react";
import { ArrowRight } from "lucide-react";
import Button from "../../../components/ui/Button";
import { allowedStatuses, statusLabel } from "../orderStatusModel";
export default function OrderStatusForm({ order, onSubmit, onCancel, statusOptions = [], loading = false }) {
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const options = allowedStatuses(order, statusOptions);
  const submit = async event => {
    event.preventDefault();
    if (!loading && options.some(option => option.value === status)) await onSubmit({ status, note: note.trim() });
  };
  return <form onSubmit={submit} className="space-y-5"><fieldset disabled={loading} className="space-y-5">
    <div className="flex items-center gap-3 rounded-xl bg-[#F3F6F2] p-4"><div><p className="text-xs text-slate-500">Current status</p><p className="mt-1 text-sm font-semibold text-[#345C48]">{statusLabel(order.order_status)}</p></div><ArrowRight size={16} className="ml-auto text-slate-400"/><p className="text-sm text-slate-600">{status ? statusLabel(status) : "Choose next status"}</p></div>
    <div><p className="mb-3 text-sm font-semibold">Change status to</p><div className="grid grid-cols-2 gap-2">{options.map(option => <button type="button" key={option.value} aria-pressed={status === option.value} onClick={() => setStatus(option.value)} className={`rounded-lg border px-3 py-3 text-sm transition ${status === option.value ? "border-[#345C48] bg-[#EDF2ED] font-semibold text-[#345C48]" : "border-[#DFE5DF] hover:bg-slate-50"}`}>{option.label}</button>)}</div>{!options.length && <p className="text-sm text-slate-500">No status changes are available for this order's current fulfillment and payment state.</p>}</div>
    <label className="block text-sm font-medium">Note <span className="font-normal text-slate-400">(optional)</span><textarea value={note} onChange={event => setNote(event.target.value)} maxLength={255} rows={3} placeholder="Add a short update..." className="mt-2 w-full resize-none rounded-lg border border-[#DFE5DF] p-3 text-sm outline-none focus:border-[#345C48]"/></label>
    {status === "CANCELLED" && <p className="text-xs text-slate-500">Cancellation restores reserved stock and keeps the order history.</p>}
    <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button><Button type="submit" loading={loading} disabled={!status || !options.some(option => option.value === status)}>Save changes</Button></div>
  </fieldset></form>;
}
