import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import Button from "../components/ui/Button";
import ConfirmModal from "../components/ui/ConfirmModal";
import Modal from "../components/ui/Modal";
import DepartmentForm from "../features/departments/components/DepartmentForm";
import DepartmentList from "../features/departments/components/DepartmentList";
import useDepartments from "../features/departments/hooks/useDepartments";
import useDepartment from "../features/departments/hooks/useDepartment";

export default function DepartmentPage() {
  const {
    departments,
    search,
    handleSearch,
    page,
    setPage,
    totalPages,
    totalItems,
    startIndex,
    perPage,
    handlePerPageChange,
    addDepartment,
    updateDepartment,
    deleteDepartment,
    creating,
    updating,
    deleting,
    loading,
    error,
    retry,
  } = useDepartments();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const actionPending = useRef(false);
  const departmentDetails = useDepartment(selectedDepartment?.id, isEditOpen);

  const handleEdit = (department) => {
    setSelectedDepartment(department);
    setIsEditOpen(true);
  };

  const handleDelete = (department) => {
    setSelectedDepartment(department);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedDepartment || actionPending.current) return;
    actionPending.current = true;
    try {
      const response = await deleteDepartment(selectedDepartment.id);
      setIsDeleteOpen(false);
      setSelectedDepartment(null);
      toast.success(response?.message || "Department deleted successfully.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete department.");
    } finally {
      actionPending.current = false;
    }
  };

  const handleCreate = async (data) => {
    if (actionPending.current) return;
    actionPending.current = true;
    try {
      const response = await addDepartment(data);
      setIsCreateOpen(false);
      toast.success(response?.message || "Department created successfully.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create department.");
    } finally {
      actionPending.current = false;
    }
  };

  const handleUpdate = async (data) => {
    if (!selectedDepartment || actionPending.current) return;
    actionPending.current = true;
    try {
      const response = await updateDepartment(selectedDepartment.id, data);
      setIsEditOpen(false);
      setSelectedDepartment(null);
      toast.success(response?.message || "Department updated successfully.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update department.");
    } finally {
      actionPending.current = false;
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-[#202923]">
            Departments
          </h1>
          <p className="mt-1 text-sm text-[#647067]">
            Manage clothing departments and availability
          </p>
        </div>

        <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
          <Plus size={16} />
          Add Department
        </Button>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-3 text-sm text-red-600">
          <p>{error}</p>
          <button type="button" onClick={() => retry()} className="cursor-pointer underline">Retry</button>
        </div>
      )}
      <DepartmentList
        loading={loading}
        departments={departments}
        search={search}
        onSearch={handleSearch}
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        perPage={perPage}
        handlePerPageChange={handlePerPageChange}
        onPageChange={setPage}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <Modal
        isOpen={isCreateOpen}
        onClose={() => { if (!actionPending.current) setIsCreateOpen(false); }}
        title="Create Department"
      >
        <DepartmentForm onSubmit={handleCreate} pending={creating} />
      </Modal>

      <Modal
        isOpen={isEditOpen}
        onClose={() => { if (!actionPending.current) setIsEditOpen(false); }}
        title="Edit Department"
      >
        {isEditOpen && (
          <DepartmentForm
            key={selectedDepartment.id}
            department={departmentDetails.data}
            onSubmit={handleUpdate}
            pending={updating}
            loading={departmentDetails.isPending || (departmentDetails.isFetching && !updating)}
            error={departmentDetails.isError ? departmentDetails.error : null}
            onRetry={departmentDetails.refetch}
          />
        )}
      </Modal>

      <ConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => { if (!actionPending.current) setIsDeleteOpen(false); }}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Department"
        message={`Are you sure you want to delete "${selectedDepartment?.name}"?`}
      />
    </div>
  );
}
