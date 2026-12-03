import LoginForm from "../../features/auth/components/LoginForm";
import AuthVisualPanel from "../../features/auth/components/AuthVisualPanel";
import BrandLogo from "../../components/ui/BrandLogo";

export default function LoginPage() {
  return (
    <main className="auth-shell flex min-h-dvh items-center justify-center bg-[#F1F4F0] px-3.5 py-5 sm:px-6 sm:py-10">
      <section className="grid w-full max-w-5xl overflow-hidden border border-[#DFE5DF] bg-white lg:grid-cols-[0.95fr_1.05fr]">
        <AuthVisualPanel />
        <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
          <BrandLogo className="mb-8 !justify-start lg:hidden" />
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
