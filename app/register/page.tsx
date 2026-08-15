"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "@/utils/validation";
import { z } from "zod";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/components/ui/ToastContext";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/Card";
import { ShoppingBag, User, Mail, Lock, Phone, MapPin, ArrowRight, Store, ShoppingCart } from "lucide-react";
import { motion } from "framer-motion";

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { success, error: toastError } = useToast();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      accountType: "BUYER",
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      phone: "",
      location: "",
    },
  });

  const accountType = watch("accountType");

  const onSubmit = async (data: RegisterFormValues) => {
    try {
      setLoading(true);
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to create account.");
      }

      success("Account created successfully! Logging you in...", "Registration Complete");
      await login(data.email, data.password);
      router.push(data.accountType === "SELLER" ? "/seller/dashboard" : "/buyer/dashboard");
    } catch (err: any) {
      toastError(err.message || "Registration failed.", "Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 bg-gradient-to-b from-indigo-50/40 via-transparent to-transparent dark:from-indigo-950/20 py-10">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-lg"
      >
        <Card className="shadow-2xl border-gray-200/80 dark:border-gray-800/80">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-teal-400 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 mb-2">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <CardTitle className="text-2xl font-extrabold">Create Your Account</CardTitle>
            <CardDescription>
              Join thousands of buyers and sellers trading safely every day.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {/* Account Type Selector */}
            <div className="grid grid-cols-2 gap-3 mb-6 p-1.5 bg-gray-100 dark:bg-gray-800/80 rounded-2xl">
              <button
                type="button"
                onClick={() => setValue("accountType", "BUYER")}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  accountType === "BUYER"
                    ? "bg-white dark:bg-gray-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900"
                }`}
              >
                <ShoppingCart className="w-4 h-4" />
                I want to Buy
              </button>
              <button
                type="button"
                onClick={() => setValue("accountType", "SELLER")}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  accountType === "SELLER"
                    ? "bg-white dark:bg-gray-900 text-emerald-600 dark:text-emerald-400 shadow-sm"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900"
                }`}
              >
                <Store className="w-4 h-4" />
                I want to Sell
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Full Name"
                placeholder="John Doe"
                leftIcon={<User className="w-4 h-4" />}
                error={errors.name?.message}
                {...register("name")}
              />

              <Input
                label="Email Address"
                type="email"
                placeholder="john@example.com"
                leftIcon={<Mail className="w-4 h-4" />}
                error={errors.email?.message}
                {...register("email")}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Password"
                  type="password"
                  placeholder="Min. 6 chars (A-Z, 0-9)"
                  leftIcon={<Lock className="w-4 h-4" />}
                  error={errors.password?.message}
                  {...register("password")}
                />
                <Input
                  label="Confirm Password"
                  type="password"
                  placeholder="Repeat password"
                  leftIcon={<Lock className="w-4 h-4" />}
                  error={errors.confirmPassword?.message}
                  {...register("confirmPassword")}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Phone Number"
                  placeholder="+1 (555) 000-0000"
                  leftIcon={<Phone className="w-4 h-4" />}
                  error={errors.phone?.message}
                  {...register("phone")}
                />
                <Input
                  label="Location / City"
                  placeholder="e.g. Austin, TX"
                  leftIcon={<MapPin className="w-4 h-4" />}
                  error={errors.location?.message}
                  {...register("location")}
                />
              </div>

              <Button
                type="submit"
                variant={accountType === "SELLER" ? "accent" : "primary"}
                className="w-full mt-4"
                size="lg"
                isLoading={loading}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Create {accountType === "SELLER" ? "Seller" : "Buyer"} Account
              </Button>
            </form>
          </CardContent>

          <CardFooter className="justify-center border-t border-gray-100 dark:border-gray-800 pt-4">
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Already have an account?{" "}
              <Link href="/login" className="font-bold text-indigo-600 hover:underline dark:text-indigo-400">
                Sign In
              </Link>
            </p>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}
