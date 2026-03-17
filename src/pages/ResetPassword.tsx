// src/pages/ResetPassword.tsx
import { useEffect, useState } from "react";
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

export default function ResetPassword() {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) {
        setReady(true);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setReady(true);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function handleUpdatePassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!password || !confirmPassword) {
      setError("Please fill in both password fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setMessage("Password updated successfully. Redirecting to login...");

    // important: remove recovery session
    await supabase.auth.signOut();

    setLoading(false);

    setTimeout(() => {
      navigate("/");
    }, 1500);
  }

  return (
  <div className="fixed inset-0 flex items-center justify-center bg-gray-200 px-4">
    <div className="relative flex h-[550px] w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl">

      {/* LEFT PANEL */}
      <div className="flex w-1/2 flex-col items-center justify-center bg-gray-100 p-10 text-center">
        <div className="space-y-4">
          <h1 className="text-5xl font-extrabold text-red-600 tracking-wide">
            TFMS
          </h1>
          <h2 className="text-xl font-semibold text-red-700">
            PASSWORD RECOVERY
          </h2>
          <p className="text-sm text-gray-500">
            TRICYCLE FRANCHISE MANAGEMENT SYSTEM
          </p>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="relative flex w-1/2 items-center justify-center bg-gradient-to-br from-red-600 to-red-800 px-12 text-white">

        {/* SLANTED DESIGN */}
        <div className="absolute -left-20 top-0 h-full w-40 skew-x-[-15deg] bg-red-700"></div>

        <Card className="relative w-full max-w-sm border-none bg-transparent shadow-none">

          <CardHeader className="space-y-2 text-center">
            <CardTitle className="text-3xl font-bold">
              Reset Password
            </CardTitle>
            <CardDescription className="text-sm text-red-100">
              Enter your new password below
            </CardDescription>
          </CardHeader>

          {!ready ? (
            <CardContent>
              <p className="rounded-md border border-white/20 bg-white/10 px-3 py-2 text-sm text-white text-center">
                Waiting for password recovery session...
              </p>
            </CardContent>
          ) : (
            <form onSubmit={handleUpdatePassword}>
              <CardContent className="flex flex-col gap-5">

                {/* PASSWORD */}
                <div className="grid gap-2">
                  <Label htmlFor="password" className="text-white">
                    New Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="rounded-md border-none bg-white text-black focus-visible:ring-2 focus-visible:ring-red-300"
                  />
                </div>

                {/* CONFIRM PASSWORD */}
                <div className="grid gap-2">
                  <Label htmlFor="confirmPassword" className="text-white">
                    Confirm Password
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="rounded-md border-none bg-white text-black focus-visible:ring-2 focus-visible:ring-red-300"
                  />
                </div>

                {/* ERROR */}
                {error && (
                  <p className="rounded-md border border-red-300/40 bg-red-500/20 px-3 py-2 text-sm text-red-200">
                    {error}
                  </p>
                )}

                {/* SUCCESS */}
                {message && (
                  <p className="rounded-md border border-green-300/40 bg-green-500/20 px-3 py-2 text-sm text-green-100">
                    {message}
                  </p>
                )}

              </CardContent>

              <CardFooter className="flex flex-col gap-3">

                {/* UPDATE BUTTON */}
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-md bg-white text-red-600 font-semibold py-2.5 transition duration-200 hover:bg-gray-200"
                >
                  {loading ? "Updating..." : "Update Password"}
                </Button>

                {/* BACK BUTTON */}
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="text-sm text-red-200 transition hover:text-white"
                >
                  Back to Login
                </button>

              </CardFooter>
            </form>
          )}
        </Card>
      </div>
    </div>
  </div>
);
}
