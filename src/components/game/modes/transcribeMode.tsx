import { Mic } from "lucide-react";
import { useMemo } from "react";
import { twMerge } from "tailwind-merge";
import { Button } from "@/components/ui/button";
import { useTranscriber } from "@/hooks/useTranscriber";
import type { GameQuestionResponse } from "@/models/schemas";

interface TranscribeProps {
  askQuestion: (question: string) => Promise<GameQuestionResponse>;
}

export const TranscribeMode = ({ askQuestion }: TranscribeProps) => {
  const {
    transcript,
    startTranscribing,
    stopTranscribing,
    isTranscribing,
    isProcessing,
    duration,
    isStopping,
  } = useTranscriber({ callback: askQuestion });

  const toggleTranscribing = () => {
    if (isTranscribing) {
      stopTranscribing();
    }

    if (!isTranscribing && !isProcessing) {
      startTranscribing();
    }
  };

  // Calculate progress percentage (0 to 1)
  const progressWidth = useMemo(() => {
    if (isStopping || !isProcessing) {
      return "100%";
    }

    return `${(duration / 5000) * 100}%`;
  }, [duration, isStopping, isProcessing]);

  return (
    <div className="flex flex-col items-center justify-center gap-4 h-full animate-in fade-in-0 duration-1000">
      <p>{transcript}</p>
      <Button
        rounded
        className={twMerge(
          "bg-black text-white flex gap-2 transition-colors duration-300",
          isTranscribing && "bg-red-500 animate-pulse",
        )}
        onClick={toggleTranscribing}
      >
        <Mic strokeWidth={2.5} className="size-10" />
      </Button>

      {/* Duration progress line */}
      {duration > 0 && (
        <div className="w-32 h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-black transition-all duration-300 ease-linear"
            style={{
              width: progressWidth,
              margin: "0 auto",
              borderRadius: "0.75rem",
            }}
          />
        </div>
      )}

      <div className="flex flex-col items-center justify-center gap-2" />
    </div>
  );
};
