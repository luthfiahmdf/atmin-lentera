"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginSchema, type LoginInput } from "@/lib/schemas/auth";

export default function LoginPage() {
  const router = useRouter();
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      userName: "",
      password: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setAuthError(null);

    const result = await signIn("credentials", {
      userName: values.userName,
      password: values.password,
      redirect: false,
    });

    if (result?.ok === true) {
      router.push("/dashboard/products");
      return;
    }

    setAuthError("Username atau password salah");
  });

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="w-full max-w-sm"
      >
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">
            Lentera POS
          </h1>
          <p className="mt-2 text-sm text-muted">
            Masuk ke dashboard admin
          </p>
        </div>

        <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <div className="space-y-2">
              <label htmlFor="userName" className="text-sm font-medium text-foreground">
                Nama pengguna
              </label>
              <Input
                id="userName"
                placeholder="Masukkan nama pengguna"
                aria-invalid={errors.userName ? "true" : "false"}
                {...register("userName")}
              />
              {errors.userName ? (
                <p className="text-xs text-red-500">{errors.userName.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-foreground">
                Kata sandi
              </label>
              <Input
                id="password"
                type="password"
                placeholder="Masukkan kata sandi"
                aria-invalid={errors.password ? "true" : "false"}
                {...register("password")}
              />
              {errors.password ? (
                <p className="text-xs text-red-500">{errors.password.message}</p>
              ) : null}
            </div>

            {authError ? (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2">
                <p className="text-sm text-red-600">{authError}</p>
              </div>
            ) : null}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Memuat..." : "Masuk"}
            </Button>
          </form>
        </div>
      </motion.div>
    </main>
  );
}
