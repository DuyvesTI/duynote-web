"use client";

import { useEffect } from "react";

export function ScrollRevealObserver() {
  useEffect(() => {
    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]")
    );
    if (nodes.length === 0) return;

    const revealInViewport = () => {
      const vh = window.innerHeight || 800;
      nodes.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh + 80 && rect.bottom > -80) {
          el.classList.add("is-visible");
        }
      });
    };

    if (
      typeof window === "undefined" ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      nodes.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -10px 0px" }
    );

    nodes.forEach((el) => observer.observe(el));

    const handleHashChange = () => {
      window.setTimeout(revealInViewport, 120);
    };

    window.addEventListener("hashchange", handleHashChange);
    revealInViewport();

    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  return null;
}
