export const statusKey = value => String(value || "").toUpperCase().replaceAll(" ", "_");
export const statusLabel = value => statusKey(value) === "DELIVERED" ? "Completed" : String(value || "?").toLowerCase().replace(/^./, char => char.toUpperCase());
export const fulfillmentSteps = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED"];
export function allowedStatuses(order, options) {
  if (!order) return [];
  const current = statusKey(order.order_status);
  const index = fulfillmentSteps.indexOf(current);
  const paid = statusKey(order.payment_status) === "PAID";
  const online = (order.payments || []).some(row => row.payment_method === "ONLINE");
  return options.filter(option => {
    const target = statusKey(option.value);
    if (target === "CANCELLED") return ["PENDING", "PROCESSING"].includes(current) && statusKey(order.payment_status) === "PENDING" && (order.payments || []).every(row => statusKey(row.payment_status) === "PENDING");
    return index >= 0 && fulfillmentSteps.indexOf(target) > index && (!online || paid);
  }).map(option => ({ ...option, label: statusLabel(option.value) }));
}
export function trackingSteps(order) {
  const current = statusKey(order.order_status);
  const currentIndex = fulfillmentSteps.indexOf(current);
  return fulfillmentSteps.map((key, index) => {
    const events = (order.status_history || []).filter(event => statusKey(event.new_status) === key);
    const event = events.at(-1);
    const visited = Boolean(event) || key === current || key === "PENDING";
    return { key, label: statusLabel(key), current: key === current, visited,
      skipped: !visited && currentIndex > index,
      time: event?.changed_at || (key === "PENDING" ? order.created_at : null) };
  });
}
