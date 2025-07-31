import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { TextQuestion } from "@/components/game/textQuestion";
import { TranscribeQuestion } from "@/components/game/transcribeQuestion";
import type { GameInfo } from "@/models/schemas";

export const Route = createFileRoute("/game/$gameId/question")({
  component: RouteComponent,
  beforeLoad: async () => {
    if (!localStorage.getItem("idToken")) {
      redirect({ to: "/login" });
    }
  },
});

function RouteComponent() {
  const { gameId } = Route.useParams();
  const [answer, setAnswer] = useState<string | null>(null);
  const [inputMode, setInputMode] = useState<"transcribe" | "text">("text");
  const {
    data: game,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["game", gameId],
    queryFn: () =>
      fetch(`${import.meta.env.VITE_API_URL}/game/${gameId}/info`, {
        headers: {
          Authorization: `${localStorage.getItem("accessToken")}`,
        },
      }).then((res) => res.json() as Promise<GameInfo>),
  });

  const askQuestion = useCallback(
    async (question: string) => {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/game/${gameId}/question`,
        {
          method: "POST",
          body: JSON.stringify({
            question,
          }),
          headers: {
            Authorization: `${localStorage.getItem("accessToken")}`,
          },
        },
      );
      const { message: answer } = await response.json();
      setAnswer(answer);
      refetch();
    },
    [gameId, refetch],
  );

  return (
    <section>
      <div>Nombre de vies restantes : {game?.questionsLeft}</div>
      <h2>{game?.excerpt}</h2>
      {inputMode === "transcribe" ? (
        <TranscribeQuestion askQuestion={askQuestion} />
      ) : (
        <TextQuestion askQuestion={askQuestion} />
      )}
      {answer && <p>{answer}</p>}
      <ul>
        {game?.history.map((history) => (
          <li key={history.createdAt}>
            <p>{history.question}</p>
            <p>{history.answer}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
