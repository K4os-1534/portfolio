"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle, X } from "lucide-react";

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = "Confirm",
  onConfirm,
  onCancel,
  danger = true,
}: ConfirmModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    if (isOpen) document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        ref={overlayRef}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div className="relative w-full max-w-md bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg p-6 shadow-xl">
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 text-[#DDDDDD]/40 hover:text-[#EEEEEE] transition-colors"
        >
          <X size={16} />
        </button>

        <div className="flex items-start gap-3 mb-4">
          <div className={`p-2 rounded ${danger ? "bg-red-500/10" : "bg-[#CB2957]/10"}`}>
            <AlertTriangle size={18} className={danger ? "text-red-400" : "text-[#CB2957]"} />
          </div>
          <div>
            <h3 className="font-mono text-sm font-semibold text-[#EEEEEE]">{title}</h3>
            <p className="font-mono text-xs text-[#DDDDDD]/60 mt-1 leading-relaxed">{message}</p>
          </div>
        </div>

        <div className="flex gap-2 justify-end mt-6">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded font-mono text-sm text-[#DDDDDD]/60 border border-[#1a1a1a] hover:border-[#DDDDDD]/20 hover:text-[#EEEEEE] transition-all"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 rounded font-mono text-sm text-white transition-all ${
              danger
                ? "bg-red-600 hover:bg-red-500"
                : "bg-[#CB2957] hover:bg-[#CB2957]/80"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
