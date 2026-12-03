export default function BrandLogo({ size = "md", className = "", textClassName = "", shoesClassName = "" }) {
  const sizes = { sm: "text-xl", md: "text-[28px]", lg: "text-4xl" };
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <span className={`whitespace-nowrap font-bold tracking-[-0.06em] text-[#202923] ${sizes[size] || sizes.md} ${textClassName} ${shoesClassName}`}>
        Easy Tinh<span className="ml-1 align-top text-[10px] tracking-normal">{"\u00AE"}</span>
      </span>
    </div>
  );
}
