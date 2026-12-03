import Table from "../../../components/ui/Table";
import Button from "../../../components/ui/Button";
import { Edit2, Search, Trash2 } from "lucide-react";
import Input from "../../../components/ui/Input";
import TablePagination from "../../../components/ui/TablePagination";

export default function DepartmentList({
  departments,
  search,
  onSearch,
  page,
  totalPages,
  totalItems,
  startIndex,
  perPage,
  handlePerPageChange,
  onPageChange,
  onEdit,
  onDelete,
  loading = false,
}) {
  const firstItem = totalItems === 0 ? 0 : startIndex + 1;
  const lastItem = Math.min(startIndex + departments.length, totalItems);
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  // Custom cells preserve feature UI; Table owns rows, keys and empty states.
  const columns = [
    {
      key: "number", label: "#",
      width: 64,
      cellClassName: "text-[#647067]",
      render: (_, department, index) => (<>{startIndex + index + 1}</>),
    },
    { key: "code", label: "Code", render: (_, department) => department.code },
    {
      key: "department_name", label: "Department Name",
      cellClassName: "font-semibold text-[#202923]",
      render: (_, department) => (<>{department.name}</>),
    },
    {
      key: "status", label: "Status",
      render: (_, department) => (<><StatusBadge status={department.status} /></>),
    },
    {
      key: "created_date", label: "Created Date",
      cellClassName: "text-[#647067]",
      render: (_, department) => (<>{department.createdAt}</>),
    },
    {
      key: "actions", label: "Actions",
      align: "right",
      render: (_, department) => (<><Actions item={department} onEdit={onEdit} onDelete={onDelete} /></>),
    },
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
            placeholder="Search department..."
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            className="h-9 pl-9"
          />
        </div>
      </div>

      {/* Search and pagination stay in the feature; Table only renders the current page. */}
      <Table
        columns={columns}
        data={departments}
        rowKey="id"
        label="Departments"
        loading={loading}
        loadingMessage="Loading departments..."
        emptyMessage="No departments found."
        minWidth={600}
        className="!rounded-none !border-0"
      />

      <TablePagination
        firstItem={firstItem}
        lastItem={lastItem}
        totalItems={totalItems}
        label="departments"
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
      className={`inline-flex rounded-md px-2 py-1 text-xs font-semibold ${
        status === "Active"
          ? "bg-[#DCFCE7] text-[#15803D]"
          : "bg-[#EDF2ED] text-[#647067]"
      }`}
    >
      {status}
    </span>
  );
}

function Actions({ item, onEdit, onDelete }) {
  return (
    <div className="flex justify-end gap-1">
      <Button
        type="button"
        onClick={() => onEdit(item)}
        variant="ghostDepartment" size="iconSm"
        aria-label={`Edit ${item.name}`}
      >
        <Edit2 size={15} />
      </Button>
      <Button
        type="button"
        onClick={() => onDelete(item)}
        variant="ghostDanger" size="iconSm"
        aria-label={`Delete ${item.name}`}
      >
        <Trash2 size={15} />
      </Button>
    </div>
  );
}
