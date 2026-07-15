'use client'

import { useEffect, useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

interface CertLightboxProps {
  imageUrl: string
  certName: string
  onClose: () => void
}

function LightboxContent({ imageUrl, certName, onClose }: CertLightboxProps) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    },
    [onClose]
  )

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [handleKeyDown])

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl max-h-[90vh] w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute -top-12 right-0 text-[#EEEEEE] hover:text-[#CB2957] cursor-pointer transition-colors bg-transparent border-none"
          aria-label="Close lightbox"
        >
          <X size={32} />
        </button>
        <img
          src={imageUrl}
          alt={certName}
          className="w-full h-auto max-h-[85vh] object-contain rounded border border-[#CB2957]/20"
        />
        <p className="text-center text-[#DDDDDD] font-mono text-sm mt-3 opacity-70">
          {certName}
        </p>
      </div>
    </div>
  )
}

export function CertLightbox({ imageUrl, certName, onClose }: CertLightboxProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  if (!mounted) return null

  return createPortal(
    <LightboxContent imageUrl={imageUrl} certName={certName} onClose={onClose} />,
    document.body
  )
}
