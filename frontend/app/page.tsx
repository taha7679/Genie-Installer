"use client"

import { useState } from "react"
import Link from "next/link"
import { HeroSection } from "@/components/hero-section"
import { AnimatedFeaturesSection } from "@/components/animated-features-section"
import { VoiceCaptureLanding } from "@/components/voice-capture-section"
import { PricingSection } from "@/components/pricing-section"
import { FAQSection } from "@/components/faq-section"
// import { AboutSection } from "@/components/about-section"
import { Button } from "@/components/ui/button"

type Tab = "home" | "features" | "voice" | "pricing" | "faq"

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<Tab>("home")

  const tabs: { id: Tab; label: string }[] = [
    { id: "home", label: "Home" },
    { id: "features", label: "Capabilities" },
    { id: "voice", label: "Voice UI" },
    { id: "pricing", label: "Pricing" },
    { id: "faq", label: "FAQ" },
    // { id: "about", label: "About" },
  ]

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="border-b border-cyan-500/20 bg-black/40 backdrop-blur-sm">
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-cyan-400 tracking-wider">◆ GENIE</h1>
            <p className="text-cyan-300/60 text-xs">AI-Powered Installation</p>
          </div>

          <Link href="/installer">
            <Button size="sm" className="bg-cyan-600 hover:bg-cyan-500 text-black font-semibold shadow-lg shadow-cyan-500/50">
              Launch Console
            </Button>
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex gap-0 px-6 border-t border-cyan-500/10">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-medium transition-all duration-200 border-b-2 ${
                activeTab === tab.id
                  ? "border-cyan-400 text-cyan-400 bg-cyan-500/5"
                  : "border-transparent text-cyan-300/70 hover:text-cyan-300 hover:bg-cyan-500/5"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "home" && (
          <div className="space-y-0">
            <HeroSection />
          </div>
        )}

        {activeTab === "features" && (
          <div className="p-8">
            <AnimatedFeaturesSection />
          </div>
        )}

        {activeTab === "voice" && (
          <div className="p-8">
            <VoiceCaptureLanding />
          </div>
        )}

        {activeTab === "pricing" && (
          <div className="p-8">
            <PricingSection />
          </div>
        )}

        {activeTab === "faq" && (
          <div className="p-8">
            <FAQSection />
          </div>
        )}

        {/* {activeTab === "about" && (
          <div className="p-8">
            <AboutSection />
          </div>
        )} */}
      </div>

      {/* Footer */}
      <div className="border-t border-cyan-500/20 bg-black/40 p-4 text-center text-cyan-300/60 text-sm">
        <p>GENIE AI Core • Autonomous Software Installation Engine</p>
      </div>
    </div>
  )
}
