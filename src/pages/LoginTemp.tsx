import { useState } from "react";
import { supabase } from "../lib/supabaseClient";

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
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (loginError) {
      setError(loginError.message)
      setLoading(false)
      return
    }

    navigate('/dashboard')
    setLoading(false)
  }

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) setError(error.message);
  };

  const handleSignUp = async () => {
    if (!email || !password) {
      alert("Please enter email and password to sign up.");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        alert("Sign-up failed: " + error.message);
      } else {
        alert("Sign-up successful! Check your email to confirm.");
        setEmail("");
        setPassword("");
      }
      console.log("Sign-up response:", data, error);
    } catch (err) {
      console.error("Unexpected error:", err);
      alert("An unexpected error occurred during sign-up.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800 px-4">

      <Card className="w-full max-w-md bg-white/95 backdrop-blur-xl shadow-2xl border border-white/20 rounded-2xl">

        {/* HEADER */}
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-2xl font-bold text-gray-900">
            Welcome Back
          </CardTitle>
          <CardDescription className="text-gray-500">
            Sign in to your account
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleLogin}>
          <CardContent className="flex flex-col gap-5">

            {/* EMAIL */}
            <div className="grid gap-2">
              <Label htmlFor="email" className="text-gray-700">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="tester@gmail.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-gray-100 border-gray-200 focus:ring-2 focus:ring-blue-500 rounded-lg"
              />
            </div>

            {/* PASSWORD */}
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-gray-700">Password</Label>
                <button
                  type="button"
                  className="text-xs text-blue-600 hover:underline"
                  onClick={() => alert("Forgot password flow can be implemented")}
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
                className="bg-gray-100 border-gray-200 focus:ring-2 focus:ring-blue-500 rounded-lg"
              />
            </div>

            {/* ERROR */}
            {error && (
              <p className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded">
                {error}
              </p>
            )}

          </CardContent>

          {/* FOOTER */}
          <CardFooter className="flex flex-col gap-3">

            {/* SIGN IN */}
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg shadow-md hover:opacity-90"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>

            {/* GOOGLE */}
            <Button
              type="button"
              variant="outline"
              className="w-full flex gap-2 justify-center border-gray-300 hover:bg-gray-50"
              onClick={handleGoogleLogin}
            >
              <img
                src="https://www.svgrepo.com/show/475656/google-color.svg"
                className="h-5 w-5"
              />
              Sign in with Google
            </Button>

          </CardFooter>
        </form>

        {/* SIGN UP */}
        <div className="p-4 text-center text-sm text-gray-500">
          Don’t have an account?{" "}
          <button
            type="button"
            onClick={handleSignUp}
            className="text-blue-600 font-medium hover:underline"
          >
            Sign Up
          </button>
        </div>

      </Card>

      {/* Glow Decoration */}
      <div className="absolute bottom-10 right-10 w-6 h-6 bg-white/40 blur-xl rounded-full"></div>

    </div>
  );
}
