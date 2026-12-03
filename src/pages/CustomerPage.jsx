import CustomerList from "../features/customers/components/CustomerList";
import useCustomers from "../features/customers/hooks/useCustomers";
export default function CustomerPage() {
  const data = useCustomers();
  return <div className="space-y-5"><h1 className="text-2xl font-bold">Customers</h1>
    <p className="text-sm text-slate-500">Users with at least one order.</p>
    {data.error ? <div role="alert">{data.error} <button onClick={() => data.retry()}>Retry</button></div> : <CustomerList {...data} />}
  </div>;
}
