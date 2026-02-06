import { useState } from "react";
import { supabase } from "../lib/supabaseClient"; // Make sure path is correct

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

  // ---------- LOGIN HANDLER ----------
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

    // ✅ Successful login → redirect to dashboard
    navigate('/dashboard')
    setLoading(false)
  }

  // ---------- GOOGLE LOGIN ----------
  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) setError(error.message);
  };

  // ---------- SIGN UP HANDLER ----------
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
    <div className="fixed inset-0 z-50 w-full flex items-center justify-center bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800 px-4 py-12">
  <Card className="w-full max-w-md shadow-2xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg">
    <CardHeader>
      <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
      <CardDescription className="text-gray-500 dark:text-gray-400">
        Sign in to your account
      </CardDescription>
    </CardHeader>

        <form onSubmit={handleLogin}>
          <CardContent className="flex flex-col gap-4">
            {/* Email Input */}
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* Password Input */}
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <button
                  type="button"
                  className="text-sm text-blue-500 underline hover:text-blue-600"
                  onClick={() => alert("Forgot password flow can be implemented")}
                >
                  Forgot password?
                </button>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="********"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {/* Error Message */}
            {error && <p className="text-red-500 text-sm">{error}</p>}
          </CardContent>

          <CardFooter className="flex flex-col gap-3">
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full text-gray-900 dark:text-white border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
              onClick={handleGoogleLogin}
            >
              Sign in with Google
            </Button>
          </CardFooter>
        </form>

        {/* Signup Link */}
        <div className="p-4 text-center text-sm text-gray-500 dark:text-gray-400">
          Don’t have an account?{" "}
          <button
            type="button"
            onClick={handleSignUp}
            className="text-blue-500 hover:underline"
          >
            Sign Up
          </button>
        </div>
      </Card>
    </div>
  );
}
