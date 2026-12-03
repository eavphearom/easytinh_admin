// Only show facts available in the list response; item details need another endpoint.
export default function OrderSummary({ order }) {
  if (!order) return null;
  const fields = [
    ["Order Code", order.orderNo], ["Customer", order.customer],
    ["Order Status", order.status], ["Payment Status", order.paymentStatus],
    ["Payment Method", order.paymentMethod], ["Created At", order.date],
    ["Recipient", order.recipient_name], ["Phone", order.recipient_phone],
    ["Delivery Address", order.delivery_address], ["Items", order.items],
    ["Total", `${order.currency} ${Number(order.total).toFixed(2)}`], ["Note", order.note],
  ];
  return <dl className="grid gap-5 sm:grid-cols-2">
    {fields.map(([label, value]) => <div key={label} className="min-w-0">
      <dt className="text-xs text-[#647067]">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-[#202923]">{value === "" || value == null ? "-" : value}</dd>
    </div>)}
  </dl>;
}
