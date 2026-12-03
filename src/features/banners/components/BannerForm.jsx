import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Box } from "lucide-react";
import Button from "../../../components/ui/Button";
import ImageUpload from "../../../components/ui/ImageUpload";
import Input from "../../../components/ui/Input";
import { createBannerSchema } from "../schemas/bannerSchema";

const defaultValues = {
  title: "",
  subtitle: "",
  image: null,
  is_active: true,
};

export default function BannerForm({ banner = null, onSubmit }) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createBannerSchema(Boolean(banner?.image))),
    defaultValues,
  });

  const isActive = useWatch({ control, name: "is_active" });

  useEffect(() => {
    if (banner) {
      reset({
        title: banner.title ?? "",
        subtitle: banner.subtitle ?? "",
        image: null,
        is_active: banner.is_active ?? true,
      });
    } else {
      reset(defaultValues);
    }
  }, [banner, reset]);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
    >
      {/* First row: Information + Status */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Left: Title and Subtitle */}
        <div className="space-y-4 rounded-xl border border-[#DFE5DF] bg-white p-5 lg:col-span-2">
          <h3 className="font-semibold text-[#202923]">General Information</h3>

          <Input
            label="Title"
            placeholder="Enter banner title"
            error={errors.title?.message}
            {...register("title")}
          />

          <Input
            label="Subtitle"
            placeholder="Enter short subtitle"
            error={errors.subtitle?.message}
            {...register("subtitle")}
          />
        </div>

        {/* Banner Status */}
        <div className="self-stretch overflow-hidden rounded-xl border border-[#DFE5DF] bg-white">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-[#DFE5DF] bg-[#F7FAFF] px-4 py-4">
            <Box size={20} className="text-[#202923]" />
            <h3 className="text-base font-semibold text-[#202923]">
              Banner Status
            </h3>
          </div>

          {/* Radio options */}
          <div className="space-y-5 p-4">
            <label className="flex cursor-pointer items-start gap-4">
              <input
                type="radio"
                name="banner-status"
                checked={isActive === true}
                onChange={() =>
                  setValue("is_active", true, {
                    shouldValidate: true,
                  })
                }
                className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-blue-600"
              />

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-base text-[#202923]">Active</span>
                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs text-green-700">
                    Active
                  </span>
                </div>

                <p className="text-xs leading-6 text-[#647067]">
                  Banner will be visible on the website.
                </p>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-4">
              <input
                type="radio"
                name="banner-status"
                checked={isActive === false}
                onChange={() =>
                  setValue("is_active", false, {
                    shouldValidate: true,
                  })
                }
                className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-blue-600"
              />

              <div className="space-y-2">
                <span className="text-base text-[#202923]">Inactive</span>

                <p className="text-xs leading-6 text-[#647067]">
                  Banner will be hidden from the website.
                </p>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Second row: Banner Image */}
      <div className="rounded-xl border border-[#DFE5DF] bg-white p-5">
        <ImageUpload
          label="Banner Image"
          existingImage={banner?.image ?? null}
          error={errors.image?.message}
          onChange={(file) => {
            setValue("image", file, {
              shouldValidate: true,
              shouldDirty: true,
            });
          }}
        />
      </div>

      {/* Submit */}
      <div className="flex justify-end">
        <Button type="submit" loading={isSubmitting}>
          {banner ? "Update Banner" : "Save Banner"}
        </Button>
      </div>
    </form>
  );
}
