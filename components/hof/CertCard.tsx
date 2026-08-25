"use client";

import { useState } from "react";
import { ExternalLink, Award, BookOpen, Trophy } from "lucide-react";
import { format } from "date-fns";
import { CertLightbox } from "./CertLightbox";

type Certificate = any;

export function CertCard({ cert }: { cert: Certificate }) {
  const [flipped, setFlipped] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Resolve image URL — handles full CDN URLs and relative /api/media/file/... paths
  function getImageUrl(img: any): string | null {
    if (!img) return null;
    // If the populated object has a url field, use it
    if (typeof img === 'object' && 'url' in img && img.url) {
      const url: string = img.url;
      // If the URL is relative (starts with /), prepend the site origin
      if (url.startsWith('/')) {
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? '';
        return `${siteUrl}${url}`;
      }
      return url;
    }
    return null;
  }

  const imageUrl = getImageUrl(cert.image);

  const id = cert.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  return (
    <div
      id={id}
      className="relative cursor-pointer"
      style={{ perspective: "1000px" }}
      onMouseEnter={() => setFlipped(true)}
      onMouseLeave={() => setFlipped(false)}
    >
      <div
        className="relative w-full transition-transform duration-500"
        style={{
          transformStyle: "preserve-3d",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          minHeight: "200px",
        }}
      >
        {/* Front */}
        <div
          className={`absolute inset-0 card p-6 flex flex-col justify-between ${cert.isGold
            ? "border-amber-400/40 shadow-[0_0_20px_rgba(251,191,36,0.1)]"
            : ""
            }`}
          style={{ backfaceVisibility: "hidden" }}
        >
          {cert.isGold && (
            <div className="absolute top-0 right-0 bg-amber-400/20 px-2 py-0.5 rounded-bl rounded-tr font-mono text-xs text-amber-400">
              ★ Elite
            </div>
          )}
          <div className="flex items-start gap-4">
            {imageUrl ? (
              <div className="w-[134px] h-[134px] rounded-lg overflow-hidden flex-shrink-0 bg-[#1a1a1a]">
                <img
                  src={imageUrl}
                  alt={cert.name}
                  width={134}
                  height={134}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    const fallback = e.currentTarget
                      .nextElementSibling as HTMLElement | null;
                    if (fallback) fallback.style.display = "flex";
                  }}
                />
                <div className="w-full h-full items-center justify-center hidden">
                  <Award size={48} className="text-[#CB2957]" />
                </div>
              </div>
            ) : (
              <div className="w-[134px] h-[134px] rounded-lg bg-[#1a1a1a] flex items-center justify-center flex-shrink-0">
                <Award size={48} className="text-[#CB2957]" />
              </div>
            )}
            <div className="flex flex-col h-full justify-start mt-1">
              <h3 className="text-[#EEEEEE] font-semibold leading-snug">
                {cert.name}
              </h3>
              <p className="font-mono text-xs text-[#DDDDDD]/50 mt-1">
                {cert.issuer}
                {cert.tab === "ctf" && cert.teamName ? ` · Team: ${cert.teamName}` : ""}
              </p>
              <p className="font-mono text-xs text-[#DDDDDD]/40 mt-0.5">
                {format(new Date(cert.dateEarned), "MMM yyyy")}
              </p>
              {cert.tab === "ctf" && cert.placement && (
                <div className="mt-2">
                  <span className="font-mono text-xs text-amber-400 border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 rounded">
                    {cert.placement}
                  </span>
                </div>
              )}
            </div>
          </div>
          <p className="font-mono text-xs text-[#DDDDDD]/20 mt-2 text-right">
            Hover to flip →
          </p>
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 card p-6 flex flex-col justify-between bg-[#0d0d0d]"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <div>
            <p className="font-mono text-xs text-[#CB2957] mb-2">
              // My Comments
            </p>
            <p className="text-[#DDDDDD]/80 text-sm leading-relaxed">
              {cert.whatILearned ??
                "Deep dive into offensive security concepts and methodologies. Hands-on lab experience with real-world attack scenarios."}
            </p>
          </div>
          <div className="mt-4 flex flex-col gap-2">
            {imageUrl && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxOpen(true);
                }}
                className="w-full py-2 px-4 border border-[#DDDDDD]/40 text-[#DDDDDD] text-xs font-mono rounded hover:border-[#CB2957] hover:text-[#CB2957] transition-colors cursor-pointer mb-2 block text-center"
              >
                View Certificate ↗
              </button>
            )}

            {cert.tab === "professional" && cert.verifyUrl && (
              <a
                href={cert.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="block w-full py-2 px-4 border border-[#CB2957]/60 text-[#CB2957] text-xs font-mono rounded hover:border-[#CB2957] hover:bg-[#CB2957]/10 transition-colors text-center cursor-pointer"
              >
                Verify Certificate →
              </a>
            )}
          </div>
        </div>
      </div>

      {lightboxOpen && imageUrl && (
        <CertLightbox
          imageUrl={imageUrl}
          certName={cert.name}
          onClose={() => { setLightboxOpen(false); setFlipped(false); }}
        />
      )}
    </div>
  );
}
