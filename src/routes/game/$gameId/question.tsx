import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Edit3, Mic2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Answer } from "@/components/game/answer";
import { TextQuestion } from "@/components/game/textQuestion";
import { TranscribeQuestion } from "@/components/game/transcribeQuestion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type {
  GameHistory,
  GameInfo,
  GameQuestionResponse,
} from "@/models/schemas";
import { wait } from "@/utils";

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
  const [inputMode, setInputMode] = useState<"transcribe" | "text">("text");
  const [history, setHistory] = useState<GameHistory[]>([]);
  const [questionsLeft, setQuestionsLeft] = useState<number | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const [isDisplayingAnswer, setIsDisplayingAnswer] = useState(false);

  useEffect(() => {
    const runEffect = async () => {
      if (!answer) return;

      await wait(3000);
      setIsDisplayingAnswer(false);
      setAnswer(null);
    };

    runEffect();
  }, [answer]);

  const {
    data: game,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["game", gameId],
    queryFn: () =>
      fetch(`${import.meta.env.VITE_API_URL}/game/${gameId}/info`, {
        headers: {
          Authorization: `${localStorage.getItem("accessToken")}`,
        },
      }).then(async (res) => {
        const game = (await res.json()) as GameInfo;
        setHistory(game.history);
        setQuestionsLeft(game.questionsLeft);
        return game;
      }),
  });

  const {
    mutateAsync: askQuestion,
    data,
    isPending,
    isSuccess,
  } = useMutation({
    mutationFn: (question: string) =>
      fetch(`${import.meta.env.VITE_API_URL}/game/${gameId}/question`, {
        method: "POST",
        body: JSON.stringify({ question }),
        headers: {
          Authorization: `${localStorage.getItem("accessToken")}`,
        },
      }).then((res) => {
        if (!res.ok) {
          throw new Error(res.statusText);
        }
        return res.json() as Promise<GameQuestionResponse>;
      }),
    onSuccess: async (data) => {
      await wait(1000);

      setHistory(data.history);
      setAnswer(data.message);
      setIsDisplayingAnswer(true);
    },
    onError: (error) => {
      console.error(error);
    },
  });

  const toggleInputMode = () => {
    setInputMode(inputMode === "transcribe" ? "text" : "transcribe");
  };

  const getCardContent = useCallback(() => {
    if (isPending) {
      return (
        <div className="grid place-items-center h-full">Chargement...</div>
      );
    }

    if (isSuccess && isDisplayingAnswer) {
      return <Answer answer={answer} />;
    }

    if (inputMode === "transcribe") {
      return <TranscribeQuestion askQuestion={askQuestion} />;
    }
    return <TextQuestion askQuestion={askQuestion} />;
  }, [
    isPending,
    isSuccess,
    isDisplayingAnswer,
    inputMode,
    answer,
    askQuestion,
  ]);

  if (isLoading) {
    return <div>Chargement...</div>;
  }

  if (isError) {
    return <div>Error</div>;
  }

  return (
    <section>
      <div className="flex justify-between mb-4 items-end">
        <div>{questionsLeft} questions restantes</div>
        <div className="flex items-center gap-2">
          <Button
            onClick={toggleInputMode}
            rounded
            className="hover:rotate-6 transition-all"
          >
            {inputMode === "transcribe" ? <Edit3 /> : <Mic2 />}
          </Button>
        </div>
      </div>

      <Card className="flex flex-col gap-2 h-full">
        <h2 className="text-2xl font-bold">{game?.excerpt}</h2>
        {getCardContent()}
      </Card>

      {data && <p>{data.message}</p>}
      <ul>
        {history.map((history) => (
          <li key={history.createdAt}>
            <p>{history.question}</p>
            <p>{history.answer}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
