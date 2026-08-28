'use client'

import React from "react"
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Send, Copy, Check, ArrowLeft, Volume2, Pause, Play, X, Keyboard } from 'lucide-react'
import { IconCloud } from '@/components/ui/icon-cloud-premium'

import { tempDir, join } from '@tauri-apps/api/path'
import { writeFile } from '@tauri-apps/plugin-fs'

import { invoke } from '@tauri-apps/api/core'




// API DMZ LAYER (ONLY BACKEND ACCESS POINT)
import {
  startInstall,
  cancelInstall,
  resumeInstall,
  connectStatus,
  healthCheck
} from "@/lib/genieBridge";

const ICON_IMAGES = [
  'https://cdn.simpleicons.org/python/python',
  'https://cdn.simpleicons.org/nodedotjs/nodedotjs',
  'https://cdn.simpleicons.org/docker/docker',
  'https://cdn.simpleicons.org/git/git',
  'https://cdn.simpleicons.org/visualstudiocode/visualstudiocode',
  'https://cdn.simpleicons.org/java/java',
  'https://cdn.simpleicons.org/rust/rust',
  'https://cdn.simpleicons.org/go/go',
  'https://cdn.simpleicons.org/postgresql/postgresql',
  'https://cdn.simpleicons.org/mongodb/mongodb',
  'https://cdn.simpleicons.org/redis/redis',
  'https://cdn.simpleicons.org/kubernetes/kubernetes',
  'https://cdn.simpleicons.org/vlc/vlc',
  'https://cdn.simpleicons.org/react/react',
  'https://cdn.simpleicons.org/nextdotjs/nextdotjs',
  'https://cdn.simpleicons.org/typescript/typescript',
  'https://cdn.simpleicons.org/nginx/nginx',
  'https://cdn.simpleicons.org/apache/apache',
  'https://cdn.simpleicons.org/mysql/mysql',
  'https://cdn.simpleicons.org/firebase/firebase',
  'https://cdn.simpleicons.org/graphql/graphql',
  'https://cdn.simpleicons.org/elasticsearch/elasticsearch',
  'https://cdn.simpleicons.org/jenkins/jenkins',
  'https://cdn.simpleicons.org/github/github',
  'https://cdn.simpleicons.org/gitlab/gitlab',
  'https://cdn.simpleicons.org/bitbucket/bitbucket',
  'https://cdn.simpleicons.org/terraform/terraform',
  'https://cdn.simpleicons.org/ansible/ansible',
  'https://cdn.simpleicons.org/ubuntu/ubuntu',
  'https://cdn.simpleicons.org/linux/linux',
  'https://cdn.simpleicons.org/curl/curl',
  'https://cdn.simpleicons.org/openssl/openssl',
  'https://cdn.simpleicons.org/npm/npm',
  'https://cdn.simpleicons.org/yarn/yarn',
  'https://cdn.simpleicons.org/webpack/webpack',
  'https://cdn.simpleicons.org/babel/babel',
  'https://cdn.simpleicons.org/sqlite/sqlite',
  'https://cdn.simpleicons.org/mariadb/mariadb',
  'https://cdn.simpleicons.org/cassandra/cassandra',
  'https://cdn.simpleicons.org/apachekafka/apachekafka',
  'https://cdn.simpleicons.org/rabbitmq/rabbitmq',
  'https://cdn.simpleicons.org/cmake/cmake',
  'https://cdn.simpleicons.org/subversion/subversion',
  'https://cdn.simpleicons.org/mercurial/mercurial',
  'https://cdn.simpleicons.org/groovy/groovy',
  'https://cdn.simpleicons.org/scala/scala',
  'https://cdn.simpleicons.org/kotlin/kotlin',
  'https://cdn.simpleicons.org/swift/swift',
  'https://cdn.simpleicons.org/csharp/csharp',
  'https://cdn.simpleicons.org/dotnet/dotnet',
  'https://cdn.simpleicons.org/lua/lua',
  'https://cdn.simpleicons.org/perl/perl',
  'https://cdn.simpleicons.org/php/php',
  'https://cdn.simpleicons.org/ruby/ruby',
  'https://cdn.simpleicons.org/erlang/erlang',
  'https://cdn.simpleicons.org/haskell/haskell',
  'https://cdn.simpleicons.org/clojure/clojure',
  'https://cdn.simpleicons.org/elixir/elixir',
  'https://cdn.simpleicons.org/flutter/flutter',
  'https://cdn.simpleicons.org/angular/angular',
  'https://cdn.simpleicons.org/vue/vue',
  'https://cdn.simpleicons.org/svelte/svelte',
  'https://cdn.simpleicons.org/tailwindcss/tailwindcss',
  'https://cdn.simpleicons.org/bootstrap/bootstrap',
  'https://cdn.simpleicons.org/amazonaws/amazonaws',
  'https://cdn.simpleicons.org/googlecloud/googlecloud',
  'https://cdn.simpleicons.org/microsoftazure/microsoftazure',
  'https://cdn.simpleicons.org/digitalocean/digitalocean',
  'https://cdn.simpleicons.org/vagrant/vagrant',
  'https://cdn.simpleicons.org/packer/packer',
  'https://cdn.simpleicons.org/prometheus/prometheus',
  'https://cdn.simpleicons.org/grafana/grafana',
  'https://cdn.simpleicons.org/datadog/datadog',
  'https://cdn.simpleicons.org/newrelic/newrelic',
  'https://cdn.simpleicons.org/slack/slack',
  'https://cdn.simpleicons.org/discord/discord',
  'https://cdn.simpleicons.org/zoom/zoom',
  'https://cdn.simpleicons.org/figma/figma',
  'https://cdn.simpleicons.org/notion/notion',
  'https://cdn.simpleicons.org/jira/jira',
  'https://cdn.simpleicons.org/confluence/confluence',
]

const SOFTWARE_NAMES = [
  'Python', 'Node.js', 'Docker', 'Git', 'VSCode', 'Java', 'Rust', 'Go',
  'PostgreSQL', 'MongoDB', 'Redis', 'Kubernetes', 'VLC', 'React', 'Next.js',
  'TypeScript', 'Nginx', 'Apache', 'MySQL', 'Firebase', 'GraphQL',
  'Elasticsearch', 'Jenkins', 'GitHub', 'GitLab', 'Bitbucket',
  'Terraform', 'Ansible', 'Ubuntu', 'Linux', 'Curl', 'OpenSSL',
  'NPM', 'Yarn', 'Webpack', 'Babel', 'SQLite', 'MariaDB',
  'Cassandra', 'Kafka', 'RabbitMQ', 'CMake', 'Subversion',
  'Mercurial', 'Groovy', 'Scala', 'Kotlin', 'Swift', 'C#', '.NET'
]

type InstallStatus =
  | 'idle'
  | 'listening'
  | 'processing'
  | 'installing'
  | 'paused'
  | 'complete'
  | 'error'

interface PopIcon {
  id: string
  iconUrl: string
  x: number
  y: number
}


export default function InstallerPage() {
  const lastSpokenPhraseRef = useRef<string>("")
  const [isListening, setIsListening] = useState(false)
  const [command, setCommand] = useState('')
  const [progress, setProgress] = useState(0)
  const [recognizedText, setRecognizedText] = useState('')
  // engine health state
  const [engineHealth, setEngineHealth] = useState<any>(null)
  

  // engine health snapshot
  const [healthInfo, setHealthInfo] = useState<{
    engine: string
    uptime_seconds: number
    active_jobs: number
    memory: string
    database: string
  } | null>(null)

  const [installLog, setInstallLog] = useState<
    Array<{
      time: string
      message: string
      type: 'info' | 'voice' | 'success' | 'error' | 'warning'
    }>
  >([
    { time: new Date().toLocaleTimeString(), message: 'GENIE Autonomous Installer initialized', type: 'info' },
    { time: new Date().toLocaleTimeString(), message: 'Voice recognition ready. Click microphone to start', type: 'info' },
  ])

  const [copied, setCopied] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [status, setStatus] = useState<InstallStatus>('idle')
  // hydration guard
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // const [currentInstall, setCurrentInstall] = useState<string>('')
  const [currentInstall, setCurrentInstall] = useState<string | null>(null)

  const [installDuration, setInstallDuration] = useState(0)
  const [popIcons, setPopIcons] = useState<PopIcon[]>([])

  // ADD — ENGINE CONTROL PLANE
  const sessionRef = useRef<string | null>(null)
  const disconnectRef = useRef<null | (() => void)>(null)
  const healthIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // const recognitionRef = useRef<any>(null)
  const logEndRef = useRef<HTMLDivElement>(null)
  const animationCloudRef = useRef<HTMLDivElement>(null)
  // //Voice Button Controller (UI ONLY, NOT IN genieBridge)
  // const handleVoiceClick = () => {
  //   if (!recognitionRef.current) return

  //   if (isListening) {
  //     recognitionRef.current.stop()
  //     return
  //   }

  //   try {
  //     setIsListening(true)
  //     setRecognizedText('')
  //     recognitionRef.current.start()
  //   } catch (err) {
  //     addLog('Voice engine busy. Try again.', 'warning')
  //     setIsListening(false)
  //   }
  // }
  // Voice button now directly triggers Whisper
  const handleVoiceClick = () => {
    startVoiceInput()
  }


  const addLog = (
    message: string,
    type: 'info' | 'voice' | 'success' | 'error' | 'warning' = 'info'
  ) => {
    setInstallLog((prev) => [
      ...prev,
      { time: new Date().toLocaleTimeString(), message, type }
    ])
  }
  
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [installLog])
  // BACKEND HEALTH MONITOR 
  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch("http://localhost:8000/health")

        // handle backend not OK
        if (!res.ok) {
          throw new Error("Health endpoint returned non-200")
        }

        const data = await res.json()

        // 🧪 verify payload (REMOVE LATER)
        console.debug("[HEALTH PAYLOAD]", data)

        // ✅ minimal shape guard
        if (!data || typeof data.engine !== "string") {
          throw new Error("Invalid health payload")
        }

        setEngineHealth(data)
      } catch (err) {
        console.error("[HEALTH ERROR]", err)
        addLog("ENGINE OFFLINE — Backend Unreachable", "warning")
        // setStatus("error")
      }
    }

    checkHealth() // initial call
    healthIntervalRef.current = setInterval(checkHealth, 5000)

    return () => {
      if (healthIntervalRef.current) {
        clearInterval(healthIntervalRef.current)
      }
    }
  }, [])
  

  // ===========================================================================
  // 1. ROBUST WAV GENERATOR (Downsamples ANY mic to 16kHz)
  // ===========================================================================
  function writeWav(samples: Float32Array, originalSampleRate: number): Blob {
    const targetRate = 16000
    const compression = originalSampleRate / targetRate
    const resampledLength = Math.floor(samples.length / compression)
    const resampled = new Int16Array(resampledLength)

    for (let i = 0; i < resampledLength; i++) {
      // Simple decimation (taking every Nth sample)
      const originalIndex = Math.floor(i * compression)
      
      // Clamp Float32 (-1.0 to 1.0) and convert to Int16
      let s = Math.max(-1, Math.min(1, samples[originalIndex]))
      resampled[i] = s < 0 ? s * 0x8000 : s * 0x7fff
    }

    const buffer = new ArrayBuffer(44 + resampled.length * 2)
    const view = new DataView(buffer)

    const writeString = (offset: number, s: string) => {
      for (let i = 0; i < s.length; i++) {
        view.setUint8(offset + i, s.charCodeAt(i))
      }
    }

    // RIFF Chunk
    writeString(0, 'RIFF')
    view.setUint32(4, 36 + resampled.length * 2, true)
    writeString(8, 'WAVE')
    
    // fmt Chunk
    writeString(12, 'fmt ')
    view.setUint32(16, 16, true)          // Subchunk1Size
    view.setUint16(20, 1, true)           // AudioFormat (PCM)
    view.setUint16(22, 1, true)           // NumChannels (Mono)
    view.setUint32(24, targetRate, true)  // SampleRate (16000 - STRICT)
    view.setUint32(28, targetRate * 2, true) // ByteRate
    view.setUint16(32, 2, true)           // BlockAlign
    view.setUint16(34, 16, true)          // BitsPerSample

    // data Chunk
    writeString(36, 'data')
    view.setUint32(40, resampled.length * 2, true)

    // Write PCM Data
    const payload = new Uint8Array(buffer, 44)
    const pcmData = new Uint8Array(resampled.buffer)
    payload.set(pcmData)

    return new Blob([buffer], { type: 'audio/wav' })
  }

  // ===========================================================================
  // 1. FILE SAVER (This was missing!)
  // ===========================================================================
  async function saveWavTempFile(buffer: ArrayBuffer): Promise<string> {
    const dir = await tempDir()
    const path = await join(dir, `genie-voice-${Date.now()}.wav`)
    await writeFile(path, new Uint8Array(buffer))
    return path
  }

  
  // REPLACE the entire startVoiceInput function (approx lines 305-385)
 // REASON: Fixes race condition, adds missing error handling, prevents double-submit.

  const startVoiceInput = async () => {
    if (isListening || status === 'processing') {
      addLog('Voice engine busy...', 'warning')
      return
    }

    setIsListening(true)
    setStatus('listening') // Sync status with visual state
    addLog('Listening... Speak now', 'warning')

    let audioCtx: AudioContext | null = null
    let stream: MediaStream | null = null

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      
      // Standardize Sample Rate for Whisper (16kHz is native)
      audioCtx = new AudioContext()
      const source = audioCtx.createMediaStreamSource(stream)
      // Buffer size 4096 is safe for main thread
      const processor = audioCtx.createScriptProcessor(4096, 1, 1)

      const rawSamples: number[] = []

      processor.onaudioprocess = (e) => {
        const input = e.inputBuffer.getChannelData(0)
        for (let i = 0; i < input.length; i++) {
          rawSamples.push(input[i]) // Keep raw float data
        }
      }

      source.connect(processor)
      processor.connect(audioCtx.destination)

      setTimeout(async () => {
        // 1. HARD STOP AUDIO
        processor.disconnect()
        source.disconnect()
        stream.getTracks().forEach(t => t.stop())
        
        const capturedRate = audioCtx?.sampleRate || 48000
        if (audioCtx) await audioCtx.close()

        // 2. UI TRANSITION: Listening -> Processing
        setIsListening(false)
        setStatus('processing') // BLOCK USER INTERACTION
        if (rawSamples.length === 0) {
          addLog('Microphone captured silence.', 'error')
          setStatus('idle')
          return
        }

        try {
          const float32Samples = new Float32Array(rawSamples)
          const wavBlob = writeWav(float32Samples, capturedRate)
          
          const arrayBuffer = await wavBlob.arrayBuffer()
          const wavPath = await saveWavTempFile(arrayBuffer)

          addLog(`Analysing voice...`, 'info')
          
          // 4. INVOKE RUST
          const text = await invoke<string>('whisper_transcribe_wav', { wavPath })


          // 5. PROCESS RESULT
          if (text && text.trim()) {
            const clean = text.trim()
            addLog(`You said: "${clean}"`, 'voice')
            setCommand(clean) 
            
          // 6. AUTO-TRIGGER (Optional - keeping existing logic)
            handleCommandRecognized(clean)
          } else {
            addLog('Voice not recognized.', 'warning')
            speakResponse('I could not understand you.')
          }

        } catch (innerErr: any) {
          console.error("Voice Processing Error:", innerErr)
          const msg = innerErr?.toString() || ""
          if (msg.includes("No clear command") || msg.includes("Noise detected")) {
             addLog("Voice unclear. Try again.", "warning")
             speakResponse("Voice unclear. Please try again.")
          } else {
             addLog(`Voice Error: ${msg}`, 'error')
             speakResponse('Voice processing failed.')
          }
          // addLog(`Voice Error: ${innerErr?.toString()}`, 'error')
          
        } finally {
          // 7. ALWAYS RESET TO IDLE
          setStatus('idle')
        }
      }, 3000)

    } catch (err) {
      addLog('Microphone access failed', 'error')
      setIsListening(false)
      setStatus('idle')
      speakResponse('Microphone access failed.')
      if (audioCtx) await audioCtx.close()
    }
  }
  

  const handleCommandRecognized = (transcript: string) => {
    setStatus('processing')

    const foundSoftware = SOFTWARE_NAMES.find((soft) =>
      transcript.toLowerCase().includes(soft.toLowerCase())
    )

    if (foundSoftware) {
      respondAndInstall(foundSoftware)
    } else {
      // addLog(`Software not recognized. Try: ${SOFTWARE_NAMES.join(', ')}`, 'warning')
      speakResponse('Software not recognized. Please try again.')
      setStatus('idle')
    }
  }

  const respondAndInstall = (softwareName: string) => {
    const response = `Confirm install of ${softwareName}`
    speakResponse(response)
    addLog(`GENIE: ${response}`, 'info')
    setCommand(softwareName)
    // setCurrentInstall(softwareName)
  }

  const speakResponse = (text: string) => {
    // window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    window.speechSynthesis.speak(utterance)
  }
  
  // Speech router
  function speakPhase(raw: string) {
    
    const t = raw.toLowerCase()
    const name = currentInstall ?? "software"
    

    let phrase: string | null = null

    if (t.includes("resume")) phrase = `Resuming ${name} installation`
    else if (t.includes("cancel")) phrase = `Cancelling ${name} installation`
    else if (t.includes("download")) phrase = `Downloading ${name}`
    else if (t.includes("verify")) phrase = `Verifying ${name}`
    else if(t.includes('[phase 1] checking standard installers')) {
      phrase = `Phase one is Initiallized for ${name}`
    }
    else if (t.includes('not available via package manager')) {
      phrase = `${name} not found in package manager`
    }

    // Phase 2
    else if (t.includes('[phase 2] advanced installation engaged')) {
      phrase = `Switching to advanced installation mode for ${name}`
    }
    else if (t.includes('official site found')) {
      phrase = `Official website located for ${name}`
    }
    else if (t.includes('site classified as ')) {
      phrase = `${name} requires manual Click`
    }
    else if (t.includes('manual assist required')) {
      phrase = `Manual assistance required to complete ${name} installation`
    }
    else if (
      t.includes("error") ||
      t.includes("failed") ||
      t.includes("exception")
    ) phrase = `${name} installation encountered an error`

    if (!phrase) return
    if (lastSpokenPhraseRef.current === phrase) return

    lastSpokenPhraseRef.current = phrase
    speakResponse(phrase)
  }


  // REAL ENGINE INSTALL
  const startInstallation = async (softwareName: string) => {
    try {
      setCurrentInstall(softwareName)
      
      setStatus('installing')
      setProgress(0)
      setInstallDuration(0)
      addLog(`Request Genie To Install: ${softwareName}`, 'warning')
      speakResponse(`Requesting Genie To Install${softwareName}`)
      speakResponse(`Starting ${softwareName} installation`)

      const sessionId = await startInstall(softwareName)
      sessionRef.current = sessionId

      addLog(`SESSION OPENED: ${sessionId}`, 'info')

      disconnectRef.current = connectStatus(
        sessionId,
        (payload: any) => {
          console.debug("[WS PACKET]", payload)
          console.log("[WS]", payload)


          // engine log streaming
          if (payload.type === "log") {
            addLog(payload.message, "info")
            speakPhase(payload.message)

            return
          }

          // engine final completion signal
          if (payload.type === "done") {
            if (payload.success) {
              setStatus("complete")
              addLog(`✓ ${softwareName} installed successfully`, "success")
              triggerIconPop(softwareName)
              speakResponse(`${softwareName} installation completed`)
            } else {
              setStatus("error")
              addLog(`ENGINE FAILURE: ${payload.message || "Unknown error"}`, "error")
              speakResponse(`engine failed to install ${softwareName}`)
            }
            return
          }

          if (payload.phase) {
            addLog(payload.phase, 'warning')
          }

          if (payload.progress !== undefined) {
            setProgress(payload.progress)
          }

          // if (payload.status === 'completed') {
          //   setStatus('complete')
          //   addLog(`✓ ${softwareName} installed successfully`, 'success')
          //   triggerIconPop(softwareName)
          //   speakResponse(`${softwareName} installation completed`)
          // }

          // if (payload.status === 'failed') {
          //   setStatus('error')
          //   addLog(`ENGINE FAILURE: ${payload.error || 'Unknown error'}`, 'error')
          // }
        },
        () => {
          // addLog('WebSocket disconnected', 'error')
          // setStatus('error')
          console.info("WebSocket connection is closed by Genie Engine")
        }
      )
    } catch (err: any) {
      addLog(`ENGINE REJECTED: ${err?.message || err}`, 'error')
      setStatus('error')
    }
  }

  // REAL ENGINE CANCEL
  const handleCancel = async () => {
    try {
      if (!sessionRef.current) return
      await cancelInstall(sessionRef.current)
      disconnectRef.current?.()
      sessionRef.current = null
      setStatus('idle')
      setProgress(0)
      setCurrentInstall(null)
      addLog(`CANCEL REQUESTED FOR ${currentInstall}`, 'warning')
      speakResponse(`Cancelling ${currentInstall} installation`)

    } catch {
      addLog('ENGINE FAILED TO CANCEL SESSION', 'error')
    }
  }

  // ENGINE RESUME
  const handlePauseResume = async () => {
    if (!currentInstall) return
    try {
      setStatus('processing')
      addLog('REQUESTING ENGINE RESUME', 'warning')
      await resumeInstall(currentInstall)
      speakResponse(`Resuming ${currentInstall} installation`)
      setStatus('installing')
    } catch {
      addLog('ENGINE REFUSED RESUME', 'error')
      setStatus('error')
    }
  }

  const handleManualCommand = () => {
    if (!command.trim()) return
    setCurrentInstall(command.trim())
    startInstallation(command.trim())
  }

  const copyLog = () => {
    const logText = installLog
      .map((log) => `[${log.time}] ${log.message}`)
      .join('\n')

    navigator.clipboard.writeText(logText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  const triggerIconPop = (softwareName: string) => {
    const softwareIndex = SOFTWARE_NAMES.findIndex(
      (s) => s.toLowerCase() === softwareName.toLowerCase()
    )

    const iconUrl =
      softwareIndex !== -1 && ICON_IMAGES[softwareIndex]
        ? ICON_IMAGES[softwareIndex]
        : 'https://cdn.simpleicons.org/windows/windows'

    const cloudElement = animationCloudRef.current
    if (!cloudElement) return

    const centerX = cloudElement.offsetWidth / 2
    const centerY = cloudElement.offsetHeight / 2

    const popId = `${softwareName}-${Date.now()}`
    const randomAngle = Math.random() * Math.PI * 2
    const randomDistance = 50 + Math.random() * 60

    setPopIcons((prev) => [
      ...prev,
      {
        id: popId,
        iconUrl,
        x: centerX + Math.cos(randomAngle) * randomDistance,
        y: centerY + Math.sin(randomAngle) * randomDistance,
      },
    ])

    setTimeout(() => {
      setPopIcons((prev) => prev.filter((icon) => icon.id !== popId))
    }, 3000)
  }
  if (!mounted) return null
  return (
    <div
      className="h-screen flex flex-col"
      style={{
        background:
          'linear-gradient(135deg, #000000 0%, #0f172a 50%, #000000 100%)',
      }}
    >
      <style>{`
        @keyframes popOut {
          0% {
            opacity: 0;
            transform: scale(0.1) translate(0, 0);
            filter: drop-shadow(0 0 5px rgba(34, 211, 238, 0.3));
          }
          20% {
            opacity: 1;
            transform: scale(1.5) translate(0, 0);
            filter: drop-shadow(0 0 50px rgba(34, 211, 238, 1));
          }
          50% {
            opacity: 1;
            transform: scale(1.3) translate(calc(var(--tx) * 0.6), calc(var(--ty) * 0.6));
            filter: drop-shadow(0 0 40px rgba(34, 211, 238, 0.9));
          }
          80% {
            opacity: 1;
            transform: scale(1.2) translate(var(--tx), var(--ty));
            filter: drop-shadow(0 0 30px rgba(34, 211, 238, 0.7));
          }
          100% {
            opacity: 0;
            transform: scale(1) translate(var(--tx), var(--ty));
            filter: drop-shadow(0 0 0px rgba(34, 211, 238, 0));
          }
        }

        @keyframes arcReactorPulse {
          0%, 100% {
            filter: drop-shadow(0 0 8px rgba(34, 211, 238, 0.6)) drop-shadow(0 0 16px rgba(34, 211, 238, 0.3));
          }
          50% {
            filter: drop-shadow(0 0 16px rgba(34, 211, 238, 1)) drop-shadow(0 0 32px rgba(34, 211, 238, 0.6));
          }
        }

        @keyframes segmentGlow {
          0%, 100% {
            filter: drop-shadow(0 0 6px currentColor);
          }
          50% {
            filter: drop-shadow(0 0 16px currentColor);
          }
        }

        @keyframes waveCircle {
          0% {
            r: 15;
            opacity: 1;
          }
          100% {
            r: 80;
            opacity: 0;
          }
        }

        @keyframes voicePulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.1);
          }
        }

        .wave-circle {
          animation: waveCircle 1.5s ease-out infinite;
        }

        .voice-pulse {
          animation: voicePulse 0.6s ease-in-out infinite;
        }

        .pop-icon {
          animation: popOut 3.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)
            forwards;
          pointer-events: none;
          z-index: 50;
        }

        .arc-reactor {
          animation: arcReactorPulse 2.5s ease-in-out infinite;
        }

        .segment-glow {
          animation: segmentGlow 2s ease-in-out infinite;
        }
      `}</style>

      {/* Header */}
      <div className="border-b border-cyan-500/20 bg-black/60 backdrop-blur-md p-3 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button
                size="sm"
                variant="outline"
                className="border-cyan-500/30 text-cyan-400 bg-transparent hover:bg-cyan-500/10 h-8"
              >
                <ArrowLeft className="w-3 h-3 mr-1" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-cyan-400 tracking-wide">
                ◆ GENIE INSTALLER
              </h1>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="border-cyan-500/30 text-cyan-400 bg-transparent hover:bg-cyan-500/10 h-8 text-xs"
            
          >
            <span
              className={`inline-block w-2 h-2 rounded-full mr-2 ${
                engineHealth?.engine === "hot" ? "bg-green-400" : "bg-red-500"
              }`}
            />
            Engine: {engineHealth?.engine?.toUpperCase() ?? "..."} | Jobs: {engineHealth?.active_jobs ?? 0}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col p-6 overflow-hidden">
        {/* Top - Manual Entry + Voice + Status Bar */}
        <div className="flex gap-4 mb-4 flex-shrink-0">
          {/* Voice Input */}
          <div
            className="w-32 border border-cyan-500/30 rounded-lg p-3 flex flex-col items-center justify-center gap-2"
            style={{
              background:
                'linear-gradient(180deg, rgba(34, 211, 238, 0.1) 0%, rgba(0, 0, 0, 0.4) 100%)',
            }}
          >
            <button
              onClick={startVoiceInput}
              className={`relative w-16 h-16 rounded-full flex items-center justify-center transition-all ${
                isListening
                  ? 'bg-red-600/30 border border-red-400'
                  : status === 'listening'
                  ? 'bg-yellow-600/20 border border-yellow-400'
                  : 'bg-cyan-600/20 border border-cyan-400 hover:bg-cyan-600/30'
              }`}
            >
              {isListening && (
                <svg
                  className="absolute inset-0 w-full h-full"
                  viewBox="0 0 100 100"
                >
                  <circle
                    cx="50"
                    cy="50"
                    r="20"
                    fill="none"
                    stroke="rgba(34, 211, 238, 0.6)"
                    strokeWidth="2"
                    className="wave-circle"
                    style={{ animationDelay: '0s' }}
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="20"
                    fill="none"
                    stroke="rgba(34, 211, 238, 0.4)"
                    strokeWidth="2"
                    className="wave-circle"
                    style={{ animationDelay: '0.5s' }}
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="20"
                    fill="none"
                    stroke="rgba(34, 211, 238, 0.2)"
                    strokeWidth="2"
                    className="wave-circle"
                    style={{ animationDelay: '1s' }}
                  />
                </svg>
              )}
              <Volume2
                className={`w-8 h-8 ${
                  isListening
                    ? 'text-red-400 animate-pulse'
                    : 'text-cyan-400'
                }`}
              />
            </button>
            <p className="text-xs text-center text-cyan-300/70">
              {isListening
                ? 'Listening...'
                : recognizedText
                ? 'Processing...'
                : 'Click to speak'}
            </p>
            {recognizedText && (
              <p className="text-xs text-cyan-300 font-semibold text-center truncate w-28">
                {recognizedText}
              </p>
            )}
          </div>

          {/* Manual Entry */}
          <div
            className="flex-1 border border-cyan-500/30 rounded-lg p-3"
            style={{
              background:
                'linear-gradient(180deg, rgba(34, 211, 238, 0.1) 0%, rgba(0, 0, 0, 0.4) 100%)',
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-xs font-semibold text-cyan-300">
                Manual Entry
              </h3>
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-500/30">
                <Keyboard className="w-3 h-3 text-cyan-400" />
                <span className="text-xs text-cyan-300 font-semibold">
                  Type
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                placeholder="Enter software name..."
                onKeyPress={(e) =>
                  e.key === 'Enter' && handleManualCommand()
                }
                className="flex-1 bg-black/40 border border-cyan-500/30 rounded px-3 py-2 text-white placeholder-cyan-300/40 text-sm focus:outline-none focus:border-cyan-400"
              />
              <Button
                onClick={handleManualCommand}
                disabled={!command.trim() || status === 'installing'}
                className="bg-cyan-600 hover:bg-cyan-500 text-black px-4 flex-shrink-0"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
          {/* Arc Reactor Status Bar */}
          {status === 'idle' ? (
            <div
              className="flex-1 border border-cyan-500/30 rounded-lg p-3 flex items-center gap-3"
              style={{
                background:
                  'linear-gradient(180deg, rgba(34, 211, 238, 0.1) 0%, rgba(0, 0, 0, 0.4) 100%)',
              }}
            >
              <div className="flex items-center gap-2 flex-shrink-0">
                <div className="w-2 h-2 rounded-full bg-cyan-400" />
                <span className="text-cyan-200 text-xs font-semibold capitalize">
                  Ready
                </span>
              </div>
              <div className="flex-1 text-center">
                <p className="text-cyan-300/60 text-xs">
                  Enter software to begin installation
                </p>
              </div>
            </div>
          ) : (
            <div
              className="flex-1 border border-cyan-500/30 rounded-lg p-3 flex items-center justify-between"
              style={{
                background:
                  'linear-gradient(180deg, rgba(34, 211, 238, 0.1) 0%, rgba(0, 0, 0, 0.4) 100%)',
              }}
            >
              {/* Left - Status */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <div
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    status === 'listening'
                      ? 'bg-yellow-400 animate-pulse'
                      : status === 'processing'
                      ? 'bg-orange-400 animate-pulse'
                      : status === 'installing'
                      ? 'bg-orange-400 animate-pulse'
                      : status === 'paused'
                      ? 'bg-yellow-500'
                      : status === 'complete'
                      ? 'bg-green-400'
                      : 'bg-red-400'
                  }`}
                />
                <span className="text-cyan-200 text-xs font-semibold capitalize">
                  {status}
                </span>
              </div>

              {/* Center - Arc Reactor */}
              {(status === 'installing' ||
                status === 'paused' ||
                status === 'complete') && (
                <div className="relative arc-reactor flex-shrink-0">
                  <svg
                    width="64"
                    height="64"
                    viewBox="0 0 64 64"
                    className="drop-shadow-lg"
                  >
                    <circle
                      cx="32"
                      cy="32"
                      r="28"
                      fill="none"
                      stroke="rgba(34, 211, 238, 0.15)"
                      strokeWidth="2"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="20"
                      fill="none"
                      stroke="rgba(34, 211, 238, 0.1)"
                      strokeWidth="1"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="12"
                      fill="none"
                      stroke="rgba(34, 211, 238, 0.1)"
                      strokeWidth="1"
                    />

                    {/* Segment 1 */}
                    <circle
                      cx="32"
                      cy="32"
                      r="24"
                      fill="none"
                      stroke="rgba(34, 211, 238, 1)"
                      strokeWidth="4"
                      strokeDasharray={`${
                        (Math.min(progress, 25) / 25) * 37.7
                      } 37.7`}
                      strokeDashoffset="0"
                      strokeLinecap="round"
                      className={
                        progress > 0
                          ? 'segment-glow transition-all duration-500'
                          : ''
                      }
                      style={{ opacity: progress > 0 ? 1 : 0.2 }}
                    />

                    {/* Segment 2 */}
                    <circle
                      cx="32"
                      cy="32"
                      r="24"
                      fill="none"
                      stroke="rgba(6, 182, 212, 1)"
                      strokeWidth="4"
                      strokeDasharray={`${
                        (Math.min(
                          Math.max(progress - 25, 0),
                          25
                        ) /
                          25) *
                        37.7
                      } 37.7`}
                      strokeDashoffset={-37.7}
                      strokeLinecap="round"
                      className={
                        progress > 25
                          ? 'segment-glow transition-all duration-500'
                          : ''
                      }
                      style={{ opacity: progress > 25 ? 1 : 0.2 }}
                    />

                    {/* Segment 3 */}
                    <circle
                      cx="32"
                      cy="32"
                      r="24"
                      fill="none"
                      stroke="rgba(168, 85, 247, 1)"
                      strokeWidth="4"
                      strokeDasharray={`${
                        (Math.min(
                          Math.max(progress - 50, 0),
                          25
                        ) /
                          25) *
                        37.7
                      } 37.7`}
                      strokeDashoffset={-75.4}
                      strokeLinecap="round"
                      className={
                        progress > 50
                          ? 'segment-glow transition-all duration-500'
                          : ''
                      }
                      style={{ opacity: progress > 50 ? 1 : 0.2 }}
                    />

                    {/* Segment 4 */}
                    <circle
                      cx="32"
                      cy="32"
                      r="24"
                      fill="none"
                      stroke="rgba(239, 68, 68, 1)"
                      strokeWidth="4"
                      strokeDasharray={`${
                        (Math.min(
                          Math.max(progress - 75, 0),
                          25
                        ) /
                          25) *
                        37.7
                      } 37.7`}
                      strokeDashoffset={-113.1}
                      strokeLinecap="round"
                      className={
                        progress > 75
                          ? 'segment-glow transition-all duration-500'
                          : ''
                      }
                      style={{ opacity: progress > 75 ? 1 : 0.2 }}
                    />
                  </svg>

                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-bold text-cyan-300">
                      {Math.round(progress)}
                    </span>
                  </div>
                </div>
              )}

              {/* Right - Controls */}
              {(status === 'installing' ||
                status === 'paused' ||
                status === 'complete') && (
                <div className="flex flex-col gap-1 flex-shrink-0">
                  <Button
                    onClick={handlePauseResume}
                    disabled={status === 'complete'}
                    className="bg-yellow-600 hover:bg-yellow-500 text-white text-xs px-2 h-7 w-fit transition-all hover:scale-105"
                    size="sm"
                  >
                    {status === 'paused' ? (
                      <Play className="w-3 h-3" />
                    ) : (
                      <Pause className="w-3 h-3" />
                    )}
                  </Button>
                  <Button
                    onClick={handleCancel}
                    className="bg-red-600 hover:bg-red-700 text-white text-xs px-2 h-7 w-fit transition-all hover:scale-105"
                    size="sm"
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Section */}
        <div className="flex-1 flex gap-4 overflow-hidden relative">
          {/* Left - Icon Cloud */}
          <div
            ref={animationCloudRef}
            className="w-1/2 rounded-lg border border-cyan-500/30 p-4 flex items-center justify-center overflow-hidden relative"
            style={{
              background:
                'linear-gradient(180deg, rgba(34, 211, 238, 0.1) 0%, rgba(0, 0, 0, 0.4) 100%)',
            }}
          >
            <div className="w-full h-full flex items-center justify-center">
              <IconCloud images={ICON_IMAGES} />
            </div>

            {/* Pop Icons */}
            {popIcons.map((popIcon) => {
              const randomTx = Math.random() * 300 - 150
              const randomTy = Math.random() * 300 - 150

              return (
                <div
                  key={popIcon.id}
                  className="pop-icon absolute"
                  style={
                    {
                      left: `${popIcon.x}px`,
                      top: `${popIcon.y}px`,
                      width: '160px',
                      height: '160px',
                      marginLeft: '-80px',
                      marginTop: '-80px',
                      '--tx': `${randomTx}px`,
                      '--ty': `${randomTy}px`,
                    } as React.CSSProperties & {
                      '--tx': string
                      '--ty': string
                    }
                  }
                >
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="relative w-32 h-32">
                      <img
                        src={popIcon.iconUrl || '/placeholder.svg'}
                        alt="installed"
                        className="w-full h-full object-contain filter invert drop-shadow-lg"
                        loading="eager"
                        onError={(e) => {
                          e.currentTarget.src =
                            'https://cdn.simpleicons.org/windows/windows'
                        }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Right - Log Panel */}
          <div className="w-1/2 flex flex-col border border-cyan-500/30 rounded-lg bg-black/40 backdrop-blur-sm overflow-hidden">
            <div className="border-b border-cyan-500/20 p-4 flex items-center justify-between bg-black/60 flex-shrink-0">
              <h2 className="text-lg font-semibold text-cyan-300">
                Installation Log
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setInstallLog([
                      {
                        time: new Date().toLocaleTimeString(),
                        message: 'GENIE Autonomous Installer initialized',
                        type: 'info',
                      },
                      {
                        time: new Date().toLocaleTimeString(),
                        message: 'Log cleared',
                        type: 'info',
                      },
                    ])
                  }}
                  className="text-cyan-400 hover:text-cyan-300 text-sm transition-colors px-2 py-1 rounded hover:bg-cyan-500/10"
                >
                  Clear
                </button>
                <button
                  onClick={copyLog}
                  className="text-cyan-400 hover:text-cyan-300 flex items-center gap-2 text-sm transition-colors px-2 py-1 rounded hover:bg-cyan-500/10"
                >
                  {copied ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-1 font-mono text-sm">
              {installLog.map((log, idx) => (
                <div
                  key={idx}
                  className={
                    log.type === 'success'
                      ? 'text-green-400'
                      : log.type === 'error'
                      ? 'text-red-400'
                      : log.type === 'voice'
                      ? 'text-cyan-300 font-semibold'
                      : log.type === 'warning'
                      ? 'text-orange-300'
                      : 'text-cyan-200/70'
                  }
                >
                  <span className="text-cyan-500/50">
                    [{log.time}]
                  </span>{' '}
                  {log.message}
                </div>
              ))}
              <div ref={logEndRef} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

