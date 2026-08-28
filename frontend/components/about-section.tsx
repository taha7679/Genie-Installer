~'use client'

import { motion } from 'framer-motion'

const developers = [
  {
    name: 'Lead Developer',
    role: 'Founder & Lead Developer',
    description: 'Full-stack engineer with expertise in AI integration and voice technology',
    image: '👨‍💻',
  },
  {
    name: 'Team Member 1',
    role: 'Backend Engineer',
    description: 'Specializes in WebSocket real-time communication and engine architecture',
    image: '⚙️',
  },
  {
    name: 'Team Member 2',
    role: 'Voice & AI Specialist',
    description: 'Expert in speech recognition and natural language processing',
    image: '🎤',
  },
  {
    name: 'Team Member 3',
    role: 'UI/UX Designer',
    description: 'Creates intuitive interfaces for complex installation workflows',
    image: '🎨',
  },
]

export function AboutSection() {
  return (
    <section className="w-full">
      <div className="space-y-12">
        {/* About Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="text-4xl font-bold text-white mb-4">About GENIE AI Core</h2>
          <p className="text-xl text-cyan-300/70 max-w-2xl mx-auto">
            Built by a dedicated team of engineers passionate about revolutionizing software installation through AI and voice control.
          </p>
        </motion.div>

        {/* Mission Statement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          viewport={{ once: true }}
          className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-8"
        >
          <h3 className="text-2xl font-bold text-cyan-400 mb-4">Our Mission</h3>
          <p className="text-cyan-100/80 leading-relaxed">
            GENIE AI Core is on a mission to transform software installation from a tedious, error-prone manual process into an intelligent, voice-activated experience. We believe installation should be as natural as conversation.
          </p>
        </motion.div>

        {/* Developer Team */}
        <div>
          <motion.h3
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-2xl font-bold text-white mb-8 text-center"
          >
            Meet Our Team
          </motion.h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {developers.map((dev, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                viewport={{ once: true }}
                className="bg-gradient-to-br from-cyan-500/10 to-cyan-500/5 border border-cyan-500/30 rounded-lg p-6 hover:border-cyan-400/50 transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className="text-5xl flex-shrink-0">{dev.image}</div>
                  <div className="flex-1">
                    <h4 className="text-lg font-bold text-cyan-400 mb-1">{dev.name}</h4>
                    <p className="text-cyan-300/80 text-sm font-semibold mb-2">{dev.role}</p>
                    <p className="text-cyan-100/70 text-sm">{dev.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Values Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-6 text-center">
            <div className="text-4xl mb-4">🚀</div>
            <h4 className="text-cyan-400 font-bold mb-2">Innovation</h4>
            <p className="text-cyan-100/70 text-sm">Pushing the boundaries of what's possible in software installation</p>
          </div>

          <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-6 text-center">
            <div className="text-4xl mb-4">🔒</div>
            <h4 className="text-cyan-400 font-bold mb-2">Security</h4>
            <p className="text-cyan-100/70 text-sm">Enterprise-grade protection for every installation session</p>
          </div>

          <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-6 text-center">
            <div className="text-4xl mb-4">💡</div>
            <h4 className="text-cyan-400 font-bold mb-2">User Experience</h4>
            <p className="text-cyan-100/70 text-sm">Intuitive interfaces that make installation effortless</p>
          </div>
        </motion.div>

        {/* Contact CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          viewport={{ once: true }}
          className="text-center bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-8"
        >
          <h3 className="text-2xl font-bold text-white mb-2">Want to Learn More?</h3>
          <p className="text-cyan-300/70 mb-6">
            Have questions about our team or want to collaborate? Get in touch with us!
          </p>
          <a
            href="mailto:hello@genie-ai.com"
            className="inline-block px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-black font-semibold rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/50"
          >
            Contact Us
          </a>
        </motion.div>
      </div>
    </section>
  )
}
