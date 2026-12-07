"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/features/auth";
import {
  BookOpen,
  Briefcase,
  FileEdit,
  Folder,
  LayoutDashboard,
  LogInIcon,
  LogOut,
  Play,
  Sparkles,
  Star,
  Store,
  User,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/mcq", label: "ফ্রি প্রশ্ন", short: "ফ্রি", icon: Sparkles },
  { href: "/pdf-library", label: "PDF", short: "PDF", icon: Folder },
  { href: "/routines", label: "Routines", short: "Routine", icon: BookOpen },
  { href: "/docs", label: "Docx", short: "Docx", icon: FileEdit, isNew: true },
  { href: "/job-circular", label: "Job", short: "Job", icon: Briefcase },
  { href: "/videos", label: "Video", short: "Video", icon: Play },
  { href: "/shops", label: "শিক্ষক শপ", short: "শপ", icon: Store },
];

const nextHref = (path: string, pathname: string) =>
  `${path}?next=${encodeURIComponent(pathname)}`;

export function LandingHeader() {
  const { user, logout, isAdmin } = useAuth();
  const pathname = usePathname();
  const next = encodeURIComponent(pathname);

  return (
    <>
      <header className="cine-header">
        <div className="mx-auto flex w-full max-w-[1180px] items-center justify-between gap-4 px-4 sm:px-5 cine-header-in">
          <div className="flex min-w-0 items-center gap-5">
            <Link href="/" scroll={false} className="shrink-0 cine-brand-name">
              Farhan <b>MCQ</b>
            </Link>

            <nav className="hidden items-center gap-1 lg:flex">
              {NAV_LINKS.map(({ href, label, icon: Icon, isNew }) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link
                    key={href}
                    href={href}
                    scroll={false}
                    data-active={active}
                    className="cine-navlink"
                  >
                    <Icon className="size-3.5" />
                    {label}
                    {isNew && (
                      <span className="relative ml-0.5 flex size-1.5">
                        <span className="badge-ping absolute inline-flex size-full rounded-full bg-[#ef6f6c]" />
                        <span className="relative inline-flex size-1.5 rounded-full bg-[#ef6f6c]" />
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Mobile header nav: desktop links are hidden below lg. */}
            <Link href="/mcq" scroll={false} className="cine-navlink lg:!hidden" aria-label="ফ্রি প্রশ্ন">
              <Sparkles className="size-3.5" />
              ফ্রি প্রশ্ন
            </Link>
            <Link
              href="/shops"
              scroll={false}
              className="cine-navlink lg:!hidden !px-2"
              aria-label="শিক্ষক শপ"
              title="শিক্ষক শপ"
            >
              <Store className="size-4" />
              <span className="sr-only sm:not-sr-only">শপ</span>
            </Link>
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    aria-label="Open account menu"
                    className="flex items-center gap-2 rounded-full p-0.5 ring-2 ring-[#f4b94255] transition hover:ring-[#f4b942] focus:outline-none"
                  >
                    <Avatar className="size-8">
                      <AvatarImage src={user.photo ?? ""} alt={user.name ?? "User"} />
                      <AvatarFallback className="bg-[#f4b942] text-[#0b1a33] text-xs font-extrabold">
                        {(user.name ?? user.mobile ?? "U").slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="cine-dropdown">
                  <div className="px-3 py-2">
                    <p className="truncate text-sm font-semibold text-white">
                      {user.name ?? "Student"}
                    </p>
                    <p className="truncate text-xs text-[#9fb3c8]">{user.mobile}</p>
                  </div>
                  <DropdownMenuSeparator className="bg-white/10" />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard" className="gap-2 cursor-pointer">
                      <LayoutDashboard className="size-4 text-[#f4b942]" /> ড্যাশবোর্ড
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/profile" className="gap-2 cursor-pointer">
                      <User className="size-4 text-[#5fe6f0]" /> প্রোফাইল
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/subscriptions" className="gap-2 cursor-pointer">
                      <Star className="size-4 text-[#f4b942]" /> প্যাকেজ / সাবস্ক্রিপশন
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/favorites" className="gap-2 cursor-pointer">
                      <BookOpen className="size-4 text-[#5fe6f0]" /> ফেভারিট
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/earn" className="gap-2 cursor-pointer">
                      <Wallet className="size-4 text-[#5fe6f0]" /> আয় করুন
                    </Link>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin" className="gap-2 cursor-pointer">
                        <Briefcase className="size-4 text-[#ef6f6c]" /> অ্যাডমিন প্যানেল
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator className="bg-white/10" />
                  <DropdownMenuItem
                    onClick={() => logout()}
                    className="gap-2 cursor-pointer text-[#ef6f6c]"
                  >
                    <LogOut className="size-4" /> লগআউট
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Link
                  href={nextHref("/login", pathname)}
                  className="hidden text-sm font-medium text-[#c9d6ea] transition hover:text-white sm:block"
                >
                  লগইন
                </Link>
                <Link
                  href={nextHref("/register", pathname)}
                  className="cine-btn sm"
                >
                  অর্ডার করুন
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Primary"
        className="cine-mobilebar fixed inset-x-0 bottom-0 z-50 flex items-stretch sm:hidden pb-[env(safe-area-inset-bottom)]"
      >
        {NAV_LINKS.map(({ href, label, short, icon: Icon, isNew }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              scroll={false}
              className="relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-0.5 py-2 text-[9px] font-semibold sm:text-[10px]"
            >
              {active && (
                <span className="absolute inset-x-5 top-0 h-0.5 rounded-full bg-[#f4b942]" />
              )}
              <span className="relative">
                <Icon className={`size-5 ${active ? "text-[#f4b942]" : "text-[#9fb3c8]"}`} />
                {isNew && (
                  <span className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-[#ef6f6c]" />
                )}
              </span>
              <span className={active ? "text-[#ffe0a0]" : "text-[#9fb3c8]"}>
                {short}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
