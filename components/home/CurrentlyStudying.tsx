import { BookOpen, Loader2 } from "lucide-react";

interface CurrentlyStudyingProps {
  text: string | null;
}

export default function CurrentlyStudying({ text }: CurrentlyStudyingProps) {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
      <div className="max-w-md mx-auto">
        <div className="card p-5 border border-[#CB2957]/20">
          <div className="flex items-center gap-2 mb-3">
            <Loader2 size={14} className="text-[#CB2957] animate-spin" />
            <span className="font-mono text-xs text-[#CB2957] tracking-wider uppercase">
              Currently Studying
            </span>
          </div>
          <p className="flex items-center gap-2 text-[#EEEEEE] text-sm">
            <BookOpen size={14} className="text-[#DDDDDD]/40 flex-shrink-0" />
            {text ?? "CPTS Labs — Module 14/28"}
          </p>
        </div>
      </div>
    </section>
  );
}
