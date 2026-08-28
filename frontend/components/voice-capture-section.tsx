"use client"

import { motion } from "framer-motion"
import { Mic, MicOff, Volume2, CheckCircle2, AlertCircle } from "lucide-react"
import { useState, useEffect } from "react"

export function VoiceCaptureLanding() {
  const [isListening, setIsListening] = useState(false)
  const [audioLevel, setAudioLevel] = useState(0)

  useEffect(() => {
    if (!isListening) return

    const interval = setInterval(() => {
      setAudioLevel(Math.random() * 100)
    }, 100)

    return () => clearInterval(interval)
  }, [isListening])

  return (
    <section className="relative min-h-screen bg-black overflow-hidden py-20 px-4">
      {/* Background elements */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-teal-600/15 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 container mx-auto max-w-6xl">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Speak. <span className="text-cyan-400">GENIE listens.</span>
          </h2>
          <p className="text-xl text-cyan-200/70 max-w-3xl mx-auto">
            Revolutionary voice interface for hands-free software installation. Just speak what you need, and let AI handle the rest.
          </p>
        </motion.div>

        {/* Main Voice UI Demo */}
        <motion.div
          className="mt-16 mb-20"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
        >
          <div className="relative bg-gradient-to-br from-cyan-500/10 via-black to-teal-600/5 rounded-3xl border border-cyan-500/30 p-12 md:p-16">
            {/* Animated border glow */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-cyan-500/0 via-cyan-500/20 to-cyan-500/0 blur-xl -z-10 animate-pulse" />

            <div className="flex flex-col items-center justify-center gap-12">
              {/* Waveform visualization */}
              <div className="flex items-end justify-center gap-2 h-32">
                {Array.from({ length: 20 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-1 bg-gradient-to-t from-cyan-400 to-cyan-200 rounded-full"
                    animate={{
                      height: isListening ? [20, Math.random() * 120 + 20, 20] : 20,
                    }}
                    transition={{
                      duration: 0.5,
                      delay: i * 0.02,
                      repeat: isListening ? Number.POSITIVE_INFINITY : 0,
                    }}
                  />
                ))}
              </div>

              {/* Central microphone button */}
              <motion.button
                className={`relative w-32 h-32 rounded-full flex items-center justify-center font-bold text-2xl transition-all duration-300 ${
                  isListening
                    ? "bg-gradient-to-br from-cyan-500 to-cyan-600 text-black shadow-2xl shadow-cyan-500/50"
                    : "bg-gradient-to-br from-cyan-600 to-teal-600 text-white shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50"
                }`}
                onClick={() => setIsListening(!isListening)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {isListening ? (
                  <Volume2 className="w-12 h-12 animate-pulse" />
                ) : (
                  <Mic className="w-12 h-12" />
                )}

                {/* Pulse rings when listening */}
                {isListening && (
                  <>
                    <motion.div
                      className="absolute inset-0 rounded-full border-2 border-cyan-400"
                      animate={{ scale: [1, 1.4], opacity: [1, 0] }}
                      transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
                    />
                    <motion.div
                      className="absolute inset-0 rounded-full border-2 border-cyan-300"
                      animate={{ scale: [1, 1.6], opacity: [1, 0] }}
                      transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY, delay: 0.3 }}
                    />
                  </>
                )}
              </motion.button>

              {/* Status text */}
              <motion.div
                className="text-center"
                key={isListening ? "listening" : "idle"}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <p className="text-2xl font-semibold text-white mb-2">
                  {isListening ? "Listening..." : "Ready to Listen"}
                </p>
                <p className="text-cyan-300/70">
                  {isListening
                    ? "Tap again to stop or just keep talking"
                    : "Tap the microphone to start"}
                </p>
              </motion.div>

              {/* Recognized text display */}
              <motion.div
                className="w-full bg-black/40 border border-cyan-500/30 rounded-2xl p-6 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <p className="text-sm text-cyan-300/60 mb-2">RECOGNIZED COMMAND:</p>
                <p className="text-lg text-cyan-300 font-mono">
                  {isListening ? "install python-3.11..." : "No command recognized yet"}
                </p>
              </motion.div>

              {/* Quick actions */}
              <div className="flex flex-col sm:flex-row gap-4 w-full">
                <motion.button
                  className="flex-1 px-6 py-3 rounded-xl bg-cyan-600/20 border border-cyan-500/50 text-cyan-300 hover:bg-cyan-600/30 transition-all duration-300 font-semibold flex items-center justify-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <CheckCircle2 className="w-5 h-5" />
                  Confirm & Execute
                </motion.button>
                <motion.button
                  className="flex-1 px-6 py-3 rounded-xl bg-red-600/20 border border-red-500/50 text-red-300 hover:bg-red-600/30 transition-all duration-300 font-semibold flex items-center justify-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <AlertCircle className="w-5 h-5" />
                  Clear & Retry
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          className="grid md:grid-cols-3 gap-6 mb-20"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
        >
          {[
            {
              icon: "🎤",
              title: "Natural Language",
              description: "Speak commands in plain English. GENIE understands context and intent.",
            },
            {
              icon: "⚡",
              title: "Real-time Processing",
              description: "Instant voice recognition with <100ms latency for seamless interaction.",
            },
            {
              icon: "🧠",
              title: "AI Learning",
              description: "Learns your voice patterns and preferences for better accuracy over time.",
            },
          ].map((feature, index) => (
            <motion.div
              key={index}
              className="p-6 rounded-2xl bg-gradient-to-br from-cyan-500/10 to-teal-600/5 border border-cyan-500/20 hover:border-cyan-500/50 transition-all duration-300"
              whileHover={{ y: -5, borderColor: "rgba(34, 211, 238, 0.5)" }}
            >
              <div className="text-4xl mb-3">{feature.icon}</div>
              <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
              <p className="text-cyan-200/70">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Use Cases */}
        <motion.div
          className="bg-gradient-to-r from-cyan-500/10 via-black to-teal-600/10 rounded-3xl border border-cyan-500/20 p-12 mb-20"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
        >
          <h3 className="text-3xl font-bold text-white mb-8">Perfect For</h3>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { emoji: "👨‍💻", text: "Developers managing multiple environments" },
              { emoji: "🏗️", text: "DevOps teams automating deployments" },
              { emoji: "📱", text: "Remote workers with hands-free needs" },
              { emoji: "🎓", text: "Teams building voice-first workflows" },
            ].map((useCase, index) => (
              <motion.div
                key={index}
                className="flex items-center gap-4 p-4 rounded-xl bg-black/30 border border-cyan-500/10 hover:border-cyan-500/30 transition-all duration-300"
                whileHover={{ x: 5 }}
              >
                <span className="text-3xl">{useCase.emoji}</span>
                <span className="text-cyan-200 font-medium">{useCase.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <motion.button
            className="px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-600 to-cyan-500 text-black font-bold text-lg shadow-lg shadow-cyan-500/50 hover:shadow-cyan-500/70 transition-all duration-300"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Try Voice Control Now →
          </motion.button>
          <p className="text-cyan-300/60 mt-4">No setup required • Instant activation</p>
        </motion.div>
      </div>
    </section>
  )
}
