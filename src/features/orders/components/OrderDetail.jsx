import { Check, Package, MapPin, CreditCard, User, Clock3 } from "lucide-react";
import { statusKey, statusLabel, trackingSteps } from "../orderStatusModel";
const money = (value, currency) => `${currency || "USD"} ${Number(value || 0).toFixed(2)}`;
function Field({ label, children }) { return <div><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-1 break-words text-sm font-medium text-slate-800">{children || "?"}</dd></div>; }
function Card({ title, icon: Icon, children }) { return <section className="rounded-xl border border-[#DFE5DF] bg-white p-4"><h3 className="mb-4 flex items-center gap-2 text-sm font-semibold"><Icon size={16} className="text-[#345C48]"/>{title}</h3>{children}</section>; }
export default function OrderDetail({ order }) {
  if (!order) return null;
  const cancelled = statusKey(order.order_status) === "CANCELLED";
  return <div className="space-y-5 text-[#202923]">
    <section className="rounded-xl border border-[#DFE5DF] bg-[#F7F9F6] p-5">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs text-slate-500">Order tracking</p><h3 className="mt-1 text-lg font-semibold">{order.order_code}</h3></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${cancelled ? "bg-red-100 text-red-700" : "bg-[#E4EDE5] text-[#345C48]"}`}>{statusLabel(order.order_status)}</span></div>
      <ol className="grid grid-cols-2 gap-4 sm:grid-cols-4">{trackingSteps(order).map(step => <li key={step.key} aria-current={step.current ? "step" : undefined} className="min-w-0">
        <div className={`mb-3 h-1 rounded-full ${step.visited ? "bg-[#345C48]" : "bg-[#DFE5DF]"}`}/>
        <div className="flex items-center gap-2"><span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${step.visited ? "bg-[#345C48] text-white" : "border border-slate-300 text-slate-400"}`}>{step.visited ? <Check size={13}/> : <span className="h-1.5 w-1.5 rounded-full bg-current"/>}</span><p className="text-xs font-semibold">{step.label}</p></div>
        <p className="mt-2 text-[11px] leading-5 text-slate-500">{step.time || (step.skipped ? "Skipped" : cancelled ? "Not reached" : "Awaiting update")}</p>
      </li>)}</ol>
      {cancelled && <p className="mt-4 text-xs text-red-700">Cancelled{order.cancelled_at ? ` ? ${order.cancelled_at}` : ""}</p>}
    </section>
    <div className="grid gap-4 sm:grid-cols-2">
      <Card title="Customer" icon={User}><dl className="grid gap-3"><Field label="Name">{order.customer?.name}</Field><Field label="Email">{order.customer?.email}</Field><Field label="Phone">{order.customer?.phone}</Field></dl></Card>
      <Card title="Delivery" icon={MapPin}><dl className="grid gap-3"><Field label="Recipient">{order.recipient_name}</Field><Field label="Phone">{order.recipient_phone}</Field><Field label="Address">{order.delivery_address}</Field><Field label="Method">{order.delivery_method_name}</Field></dl></Card>
    </div>
    <Card title={`Items (${(order.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0)})`} icon={Package}>
      <div className="divide-y divide-slate-100">{(order.items || []).map(item => <div key={item.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
        {item.image ? <img src={item.image} alt={item.product_name} className="h-16 w-14 shrink-0 rounded-md bg-slate-50 object-cover"/> : <div className="flex h-16 w-14 shrink-0 items-center justify-center rounded-md bg-slate-50"><Package size={20} className="text-slate-300"/></div>}
        <div className="min-w-0 flex-1"><p className="break-words text-sm font-semibold">{item.product_name}</p><p className="mt-1 text-xs text-slate-500">{[item.color_name, item.size_name].filter(Boolean).join(" / ")}</p><p className="mt-1 break-all text-[11px] text-slate-400">SKU: {item.sku || "?"}</p><p className="mt-1 text-xs text-slate-500">{item.quantity} ? {money(item.unit_price, order.currency)}</p></div><p className="text-sm font-semibold">{money(item.subtotal, order.currency)}</p>
      </div>)}</div>
    </Card>
    <div className="grid gap-4 sm:grid-cols-2">
      <Card title="Payment" icon={CreditCard}><dl className="space-y-3"><Field label="Payment status">{statusLabel(order.payment_status)}</Field>{(order.payments || []).map(payment => <div key={payment.id} className="space-y-3 border-t border-slate-100 pt-3"><Field label="Method">{payment.payment_method}</Field>{payment.transaction_id && <Field label="Transaction">{payment.transaction_id}</Field>}{payment.paid_at && <Field label="Paid at">{payment.paid_at}</Field>}</div>)}{order.invoice?.invoice_no && <Field label="Invoice">{order.invoice.invoice_no}</Field>}</dl></Card>
      <Card title="Order total" icon={Package}><dl className="space-y-3 text-sm">{[["Subtotal",order.subtotal],["Delivery",order.shipping_fee],["Discount",-Number(order.discount_amount || 0)]].map(([label,value]) => <div key={label} className="flex justify-between gap-3"><dt className="text-slate-500">{label}</dt><dd>{money(value,order.currency)}</dd></div>)}<div className="flex justify-between gap-3 border-t border-[#DFE5DF] pt-4 font-semibold"><dt>Total</dt><dd className="text-lg text-[#345C48]">{money(order.total_amount,order.currency)}</dd></div></dl></Card>
    </div>
    {order.note && <div className="rounded-xl bg-slate-50 p-4"><h3 className="text-xs font-semibold">Order note</h3><p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{order.note}</p></div>}
    {!!order.status_history?.length && <Card title="Status history" icon={Clock3}><ol className="space-y-3">{order.status_history.map(event => <li key={event.id} className="flex flex-wrap justify-between gap-2 border-b border-slate-100 pb-3 text-xs last:border-0 last:pb-0"><div><p className="font-medium">{event.old_status ? `${statusLabel(event.old_status)} ? ` : ""}{statusLabel(event.new_status)}</p>{event.note && <p className="mt-1 text-slate-500">{event.note}</p>}</div><time className="text-slate-500">{event.changed_at}</time></li>)}</ol></Card>}
  </div>;
}
