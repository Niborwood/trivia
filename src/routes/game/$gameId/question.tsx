import { useCallback, useState } from "react";
import { useTranscriber } from "../../../hooks/useTranscriber";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/game/$gameId/question")({
	component: RouteComponent,
	beforeLoad: async () => {
		if (!localStorage.getItem("idToken")) {
			redirect({to: "/login"});
		}
	},
});

function RouteComponent() {
	const [answer, setAnswer] = useState<string | null>(null);
  const { gameId } = Route.useParams();
  const handleTranscript = useCallback(
    async (transcript: string) => {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/game/${gameId}/question`,
        {
          method: "POST",
          body: JSON.stringify({
            question: transcript,
          }),
          headers: {
            Authorization: `${localStorage.getItem("accessToken")}`,
          },
        },
      );
      const { message: answer } = await response.json();
      console.log("--- ANSWER", answer);
      setAnswer(answer);
    },
    [gameId],
  );
  const { transcript, isProcessing, startTranscribing, stopTranscribing, duration, isTranscribing } = useTranscriber({ callback: handleTranscript });

	return (
		<div className="flex flex-col items-center justify-center gap-4">
			<div className="flex items-center justify-center gap-2">
				<button onClick={async () => await startTranscribing()} type="button" className="bg-blue-500 text-white p-2 rounded-md disabled:opacity-50" disabled={isProcessing}>
					{isTranscribing ? "Recording..." : "Start"}
				</button>
				<button onClick={stopTranscribing} type="button" className="bg-red-500 text-white p-2 rounded-md disabled:opacity-50" disabled={isProcessing && !isTranscribing}>
					Stop
				</button>
				
			</div>
			<div>
				<p>{transcript}</p>
				<p>{duration}</p>
			</div>
			<div className="flex flex-col items-center justify-center gap-2">
				<p>{answer}</p>
			</div>
		</div>
	)
}
