import useLogin from "@/hooks/useLogin";
import LoginLeftPanel from "@/components/auth/LoginLeftPanel";
import LoginForm from "@/components/auth/LoginForm";

export default function LoginPage() {
  const login = useLogin();

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-200 px-4">
      <div className="flex h-[550px] w-full max-w-5xl overflow-hidden rounded-xl bg-white shadow-2xl">

        <LoginLeftPanel />

        <div className="flex w-1/2 items-center justify-center bg-gradient-to-br from-[#d94a4a] via-[#c0392b] to-[#8e1b1b]">
          <LoginForm {...login} />
        </div>

      </div>
    </div>
  );
}