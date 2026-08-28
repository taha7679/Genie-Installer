"use client"

import { motion } from "framer-motion"
import { useState } from "react"
import { ChevronDown } from "lucide-react"

const faqs = [
  {
    question: "What is GENIE AI Core?",
    answer:
      "GENIE AI Core is an autonomous AI-powered software installation system that combines voice control and manual commands. It uses advanced speech recognition, real-time WebSocket tracking, and intelligent command parsing to execute software installations with unprecedented ease and precision.",
  },
  {
    question: "How does voice control work?",
    answer:
      "Simply speak what you want to install (e.g., 'install Python 3.11'). GENIE uses AI to understand natural language, extract the software name, and confirm with you before executing. The system learns from your voice patterns and preferences over time.",
  },
  {
    question: "Can I use GENIE offline?",
    answer:
      "GENIE requires a connection to the backend engine service. For most use cases, this means having access to your local or cloud-based GENIE Engine instance (running on port 8000). Enterprise deployments can be configured for on-premise deployment.",
  },
  {
    question: "What software can GENIE install?",
    answer:
      "GENIE can install any software supported by your backend engine. This typically includes programming languages, development tools, utilities, and applications. The engine handles dependency resolution, version management, and installation verification automatically.",
  },
  {
    question: "Is my data secure with GENIE?",
    answer:
      "Yes. GENIE uses encrypted WebSocket connections for real-time communication, voice data is processed locally when possible, and all installation logs are securely stored. Enterprise plans include additional security options and compliance certifications.",
  },
  {
    question: "Can I track installation progress?",
    answer:
      "Absolutely. GENIE provides real-time installation tracking with progress bars, live log streaming, and phase indicators. The WebSocket connection ensures you see updates as they happen, and all logs are saved for future reference.",
  },
  {
    question: "What happens if an installation fails?",
    answer:
      "GENIE displays detailed error messages and installation logs. You can retry, cancel, or modify commands. The system includes automatic session recovery and can resume interrupted installations on supported software.",
  },
  {
    question: "Can multiple people use GENIE simultaneously?",
    answer:
      "Yes! Team Pro and Enterprise plans support unlimited concurrent installations with multi-session handling. Each session is isolated and tracked independently with full audit logs for compliance.",
  },
]

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <section id="faq" className="py-20 px-4 bg-background">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-16">
          <motion.h2
            className="text-4xl font-bold text-white mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            Frequently Asked Questions
          </motion.h2>
          <motion.p
            className="text-xl text-cyan-300/70 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            Everything you need to know about GENIE AI Core. Have more questions? Contact our team.
          </motion.p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              className="border border-cyan-500/20 rounded-lg bg-cyan-500/5 backdrop-blur-sm hover:border-cyan-500/40 transition-all duration-300"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <button
                className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-cyan-500/10 transition-colors rounded-lg"
                onClick={() => toggleFAQ(index)}
              >
                <span className="text-lg font-medium text-white pr-4">{faq.question}</span>
                <ChevronDown
                  className={`h-5 w-5 text-cyan-400/70 transition-transform flex-shrink-0 ${
                    openIndex === index ? "rotate-180" : ""
                  }`}
                />
              </button>

              <motion.div
                initial={false}
                animate={{
                  height: openIndex === index ? "auto" : 0,
                  opacity: openIndex === index ? 1 : 0,
                }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="px-6 pb-4">
                  <p className="text-cyan-100/80 leading-relaxed">{faq.answer}</p>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
        >
          
          
        </motion.div>
      </div>
    </section>
  )
}
