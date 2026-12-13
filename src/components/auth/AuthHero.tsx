import { LogoLockup } from "@/components/ui/Logo";

export const HERO = "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?auto=format&fit=crop&w=1800&q=80";
export const PLATFORM_SLOGAN = "Your Photos. Your Memories.";

export function AuthHero({ title }: { title: string }) {
  return (
    <section className="relative hidden min-h-screen lg:block">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={HERO} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/35 dark:from-[#0a0812]/92 dark:via-[#16141c]/65 dark:to-[#1a1824]/50" />
      <div className="relative flex h-full flex-col justify-between p-10">
        <LogoLockup tone="dark" size={40} />
        <div className="max-w-md">
          <p className="text-4xl font-semibold leading-tight tracking-tight text-white dark:text-[#f3f1f8]">{title}</p>
          <p className="mt-4 text-sm text-white/75 dark:text-[var(--brand-accent)]">{PLATFORM_SLOGAN}</p>
        </div>
      </div>
    </section>
  );
}
