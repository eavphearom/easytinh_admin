import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { CircleDollarSign, ShoppingCart, Users, PackageCheck } from "lucide-react";
import { useAuth } from "../features/auth/hooks/useAuth";
import dashboardService from "../features/dashboard/services/dashboardService";
import orderService from "../features/orders/services/orderService";
import Table from "../components/ui/Table";

const money = (amount, currency) => `${currency} ${Number(amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function QueryError({ query }) {
  return <div role="alert" className="rounded border border-red-200 p-4 text-red-600">{query.error?.response?.data?.message || query.error?.message || "Unable to load data."} <button className="underline" onClick={() => query.refetch()}>Retry</button></div>;
}
export default function DashboardPage() {
  const { user } = useAuth();
  const summary = useQuery({ queryKey: ["dashboard", user?.id], queryFn: ({ signal }) => dashboardService.get(signal) });
  const recent = useQuery({ queryKey: ["orders", user?.id, "recent"], queryFn: ({ signal }) => orderService.getAll({ paginate: false, perPage: 5, sortBy: "id", sortDirection: "desc" }, signal) });
  const data = summary.data;
  const stats = data ? [
    { label: "Paid revenue", value: data.revenue.length ? data.revenue.map(item => money(item.amount, item.currency)).join(" / ") : "No paid orders", icon: CircleDollarSign },
    { label: "Orders", value: data.orders, icon: ShoppingCart },
    { label: "Customers with orders", value: data.customers, icon: Users },
    { label: "Low stock variants / sizes", value: data.low_stock, icon: PackageCheck },
  ] : [];
  const currencies = [...new Set((data?.monthly_revenue || []).map(item => item.currency))];
  const columns = [
    { key: "order_code", label: "Order", render: value => <Link className="font-semibold underline" to="/orders">{value}</Link> },
    { key: "customer_name", label: "Customer", render: (value, row) => value || row.recipient_name },
    { key: "total_amount", label: "Amount", render: (value, row) => money(value, row.currency) },
    { key: "order_status", label: "Status" },
    { key: "payment_status", label: "Payment" },
    { key: "created_at", label: "Created" },
  ];
  return <div className="space-y-6">
    <div><h1 className="text-2xl font-bold">Dashboard</h1><p className="mt-1 text-sm text-slate-500">Your clothing store performance and recent orders.</p></div>
    {summary.isPending && <p role="status">Loading dashboard...</p>}
    {summary.isError && <QueryError query={summary} />}
    {data && <>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(({ label, value, icon: Icon }) => <div key={label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"><Icon size={22} className="mb-3 text-[#345C48]"/><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-xl font-bold">{value}</p></div>)}</section>
      <section className="rounded-lg border border-slate-200 bg-white p-5"><h2 className="text-lg font-semibold">Monthly paid revenue</h2><p className="text-sm text-slate-500">Current year, grouped by order date. Excludes unpaid, refunded, and cancelled orders.</p>
        {!currencies.length && <p className="py-6 text-slate-500">No paid orders this year.</p>}
        {currencies.map(currency => {
          const values = months.map((_, index) => Number(data.monthly_revenue.find(item => item.month === index + 1 && item.currency === currency)?.amount || 0));
          const max = Math.max(1, ...values);
          return <div key={currency} className="mt-5"><h3 className="font-medium">{currency}</h3><div className="mt-3 flex h-56 items-end gap-2">{values.map((value, index) => <div key={index} className="flex min-w-0 flex-1 flex-col items-center gap-2"><div className="flex h-40 w-full items-end bg-slate-50"><div title={`${months[index]}: ${money(value, currency)}`} aria-label={`${months[index]}: ${money(value, currency)}`} className="w-full rounded-t bg-[#345C48]" style={{ height: `${value / max * 100}%` }}/></div><span className="text-xs text-slate-500">{months[index]}</span></div>)}</div></div>;
        })}
      </section>
    </>}
    <section className="rounded-lg border border-slate-200 bg-white p-5"><div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold">Recent Orders</h2><Link className="text-sm underline" to="/orders">View all orders</Link></div>
      {recent.isError ? <QueryError query={recent}/> : <Table columns={columns} data={recent.data?.data || []} loading={recent.isPending} emptyMessage="No orders yet." label="Recent orders" />}
    </section>
  </div>;
}
