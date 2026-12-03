import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import { createUserRoleSchema } from "../schemas/userRoleSchema";
export default function UserRoleForm({ user, onSubmit, roleOptions = [], pending }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(createUserRoleSchema(Boolean(user))),
    defaultValues: { name: user?.name || "", email: user?.email || "", phone: user?.phone || "", role: user?.role || "", password: "" },
  });
  return <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
    <fieldset disabled={pending || isSubmitting} className="space-y-4">
      <Input label="Name" error={errors.name?.message} {...register("name")} />
      <Input label="Email" type="email" error={errors.email?.message} {...register("email")} />
      <Input label="Phone" type="tel" error={errors.phone?.message} {...register("phone")} />
      <label className="block">Role<select className="block w-full rounded border p-2" {...register("role")}>
        <option value="">Select role</option>{roleOptions.map(role => <option key={role.value} value={role.value}>{role.label}</option>)}
      </select></label>{errors.role && <p className="text-sm text-red-600">{errors.role.message}</p>}
      <Input label={user ? "New password (leave blank to keep current)" : "Password"} type="password" autoComplete="new-password" error={errors.password?.message} {...register("password")} />
      <Button type="submit" loading={pending || isSubmitting}>Save User</Button>
    </fieldset>
  </form>;
}
