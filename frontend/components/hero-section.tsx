import Link from "next/link"
import { Button } from "./ui/button"
import { ArrowRight } from "lucide-react"
import { ParticleTextEffect } from "./particle-text-effect"
import { DemoModal } from "./demo-modal"

export function HeroSection() {
  return (
    <section className="px-4 relative overflow-hidden min-h-full flex flex-col py-12">
      <div className="h-64 flex items-center justify-center flex-shrink-0">
        <ParticleTextEffect words={["GENIE", "AI CORE", "INSTALLER", "GENIE"]} />
      </div>

      <div className="flex-1 flex items-center justify-center">
        <div className="container mx-auto text-center relative z-10">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Link href="/installer">
                <Button size="lg" className="bg-cyan-500 hover:bg-cyan-400 text-black group font-semibold">
                  Launch Console
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <DemoModal />
            </div>

            <h2 className="text-3xl md:text-5xl font-bold text-white text-balance">
              Your <span className="text-cyan-400">AI-Powered</span> Software Installation <span className="text-cyan-400">Agent</span>
            </h2>
          </div>
        </div>
      </div>
    </section>
  )
}
