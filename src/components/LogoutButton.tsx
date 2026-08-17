"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      className="px-3 py-2 rounded-md text-sm font-medium text-white/90 hover:bg-white/10 border border-white/20"
    >
      Déconnexion
    </button>
  );
}
