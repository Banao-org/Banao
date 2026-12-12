"use client";

import React, { useState } from "react";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "How We Think", href: "#think" },
  { label: "Services", href: "#services" },
  { label: "Work", href: "#work" },
  { label: "Why Banao!", href: "#why-banao" },
  { label: "Process", href: "#process" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-4 left-0 right-0 z-40 px-4 sm:px-6 lg:px-10">
      <nav className="mx-auto flex max-w-7xl items-center justify-between rounded-full border-2 border-[#1A2C30]/15 bg-[#F3ECE1]/90 px-5 py-3 backdrop-blur-md">
        <a
          href="#"
          className="flex items-center transition-transform hover:scale-105"
        >
          <img
            src="/logo.png"
            alt="Banao! & Co."
            className="h-9 w-auto object-contain"
          />
        </a>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-mono text-xs uppercase tracking-widest text-[#1A2C30]/80 transition-colors hover:text-[#B5185F]"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden md:block">
          <a
            href="#contact"
            className="rounded-full bg-[#D0E86E] px-5 py-2 font-display text-xs font-bold uppercase tracking-wider text-[#1A2C30] transition-transform hover:-translate-y-0.5"
          >
            Let&apos;s Talk
          </a>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          aria-label="Toggle menu"
          onClick={() => setOpen((prev) => !prev)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#1A2C30]/20 text-[#1A2C30] md:hidden"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </nav>

      {/* Mobile Dropdown */}
      {open && (
        <div className="mx-auto mt-2 max-w-7xl rounded-3xl border-2 border-[#1A2C30]/15 bg-[#F3ECE1] p-6 md:hidden">
          <div className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="font-display text-lg font-bold text-[#1A2C30] hover:text-[#B5185F]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex justify-center rounded-full bg-[#D0E86E] px-5 py-3 font-display text-sm font-bold uppercase text-[#1A2C30]"
            >
              Let&apos;s Talk
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
