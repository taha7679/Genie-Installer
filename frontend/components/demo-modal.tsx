'use client'

import { useState } from 'react'
import { Button } from './ui/button'
import { X, ArrowLeft } from 'lucide-react'

export function DemoModal() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button 
        size="lg" 
        variant="outline" 
        className="border-cyan-500 text-cyan-400 hover:bg-cyan-500/10 bg-transparent hover:border-cyan-400"
        onClick={() => setIsOpen(true)}
      >
        Watch Demo
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-4xl bg-black border border-cyan-500/40 rounded-lg overflow-hidden">
            {/* Header with back button */}
            <div className="flex items-center justify-between p-4 border-b border-cyan-500/20 bg-black/60">
              <button
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-black rounded-lg transition-all font-semibold"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Home
              </button>
              <h3 className="text-cyan-400 font-semibold">GENIE Installer Demo</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 bg-black/50 hover:bg-cyan-500/20 border border-cyan-500/40 rounded-lg transition-all"
              >
                <X className="w-6 h-6 text-cyan-400" />
              </button>
            </div>

            {/* Video container */}
            <div className="w-full bg-black" style={{ height: '500px' }}>
              <iframe
                className="w-full h-full"
                src="https://youtube.com/shorts/MpnPqtVu0X4?si=wxp1pRP5sU71LK_v"
                title="GENIE AI Core Demo"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen={false}
                style={{ border: 'none' }}
              />
            </div>

            {/* Info footer */}
            <div className="p-4 border-t border-cyan-500/20 bg-black/40">
              <p className="text-cyan-100/70 text-sm">
                To add your own demo video, update the video URL in /components/demo-modal.tsx
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
