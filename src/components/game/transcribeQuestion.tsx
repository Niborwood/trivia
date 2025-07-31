import { useTranscriber } from "@/hooks/useTranscriber";

interface TranscribeProps {
    askQuestion: (question: string) => Promise<void>;
}

export const TranscribeQuestion = ({ askQuestion }: TranscribeProps) => {
    const {
        transcript,
        isProcessing,
        startTranscribing,
        stopTranscribing,
        duration,
        isTranscribing,
      } = useTranscriber({ callback: askQuestion });
    
      return (
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={async () => await startTranscribing()}
              type="button"
              className="bg-blue-500 text-white p-2 rounded-md disabled:opacity-50"
              disabled={isProcessing}
            >
              {isTranscribing ? "Recording..." : "Start"}
            </button>
            <button
              onClick={stopTranscribing}
              type="button"
              className="bg-red-500 text-white p-2 rounded-md disabled:opacity-50"
              disabled={isProcessing && !isTranscribing}
            >
              Stop
            </button>
          </div>
          <div>
            <p>{transcript}</p>
            <p>{duration}</p>
          </div>
          <div className="flex flex-col items-center justify-center gap-2">
          </div>
        </div>
      );

}
