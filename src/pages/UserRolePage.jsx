import toast from "react-hot-toast";
import { useState } from "react";
import { Plus } from "lucide-react";
import Button from "../components/ui/Button";
import ConfirmModal from "../components/ui/ConfirmModal";
import Modal from "../components/ui/Modal";
import UserRoleForm from "../features/userRoles/components/UserRoleForm";
import UserRoleList from "../features/userRoles/components/UserRoleList";
import useUserRoles from "../features/userRoles/hooks/useUserRoles";

export default function UserRolePage() {
  const data = useUserRoles();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const handleEdit = (user) => {
    setSelectedUser(user);
    setIsEditOpen(true);
  };

  const handleDelete = (user) => {
    setSelectedUser(user);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedUser) return;
    try { await data.deleteUser(selectedUser.id); } catch (error) { toast.error(error.response?.data?.message || error.message); return; }
    setIsDeleteOpen(false);
    setSelectedUser(null);
  };

  const handleCreate = async (formData) => {
    try { await data.addUser(formData); } catch (error) { toast.error(error.response?.data?.message || error.message); return; }
    setIsCreateOpen(false);
  };

  const handleUpdate = async (formData) => {
    if (!selectedUser) return;
    try { await data.updateUser(selectedUser.id, formData); } catch (error) { toast.error(error.response?.data?.message || error.message); return; }
    setIsEditOpen(false);
    setSelectedUser(null);
  };

  return (
    <div className="space-y-5">
      <Header title="Users & Roles" subtitle="Manage users and access roles">
        <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
          <Plus size={16} />
          Add User
        </Button>
      </Header>

      {data.error ? <div role="alert">{data.error} <button onClick={data.retry}>Retry</button></div> : <UserRoleList {...data} onEdit={handleEdit} onDelete={handleDelete} />}

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create User">
        <UserRoleForm roleOptions={data.formRoleOptions} pending={data.pending} onSubmit={handleCreate} />
      </Modal>
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit User">
        <UserRoleForm roleOptions={data.formRoleOptions} pending={data.pending} user={selectedUser} onSubmit={handleUpdate} />
      </Modal>
      <ConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        loading={data.pending}
        onConfirm={handleConfirmDelete}
        title="Delete User"
        message={`Are you sure you want to delete "${selectedUser?.name}"?`}
      />
    </div>
  );
}

function Header({ title, subtitle, children }) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <h1 className="text-[28px] font-bold tracking-tight text-[#202923]">
          {title}
        </h1>
        <p className="mt-1 text-sm text-[#647067]">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}
