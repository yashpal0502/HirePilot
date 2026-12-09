import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { BriefcaseBusiness, Menu, X, ArrowUpRight } from "lucide-react";

const navLinks = [
  { name: "Home", href: "#home" },
  { name: "Features", href: "#features" },
  { name: "How It Works", href: "#how-it-works" },
  { name: "About", href: "#about" },
];

const sectionIds = navLinks.map((l) => l.href.slice(1));

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2";

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState(sectionIds[0]);
  const [hovered, setHovered] = useState(null);

  const reduceMotion = useReducedMotion();
  const pill = reduceMotion
    ? { duration: 0 }
    : { type: "spring", stiffness: 500, damping: 38 };

  // Reading progress line along the bottom edge of the bar
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  // Float + shrink the bar after the page starts scrolling
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      if (window.scrollY < 80) setActive(sectionIds[0]);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the link for the section currently in view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // Mobile menu: Escape closes, body scroll locks, resizing to desktop resets
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e) => e.key === "Escape" && setMobileMenuOpen(false);
    const onResize = () => window.innerWidth >= 768 && setMobileMenuOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [mobileMenuOpen]);

  const solid = scrolled || mobileMenuOpen;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6">
      {/* Dim the page behind the mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 -z-10 bg-slate-900/20 backdrop-blur-sm md:hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <nav
        aria-label="Main"
        className={`relative mx-auto flex items-center justify-between rounded-2xl border transition-all duration-300 ease-out md:grid md:grid-cols-[1fr_auto_1fr] ${
          solid
            ? "h-16 max-w-5xl border-slate-200/80 bg-white/85 px-3 shadow-lg shadow-slate-900/5 backdrop-blur-xl sm:px-4"
            : "h-20 max-w-7xl border-transparent bg-transparent px-2 lg:px-4"
        }`}
      >
        {/* Logo */}
        <Link
          to="/"
          className={`group flex items-center gap-2.5 justify-self-start rounded-xl ${focusRing}`}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-300/50 ring-1 ring-inset ring-white/20 transition-transform duration-300 group-hover:-rotate-6">
            <BriefcaseBusiness size={21} />
          </div>

          <span className="text-xl font-bold tracking-tight text-slate-900">
            Hire
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Pilot
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <ul
          className="hidden items-center gap-1 md:flex"
          onMouseLeave={() => setHovered(null)}
        >
          {navLinks.map((link) => {
            const id = link.href.slice(1);
            const isActive = active === id;

            return (
              <li key={link.name} className="relative">
                <a
                  href={link.href}
                  aria-current={isActive ? "true" : undefined}
                  onMouseEnter={() => setHovered(id)}
                  onFocus={() => setHovered(id)}
                  onBlur={() => setHovered(null)}
                  className={`relative z-10 block rounded-lg px-4 py-2 text-sm font-medium transition-colors ${focusRing} ${
                    isActive
                      ? "text-indigo-700"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {link.name}
                </a>

                {hovered === id && (
                  <motion.span
                    layoutId="nav-hover"
                    transition={pill}
                    className="absolute inset-0 rounded-lg bg-slate-100"
                  />
                )}

                {isActive && (
                  <span className="pointer-events-none absolute inset-x-0 -bottom-1 z-10 flex justify-center">
                    <motion.span
                      layoutId="nav-active"
                      transition={pill}
                      className="h-0.5 w-5 rounded-full bg-indigo-600"
                    />
                  </span>
                )}
              </li>
            );
          })}
        </ul>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2 justify-self-end md:flex">
          <Link
            to="/login"
            className={`rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 ${focusRing}`}
          >
            Log in
          </Link>

          <Link
            to="/register"
            className={`group flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-300/50 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-300/70 ${focusRing}`}
          >
            Get started
            <ArrowUpRight
              size={16}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-menu"
          className={`flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 transition-colors hover:bg-slate-100 md:hidden ${focusRing}`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={mobileMenuOpen ? "close" : "open"}
              initial={{ opacity: 0, rotate: reduceMotion ? 0 : -90 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: reduceMotion ? 0 : 90 }}
              transition={{ duration: reduceMotion ? 0 : 0.15 }}
              className="flex"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </motion.span>
          </AnimatePresence>
        </button>

        {/* Scroll progress */}
        <div
          className={`pointer-events-none absolute inset-x-5 -bottom-px h-0.5 overflow-hidden rounded-full transition-opacity duration-300 ${
            scrolled ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden="true"
        >
          <motion.div
            style={{ scaleX: progress }}
            className="h-full origin-left bg-gradient-to-r from-indigo-500 to-violet-500"
          />
        </div>
      </nav>

      {/* Mobile navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: reduceMotion ? 0 : -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -8, scale: 0.98 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
            className="mx-auto mt-2 max-w-5xl origin-top overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-2 shadow-xl shadow-slate-900/10 md:hidden"
          >
            <ul className="flex flex-col">
              {navLinks.map((link) => {
                const isActive = active === link.href.slice(1);
                return (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={isActive ? "true" : undefined}
                      className={`flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium transition-colors ${focusRing} ${
                        isActive
                          ? "bg-indigo-50 text-indigo-700"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {link.name}
                      {isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>

            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 p-2 pt-3">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className={`rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 ${focusRing}`}
              >
                Log in
              </Link>

              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className={`rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-center text-sm font-semibold text-white shadow-md shadow-indigo-300/50 ${focusRing}`}
              >
                Get started
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
