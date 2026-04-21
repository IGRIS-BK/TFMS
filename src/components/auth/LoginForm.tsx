import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginForm(props: any) {
  const {
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    loading,
    resetLoading,
    message,
    error,
    handleLogin,
    handleForgotPassword,
  } = props;

  return (
    <form onSubmit={handleLogin} className="w-full max-w-sm space-y-5">
      {/* ✅ HEADER BACK */}
      <div className="space-y-2 mb-4">
        <h2 className="text-3xl font-bold text-white">Welcome Back</h2>
        <p className="text-sm text-white/80">Sign in to your account</p>
      </div>

      <div>
        <Label className="text-white">Email</Label>
        <Input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div>
        <Label className="text-white">Password</Label>

        <div className="relative">
          <Input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="button"
            onClick={() => setShowPassword((prev: boolean) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white bg-transparent border-0 p-0 cursor-pointer hover:opacity-80 focus:outline-none"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      <button
        onClick={handleForgotPassword}
        type="button"
        className="text-xs text-black hover:text-gray-800 transition"
      >
        {resetLoading ? "Sending..." : "Forgot password?"}
      </button>

      {error && <p className="text-red-300">{error}</p>}
      {message && <p className="text-green-300">{message}</p>}

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Signing in..." : "Sign In"}
      </Button>
    </form>
  );
}
