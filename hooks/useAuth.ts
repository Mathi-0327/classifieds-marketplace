"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

export function useAuth() {
  const { data: session, status, update } = useSession();
  const router = useRouter();

  const user = session?.user;
  const isAuthenticated = status === "authenticated";
  const isLoading = status === "loading";
  const isBuyer = user?.role === "BUYER";
  const isSeller = user?.role === "SELLER";
  const isAdmin = user?.role === "ADMIN";

  const login = async (email: string, password: string) => {
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (res?.error) {
      throw new Error(res.error);
    }

    router.refresh();
    return res;
  };

  const logout = async () => {
    await signOut({ callbackUrl: "/" });
  };

  return {
    user,
    session,
    status,
    isAuthenticated,
    isLoading,
    isBuyer,
    isSeller,
    isAdmin,
    login,
    logout,
    update,
  };
}
