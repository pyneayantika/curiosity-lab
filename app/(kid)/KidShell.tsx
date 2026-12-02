import Link from "next/link";
import type { ReactNode } from "react";
import { OfflineBanner } from "@/components/OfflineBanner";
import { findAvatar } from "@/lib/children/profile";
import { KidTabBar, type KidPage } from "./KidTabBar";

type KidShellProps = {
  current: KidPage;
  nickname: string;
  avatar: string;
  children: ReactNode;
};

/**
 * Frame for every kid screen: a friendly header, the offline note, the page, and the bottom tab bar.
 * On tablets and laptops the column stays phone-sized and centred on a leafy background.
 */
export function KidShell({ current, nickname, avatar, children }: KidShellProps) {
  const emoji = findAvatar(avatar)?.emoji ?? "🌱";
  return (
    <div className="bg-leaves min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-md flex-col gap-5 px-4 pt-4 pb-28">
        <header className="flex items-center justify-between gap-3">
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 font-display text-xl font-bold text-forest-900 shadow-[0_2px_0_rgba(20,83,45,0.08)]">
            <span aria-hidden="true" className="text-2xl">
              {emoji}
            </span>
            {nickname}
          </p>
          <Link href="/parent" className="btn-ghost inline-flex items-center gap-1">
            <span aria-hidden="true">👪</span> Grown-ups
          </Link>
        </header>
        <OfflineBanner />
        <main className="rise-in flex flex-col gap-5">{children}</main>
      </div>
      <KidTabBar current={current} />
    </div>
  );
}
