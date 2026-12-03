import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import { colorSchema } from "../schemas/colorSchema";

export default function ColorForm({
  color = null,
  onSubmit,
  pending = false,
  loading = false,
  error = null,
  onRetry,
}) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(colorSchema),
    defaultValues: {
      name: "",
      colorCode: "#345C48",
      description: "",
    },
  });

  const selectedColor = useWatch({
    control,
    name: "colorCode",
  });
  const pickerColor = /^#[0-9A-Fa-f]{6}$/.test(selectedColor)
    ? selectedColor
    : "#345C48";

  const handleColorCodeChange = (value) => {
    const nextValue = value.startsWith("#") ? value : `#${value}`;

    return nextValue;
  };

  useEffect(() => {
    if (color) {
      reset({
        name: color.name,
        colorCode: color.colorCode,
        description: color.description || "",
      });
    } else {
      reset({
        name: "",
        colorCode: "#345C48",
        description: "",
      });
    }
  }, [color, reset]);

  if (loading) {
    return <p role="status" className="py-6 text-center text-sm text-[#647067]">Loading color details...</p>;
  }

  if (error) {
    return (
      <div role="alert" className="space-y-3 py-4 text-sm text-red-600">
        <p>{error.response?.data?.message || error.message || "Failed to load color."}</p>
        {onRetry && (
          <button type="button" onClick={() => onRetry()} className="cursor-pointer underline">Retry</button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <fieldset disabled={isSubmitting || pending} className="min-w-0 space-y-4">
      <Input
        label="Color Name"
        placeholder="Enter color name"
        error={errors.name?.message}
        {...register("name")}
      />

      <div>
        <label className="mb-1 block text-sm font-semibold text-[#202923]">
          Color Code
        </label>
        <Controller
          name="colorCode"
          control={control}
          render={({ field }) => (
            <div className="flex gap-3">
              <input
                type="color"
                value={pickerColor}
                onBlur={field.onBlur}
                onChange={(e) => field.onChange(e.target.value)}
                className="h-10 w-12 cursor-pointer rounded-lg border border-[#DFE5DF] bg-white p-1"
              />
              <div className="flex-1">
                <Input
                  name={field.name}
                  placeholder="#345C48"
                  value={field.value || ""}
                  onBlur={field.onBlur}
                  onChange={(e) =>
                    field.onChange(handleColorCodeChange(e.target.value))
                  }
                />
              </div>
            </div>
          )}
        />
        {errors.colorCode && (
          <p className="mt-1 text-sm text-red-500">
            {errors.colorCode.message}
          </p>
        )}
        <div className="mt-2 flex items-center gap-2 text-xs text-[#647067]">
          <span
            className="h-4 w-4 rounded-full border border-[#DFE5DF]"
            style={{ backgroundColor: pickerColor }}
          />
          Selected color: {selectedColor}
        </div>
      </div>


      <div className="flex justify-end">
        <Button type="submit" loading={isSubmitting || pending}>
          Save Color
        </Button>
      </div>
      </fieldset>
    </form>
  );
}
