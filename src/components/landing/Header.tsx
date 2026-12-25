"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { DemoButton, LoginLink, SignupLink } from "@/components/landing/actions";
import { LandingThemeToggle } from "@/components/landing/LandingThemeToggle";
import { LogoLockup } from "@/components/ui/Logo";

const LINKS = [
  { href: "/#tinh-nang", label: "Tính năng" },
  { href: "/#cach-hoat-dong", label: "Cách hoạt động" },
  { href: "/#bang-gia", label: "Bảng giá" },
  { href: "/#faq", label: "FAQ" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="ld-header">
      <div className="ld-wrap ld-header-bar">
        <Link href="/" aria-label="PICORA, trang chủ" onClick={close}>
          <LogoLockup mono size={30} />
        </Link>
        <nav className="ld-nav" aria-label="Chính">
          <Link href="/">Trang chủ</Link>
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ld-header-actions">
          <LandingThemeToggle />
          <LoginLink className="ld-btn ld-btn-ghost ld-login">Đăng nhập</LoginLink>
          <SignupLink className="ld-btn ld-btn-primary" source="header">
            Dùng thử miễn phí
          </SignupLink>
          <button type="button" className="ld-menu" aria-expanded={open} aria-controls="ld-drawer" onClick={() => setOpen((value) => !value)}>
            {open ? <X size={18} /> : <Menu size={18} />}
            <span className="ld-sr">{open ? "Đóng menu" : "Mở menu"}</span>
          </button>
        </div>
      </div>
      <div id="ld-drawer" className={open ? "ld-drawer is-open" : "ld-drawer"}>
        <Link href="/" onClick={close}>Trang chủ</Link>
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} onClick={close}>
            {link.label}
          </Link>
        ))}
        <LoginLink className="">Đăng nhập</LoginLink>
        <SignupLink className="" source="menu">Dùng thử miễn phí</SignupLink>
        <DemoButton className="">Xem bản demo</DemoButton>
      </div>
    </header>
  );
}
