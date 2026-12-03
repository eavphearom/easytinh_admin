import Table from "../../../components/ui/Table";
import Button from "../../../components/ui/Button";
import { Edit2, Search, Trash2 } from "lucide-react";
import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";
import TablePagination from "../../../components/ui/TablePagination";

export default function UserRoleList({
  users,
  loading,
  search,
  onSearch,
  roleFilter,
  onRoleFilter,
  roleOptions,
  page,
  totalPages,
  totalItems,
  startIndex,
  perPage,
  handlePerPageChange,
  onPageChange,
  onEdit,
  onDelete,
}) {
  const firstItem = totalItems === 0 ? 0 : startIndex + 1;
  const lastItem = Math.min(startIndex + users.length, totalItems);
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  // Custom cells preserve feature UI; Table owns rows, keys and empty states.
  const columns = [
    {
      key: "user", label: "User",
      render: (_, user) => (<><div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3F5F2] text-xs font-bold text-[#345C48]">
                      {user.name
                        .split(" ")
                        .map((name) => name[0])
                        .join("")
                        .slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-semibold text-[#202923]">
                        {user.name}
                      </p>
                      <p className="text-xs text-[#647067]">{user.email}</p>
                    </div>
                  </div></>),
    },
    {
      key: "role", label: "Role",
      render: (_, user) => (<><span className="rounded-md bg-[#F3F5F2] px-2 py-1 text-xs font-semibold text-[#345C48]">
                    {user.role}
                  </span></>),
    },
    { key: "phone", label: "Phone" },
    {
      key: "actions", label: "Actions",
      align: "right",
      render: (_, user) => (<><Actions item={user} onEdit={onEdit} onDelete={onDelete} /></>),
    },
  ];

  return (
    <div className="rounded-lg border border-[#DFE5DF] bg-white shadow-sm">
      <div className="border-b border-[#DFE5DF] p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative w-full sm:w-72">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8A98AA]"
            />
            <Input
              placeholder="Search user..."
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              className="h-9 pl-9"
            />
          </div>
          <div className="w-full sm:w-44">
            <Select
              value={roleFilter}
              onChange={(e) => onRoleFilter(e.target.value)}
              options={roleOptions}
            />
          </div>
        </div>
      </div>

      {/* Search and pagination stay in the feature; Table only renders the current page. */}
      <Table
        loading={loading}
        columns={columns}
        data={users}
        rowKey="id"
        label="Users and Roles"
        loadingMessage="Loading users..."
        emptyMessage="No users found."
        minWidth={760}
        className="!rounded-none !border-0"
      />

      <TablePagination
        firstItem={firstItem}
        lastItem={lastItem}
        totalItems={totalItems}
        label="users"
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

function Actions({ item, onEdit, onDelete }) {
  return (
    <div className="flex justify-end gap-1">
      <Button
        type="button"
        onClick={() => onEdit(item)}
        variant="ghostBrand" size="iconSm"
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
