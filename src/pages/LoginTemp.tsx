// src/pages/LoginPage.tsx
import { useState, useEffect } from "react";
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
        <div className="flex w-1/2 flex-col items-center justify-center bg-gray-100 p-10 text-center">
          <div className="space-y-4">
            <div className="text-5xl font-bold text-blue-700">TFMS</div>
            <h1 className="text-2xl font-bold text-blue-800">
              FRANCHISE RENEWAL
            </h1>
            <p className="text-sm text-gray-600">FRANCHISE MANAGEMENT SYSTEM</p>
          </div>
        </div>

        <div className="relative flex w-1/2 items-center justify-center bg-blue-700 px-12">
          <div className="absolute -left-20 top-0 h-full w-40 skew-x-[-15deg] bg-blue-700"></div>

          <Card className="relative w-full max-w-sm border-none bg-transparent shadow-none">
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
                    className="rounded-md border-none bg-white focus-visible:ring-2 focus-visible:ring-blue-300"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="password" className="text-white">
                    Password
                  </Label>

                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="rounded-md border-none bg-white focus-visible:ring-2 focus-visible:ring-blue-300"
                  />

                  <div className="text-right">
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      disabled={resetLoading}
                      className="text-xs text-blue-200 transition hover:text-white disabled:opacity-60"
                    >
                      {resetLoading ? "Sending..." : "Forgot password?"}
                    </button>
                  </div>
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
                  className="w-full rounded-md bg-blue-500 py-2.5 font-semibold text-white transition duration-200 hover:bg-blue-600"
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
