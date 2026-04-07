// src/pages/LoginPage.tsx
import { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) {
        navigate("/dashboard");
      }
    };

    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session) navigate("/dashboard");
      },
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [navigate]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const { error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (loginError) {
      setError(loginError.message);
    } else {
      navigate("/dashboard");
    }

    setLoading(false);
  }

  async function handleForgotPassword() {
    setError(null);
    setMessage(null);

    if (!email.trim()) {
      setError("Please enter your email first.");
      return;
    }

    setResetLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: "http://localhost:5173/reset-password",
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage("Password reset link sent. Please check your email.");
    }

    setResetLoading(false);
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-200 px-4">
      <div className="relative flex h-[550px] w-full max-w-5xl overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="flex w-1/2 flex-col items-center justify-center bg-gray-100 px-16 py-10 text-center">
          <div className="flex max-w-md flex-col items-center space-y-4">
            {/* LGU Seal */}
            <img
              src="/Gasan-Logo.png"
              alt="LGU Gasan Logo"
              className="h-44 w-44 object-contain drop-shadow-xl"
            />

            {/* Municipality Name */}
            <p className="text-sm tracking-[0.25em] text-gray-500">
              MUNICIPALITY OF GASAN
            </p>

            {/* TFMS Title */}
            <div className="text-6xl font-bold tracking-wide text-red-600">
              TFMS
            </div>

            {/* System Title */}
            <h2 className="text-2xl font-semibold text-red-700">
              TRICYCLE FRANCHISE SYSTEM
            </h2>

            <p className="text-sm text-gray-600">Franchise Management System</p>
          </div>
        </div>

        <div className="relative flex w-1/2 items-center justify-center overflow-hidden bg-gradient-to-br from-[#d94a4a] via-[#c0392b] to-[#8e1b1b] px-12">
          {/* diagonal divider */}
          <div className="absolute -left-60 top-0 z-0 h-full w-65 -skew-x-[12deg] origin-top-left bg-gray-100" />

          <Card className="relative z-10 w-full max-w-sm border-none bg-transparent shadow-none">
            <CardHeader className="space-y-2">
              <CardTitle className="text-3xl font-bold text-white">
                Welcome Back
              </CardTitle>
              <CardDescription className="text-sm text-white/80">
                Sign in to your account
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleLogin}>
              <CardContent className="flex flex-col gap-6">
                <div className="grid gap-2">
                  <Label htmlFor="email" className="text-white">
                    Email
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@gmail.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded-md border-none bg-white focus-visible:ring-2 focus-visible:ring-[#d94a4a]"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="password" className="text-white">
                    Password
                  </Label>

                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="rounded-md border-none bg-white pr-10 focus-visible:ring-2 focus-visible:ring-[#d94a4a]"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 
  text-[#c0392b] hover:text-[#a93226] 
  transition focus:outline-none"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    disabled={resetLoading}
                    className="px-3 py-1.5 text-xs font-medium bg-white/15 text-white hover:bg-white/25 transition disabled:opacity-60"
                  >
                    {resetLoading ? "Sending..." : "Forgot password?"}
                  </button>
                </div>

                {error && (
                  <p className="rounded-md border border-red-300/40 bg-red-500/20 px-3 py-2 text-sm text-red-200">
                    {error}
                  </p>
                )}

                {message && (
                  <p className="rounded-md border border-green-300/40 bg-green-500/20 px-3 py-2 text-sm text-green-100">
                    {message}
                  </p>
                )}
              </CardContent>

              <CardFooter>
                <Button
                  type="submit"
                  className="w-full rounded-md bg-[#a93226] py-2.5 font-semibold text-white transition duration-200 hover:bg-[#c0392b] focus-visible:ring-2 focus-visible:ring-[#d94a4a]"
                  disabled={loading}
                >
                  {loading ? "Signing in..." : "Sign In"}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
