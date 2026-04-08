import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ResetForm(props: any) {
  const {
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    loading,
    message,
    error,
    handleUpdatePassword,
  } = props;

  return (
    <form onSubmit={handleUpdatePassword} className="space-y-5 w-full max-w-sm">

      <div className="space-y-2 text-center">
        <h2 className="text-3xl font-bold text-white">Reset Password</h2>
        <p className="text-sm text-white/80">
          Enter your new password
        </p>
      </div>

      <div>
        <Label className="text-white">New Password</Label>
        <Input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <div>
        <Label className="text-white">Confirm Password</Label>
        <Input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
      </div>

      {error && <p className="text-red-300">{error}</p>}
      {message && <p className="text-green-300">{message}</p>}

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Updating..." : "Update Password"}
      </Button>
    </form>
  );
}