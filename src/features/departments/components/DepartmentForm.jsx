import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import { departmentSchema } from "../departmentModel";

export default function DepartmentForm({ department, onSubmit, pending = false, loading = false, error, onRetry }) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(departmentSchema),
    defaultValues: { code: "", name: "", is_active: true },
  });
  useEffect(() => {
    reset(department ? { code: department.code, name: department.name, is_active: department.is_active }
      : { code: "", name: "", is_active: true });
  }, [department, reset]);
  if (loading) return <p role="status" className="py-6 text-sm">Loading department details...</p>;
  if (error) return <div role="alert" className="space-y-3 text-sm text-red-600">
    <p>{error.response?.data?.message || error.message || "Unable to load department."}</p>
    <Button type="button" onClick={() => onRetry?.()}>Retry</Button>
  </div>;
  return <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
    <fieldset disabled={pending || isSubmitting} className="space-y-4">
      <Input label="Code *" placeholder="MEN" {...register("code")} error={errors.code?.message} />
      <Input label="Name *" placeholder="Men" {...register("name")} error={errors.name?.message} />
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" {...register("is_active")} /> Active
      </label>
      <p className="text-xs text-[#647067]">Inactive departments hide their products from the shop and prevent new purchases.</p>
      <Button type="submit" disabled={pending || isSubmitting}>{pending || isSubmitting ? "Saving..." : "Save Department"}</Button>
    </fieldset>
  </form>;
}
