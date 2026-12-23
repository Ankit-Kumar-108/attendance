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
      <div className="rounded-2xl border bg-card p-5 sm:p-8 shadow-lg">
        {/* Logo */}
        <div className="mb-6 sm:mb-8 text-center">
          <div className="mx-auto mb-3 sm:mb-4 flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-xl bg-primary shadow-md">
            <CalendarCheck className="h-6 w-6 sm:h-7 sm:w-7 text-primary-foreground" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold">{APP_NAME}</h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            {APP_DESCRIPTION}
          </p>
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
              <p className="mt-1 text-xs text-destructive">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium mb-1.5"
            >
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
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full h-10" disabled={isLoading}>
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
            Quick Demo Logins
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleQuickLogin("student@department.edu")}
              className="flex items-center gap-2.5 rounded-lg border bg-muted/40 p-2.5 text-left hover:bg-muted transition disabled:opacity-50"
            >
              <span className="text-base shrink-0">🎓</span>
              <div className="min-w-0">
                <div className="font-medium text-foreground truncate">
                  Student
                </div>
                <div className="text-[10px] text-muted-foreground truncate">
                  Rahul Sharma (TE)
                </div>
              </div>
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleQuickLogin("faculty@department.edu")}
              className="flex items-center gap-2.5 rounded-lg border bg-muted/40 p-2.5 text-left hover:bg-muted transition disabled:opacity-50"
            >
              <span className="text-base shrink-0">👨‍🏫</span>
              <div className="min-w-0">
                <div className="font-medium text-foreground truncate">
                  Faculty
                </div>
                <div className="text-[10px] text-muted-foreground truncate">
                  Prof. Verma • Teaching
                </div>
              </div>
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleQuickLogin("tg@department.edu")}
              className="flex items-center gap-2.5 rounded-lg border bg-muted/40 p-2.5 text-left hover:bg-muted transition disabled:opacity-50"
            >
              <span className="text-base shrink-0">🛡️</span>
              <div className="min-w-0">
                <div className="font-medium text-foreground truncate">
                  Faculty &amp; TG
                </div>
                <div className="text-[10px] text-muted-foreground truncate">
                  Dr. Kulkarni • Teaching + TG
                </div>
              </div>
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleQuickLogin("hod@department.edu")}
              className="flex items-center gap-2.5 rounded-lg border bg-muted/40 p-2.5 text-left hover:bg-muted transition disabled:opacity-50"
            >
              <span className="text-base shrink-0">🏛️</span>
              <div className="min-w-0">
                <div className="font-medium text-foreground truncate">
                  HOD &amp; Faculty
                </div>
                <div className="text-[10px] text-muted-foreground truncate">
                  Dr. Patil • Dept + Teaching
                </div>
              </div>
            </button>
          </div>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => handleQuickLogin("admin@department.edu")}
            className="mt-2 w-full flex items-center justify-center gap-1.5 rounded-lg border bg-muted/40 py-2.5 text-center text-xs hover:bg-muted transition disabled:opacity-50"
          >
            <span className="text-base">⚙️</span>
            <span className="font-medium">Super Admin</span>
          </button>
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          Contact your administrator if you don&apos;t have an account
        </p>
      </div>
    </div>
  );
}
