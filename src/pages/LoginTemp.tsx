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

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-200 px-4">
      <div className="relative w-full max-w-5xl h-[550px] bg-white shadow-2xl rounded-xl overflow-hidden flex">
        {/* LEFT PANEL */}
        <div className="w-1/2 bg-gray-100 flex flex-col items-center justify-center text-center p-10">
          <div className="space-y-4">
            {/* Replace with your logo if needed */}
            <div className="text-blue-700 text-5xl font-bold">TFMS</div>
            <h1 className="text-2xl font-bold text-blue-800">
              FRANCHISE RENEWAL
            </h1>
            <p className="text-gray-600 text-sm">FRANCHISE MANAGEMENT SYSTEM</p>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="relative w-1/2 bg-blue-700 flex items-center justify-center px-12">
          {/* Diagonal Effect */}
          <div className="absolute -left-20 top-0 h-full w-40 bg-blue-700 skew-x-[-15deg]"></div>

          <Card className="relative w-full max-w-sm bg-transparent shadow-none border-none">
            {/* HEADER */}
            <CardHeader className="space-y-2">
              <CardTitle className="text-3xl font-bold text-white">
                Welcome Back
              </CardTitle>
              <CardDescription className="text-white/80 text-sm">
                Sign in to your account
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleLogin}>
              <CardContent className="flex flex-col gap-6">
                {/* EMAIL */}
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
                    className="bg-white border-none rounded-md focus-visible:ring-2 focus-visible:ring-blue-300"
                  />
                </div>

                {/* PASSWORD */}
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
                    className="bg-white border-none rounded-md focus-visible:ring-2 focus-visible:ring-blue-300"
                  />

                  {/* Forgot Password Under Input */}
                  <div className="text-right">
                    <button
                      type="button"
                      className="text-xs text-blue-200 hover:text-white transition"
                      onClick={() =>
                        alert("Forgot password flow can be implemented")
                      }
                    >
                      Forgot password?
                    </button>
                  </div>
                </div>

                {/* ERROR */}
                {error && (
                  <p className="text-red-200 text-sm bg-red-500/20 px-3 py-2 rounded-md border border-red-300/40">
                    {error}
                  </p>
                )}
              </CardContent>

              {/* FOOTER */}
              <CardFooter>
                <Button
                  type="submit"
                  className="w-full py-2.5 text-white font-semibold rounded-md
                bg-blue-500 hover:bg-blue-600 transition duration-200"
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
