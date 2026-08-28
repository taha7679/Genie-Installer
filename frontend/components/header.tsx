"use client"

import { useState, useEffect } from "react"
import { LeLoLogo } from "./lelo-logo"
import { Button } from "./ui/button"

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY

      setIsScrolled(currentScrollY > 50)

      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false)
      } else {
        setIsVisible(true)
      }

      setLastScrollY(currentScrollY)
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [lastScrollY])

  return (
    <header
      className={`
        fixed top-4 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300 ease-in-out
        ${isVisible ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"}
      `}
    >
      <div
        className={`
          flex items-center justify-center gap-4 px-4 py-2 rounded-2xl border transition-all duration-300
          ${
            isScrolled
              ? "bg-background/90 backdrop-blur-xl border-cyan-500/40 shadow-2xl shadow-cyan-500/20"
              : "bg-background/95 backdrop-blur-lg border-cyan-500/30 shadow-lg shadow-cyan-500/10"
          }
        `}
      >
        <div className="transform transition-transform duration-200 hover:scale-105">
          <h1 className="text-sm font-bold text-cyan-400 tracking-wider">◆ GENIE</h1>
        </div>

        <nav className="hidden md:flex items-center gap-4">
          <a
            href="#features"
            className="relative text-foreground/80 hover:text-cyan-400 transition-all duration-300 group px-2 py-0.5 text-sm rounded-lg hover:bg-cyan-500/10"
          >
            Capabilities
            <span className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-cyan-400 transition-all duration-200 group-hover:w-4"></span>
          </a>
          <a
            href="#pricing"
            className="relative text-foreground/80 hover:text-cyan-400 transition-all duration-300 group px-2 py-0.5 text-sm rounded-lg hover:bg-cyan-500/10"
          >
            Pricing
            <span className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-cyan-400 transition-all duration-200 group-hover:w-4"></span>
          </a>
          <a
            href="#faq"
            className="relative text-foreground/80 hover:text-cyan-400 transition-all duration-300 group px-2 py-0.5 text-sm rounded-lg hover:bg-cyan-500/10"
          >
            FAQ
          </a>
          <a
            href="#demo"
            className="relative text-foreground/80 hover:text-cyan-400 transition-all duration-300 group px-2 py-0.5 text-sm rounded-lg hover:bg-cyan-500/10"
          >
            Demo
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-foreground/80 hover:text-cyan-400 hover:bg-cyan-500/10 transition-all duration-200 rounded-xl border-cyan-500/30 hover:border-cyan-400 text-xs px-2"
          >
            Sign In
          </Button>
          <Button
            size="sm"
            className="bg-cyan-600 hover:bg-cyan-500 text-black transform transition-all duration-200 hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/50 rounded-xl font-semibold text-xs px-3"
          >
            Launch App
          </Button>
        </div>
      </div>
    </header>
  )
}
