"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginFormData } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { CalendarCheck, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { APP_NAME, APP_DESCRIPTION } from "@/lib/constants";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const handleQuickLogin = async (email: string) => {
    setValue("email", email);
    setValue("password", "password123");
    setIsLoading(true);
    try {
      const result = await signIn("credentials", {
        email,
        password: "password123",
        redirect: false,
      });

      if (result?.error) {
        toast.error("Invalid credentials");
      } else {
        toast.success(`Welcome back!`);
        router.push("/");
        router.refresh();
      }
    } catch {
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        toast.error("Invalid email or password");
      } else {
        toast.success("Logged in successfully");
        router.push("/");
        router.refresh();
      }
    } catch {
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md px-4">
      <div className="rounded-2xl border bg-card p-8 shadow-lg">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary shadow-md">
            <CalendarCheck className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold">{APP_NAME}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{APP_DESCRIPTION}</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1.5">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              placeholder="Enter your email"
              {...register("email")}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 pr-10 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                placeholder="Enter your password"
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full h-10"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </Button>
        </form>

        {/* Quick Demo Logins for Web MVP */}
        <div className="mt-6 border-t pt-5">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider text-center mb-3">
            Quick Demo Logins (All 5 Roles)
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleQuickLogin("student@department.edu")}
              className="flex items-center gap-1.5 rounded-lg border bg-muted/40 p-2 text-left hover:bg-muted transition"
            >
              <span className="text-base">🎓</span>
              <div>
                <div className="font-medium text-foreground">Student</div>
                <div className="text-[10px] text-muted-foreground">Rahul Sharma (TE)</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin("faculty@department.edu")}
              className="flex items-center gap-1.5 rounded-lg border bg-muted/40 p-2 text-left hover:bg-muted transition"
            >
              <span className="text-base">👨‍🏫</span>
              <div>
                <div className="font-medium text-foreground">Faculty</div>
                <div className="text-[10px] text-muted-foreground">Prof. Verma</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin("tg@department.edu")}
              className="flex items-center gap-1.5 rounded-lg border bg-muted/40 p-2 text-left hover:bg-muted transition"
            >
              <span className="text-base">🛡️</span>
              <div>
                <div className="font-medium text-foreground">TG</div>
                <div className="text-[10px] text-muted-foreground">Dr. Kulkarni</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin("hod@department.edu")}
              className="flex items-center gap-1.5 rounded-lg border bg-muted/40 p-2 text-left hover:bg-muted transition"
            >
              <span className="text-base">🏛️</span>
              <div>
                <div className="font-medium text-foreground">HOD</div>
                <div className="text-[10px] text-muted-foreground">Dr. Patil</div>
              </div>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
            <button
              type="button"
              onClick={() => handleQuickLogin("admin@department.edu")}
              className="flex items-center justify-center gap-1.5 rounded-lg border bg-muted/40 py-2 text-center text-xs hover:bg-muted transition"
            >
              <span className="text-base">⚙️</span>
              <span className="font-medium">Super Admin</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin("parent@department.edu")}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-primary/30 bg-primary/5 py-2 text-center text-xs hover:bg-primary/10 transition text-primary"
            >
              <span className="text-base">👪</span>
              <span className="font-medium">Parent Portal</span>
            </button>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          Contact your administrator if you don&apos;t have an account
        </p>
      </div>
    </div>
  );
}

