import BrandLogo from "../../../components/ui/BrandLogo";

const editorialPhoto = "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=85";

export default function AuthVisualPanel({
  subtitle = "Admin Console",
  headline = "Your store starts here.",
  description = "Manage your products, orders, and everyday essentials in one place.",
}) {
  return (
    <aside className="relative hidden min-h-[660px] overflow-hidden bg-[#345C48] lg:block">
      <div className="relative z-10 p-8">
        <BrandLogo className="!justify-start" shoesClassName="text-white" />
        <div className="mt-12">
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-white/75">{subtitle}</p>
          <h1 className="mt-4 max-w-sm text-[38px] font-[450] leading-tight tracking-[-0.035em] text-white">{headline}</h1>
          <p className="mt-4 max-w-sm text-sm leading-7 text-white/65">{description}</p>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[45%] overflow-hidden bg-[#DEE8DD]">
        <img src={editorialPhoto} alt="Easy Tinh everyday fashion" className="h-full w-full object-cover" />
      </div>
    </aside>
  );
}
