import { Search } from "lucide-react";
import Table from "../../../components/ui/Table";
import Input from "../../../components/ui/Input";
import TablePagination from "../../../components/ui/TablePagination";

export default function CustomerList({
  customers,
  search,
  onSearch,
  page,
  totalPages,
  totalItems,
  startIndex,
  perPage,
  handlePerPageChange,
  onPageChange,
  loading,
}) {
  const firstItem = totalItems === 0 ? 0 : startIndex + 1;
  const lastItem = Math.min(startIndex + customers.length, totalItems);
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  // Cell renderers keep customer-specific UI outside the shared table.
  const columns = [
    {
      key: "name",
      label: "Customer",
      render: (name, customer) => (
        <>
          <p className="font-semibold text-[#202923]">{name}</p>
          <p className="text-xs text-[#647067]">{customer.email}</p>
        </>
      ),
    },
    { key: "phone", label: "Phone", cellClassName: "text-[#647067]" },
    { key: "order_count", label: "Orders" },
    {
      key: "status",
      label: "Status",
      render: (status) => <StatusBadge status={status} />,
    },
    { key: "created_at", label: "Joined", cellClassName: "text-[#647067]" },

  ];

  return (
    <div className="rounded-lg border border-[#DFE5DF] bg-white shadow-sm">
      <div className="border-b border-[#DFE5DF] p-4">
        <div className="relative w-full sm:w-72">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8A98AA]"
          />
          <Input
            placeholder="Search customer..."
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            className="h-9 pl-9"
          />
        </div>
      </div>
      <Table
        loading={loading}
        columns={columns}
        data={customers}
        label="Customers"
        minWidth={860}
        emptyMessage="No customers found."
        className="!rounded-none !border-0"
      />
      <TablePagination
        firstItem={firstItem}
        lastItem={lastItem}
        totalItems={totalItems}
        label="customers"
        page={page}
        pages={pages}
        totalPages={totalPages}
        perPage={perPage}
        onPageChange={onPageChange}
        handlePerPageChange={handlePerPageChange}
      />
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`rounded-md px-2 py-1 text-xs font-semibold ${status === "ACTIVE" ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#EDF2ED] text-[#647067]"}`}
    >
      {status}
    </span>
  );
}
