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
    <div
      className="fixed inset-0 flex items-center justify-center 
      px-4 overflow-hidden
  bg-gradient-to-br from-[#1A75FF] via-[#3B82F6] to-[#17A09E"
    >
      {/* Background Glow Effects */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-500 opacity-30 blur-3xl rounded-full"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-500 opacity-30 blur-3xl rounded-full"></div>

      <Card
        className="relative w-full max-w-md 
        bg-white/20 backdrop-blur-2xl 
        shadow-[0_20px_60px_rgba(0,0,0,0.4)] 
        border border-white/30 
        rounded-2xl"
      >
        {/* HEADER */}
        <CardHeader className="text-center space-y-2">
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
                type="email"
                placeholder="name@gmail.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white/70 border-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
              />
            </div>

            {/* PASSWORD */}
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-white">
                  Password
                </Label>
                <button
                  type="button"
                  className="text-xs text-white/80 hover:text-white transition"
                  onClick={() =>
                    alert("Forgot password flow can be implemented")
                  }
                >
                  Forgot password?
                </button>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-white/70 border-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
              />
            </div>

            {/* ERROR */}
            {error && (
              <p className="text-red-500 text-sm bg-white/20 px-3 py-2 rounded-lg border border-red-400/40">
                {error}
              </p>
            )}
          </CardContent>

          {/* FOOTER */}
          <CardFooter className="flex flex-col gap-4">
            <Button
              type="submit"
              className="w-full py-2.5 text-white font-semibold rounded-lg
                bg-gradient-to-r from-[#1A75FF] to-[#17A09E]
                shadow-lg hover:opacity-90 transition duration-200"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
