import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Brain, LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { AnswerDisplay } from "@/components/game/answer";
import { AnswerButton } from "@/components/game/buttons/answerButton";
import { HistoryButton } from "@/components/game/buttons/historyButton";
import { InfoButton } from "@/components/game/buttons/infoButton";
import { ToggleModeButton } from "@/components/game/buttons/toggleModeButton";
import { TextMode } from "@/components/game/modes/textMode";
import { TranscribeMode } from "@/components/game/modes/transcribeMode";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type {
  GameHistory,
  GameInfo,
  GameQuestionResponse,
} from "@/models/schemas";
import { wait } from "@/utils";

export const Route = createFileRoute("/game/$storyId/question")({
  component: RouteComponent,
});

function RouteComponent() {
  const { storyId } = Route.useParams();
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
    queryKey: ["game", storyId],
    queryFn: () =>
      fetch(`${import.meta.env.VITE_API_URL}/game/${storyId}/info`, {
        headers: {
          Authorization: `${localStorage.getItem("accessToken")}`,
        },
      }).then(async (res) => {
        const game = (await res.json()) as GameInfo;
        setHistory(game.history);
        setQuestionsLeft(game.questionsLeft);
        return game;
      }),
    refetchOnWindowFocus: false,
  });

  const {
    mutateAsync: askQuestion,
    isPending,
    isSuccess,
  } = useMutation({
    mutationFn: (question: string) =>
      fetch(`${import.meta.env.VITE_API_URL}/game/${storyId}/question`, {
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
      setQuestionsLeft(data.questionsLeft);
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
        <div className="grid place-items-center h-full">
          <Brain className="animate-ping w-16 h-16" strokeWidth={2.5} />
        </div>
      );
    }

    if (isSuccess && isDisplayingAnswer) {
      return <AnswerDisplay answer={answer} />;
    }

    if (inputMode === "transcribe") {
      return <TranscribeMode askQuestion={askQuestion} />;
    }
    return <TextMode askQuestion={askQuestion} />;
  }, [
    isPending,
    isSuccess,
    isDisplayingAnswer,
    inputMode,
    answer,
    askQuestion,
  ]);

  if (isLoading) {
    return (
      <LoaderCircle className="animate-spin w-16 h-16" strokeWidth={2.5} />
    );
  }

  if (isError) {
    return <div>Error</div>;
  }

  return (
    <section>
      <div className="flex justify-between mb-4 items-end">
        {/* LEFT: QUESTIONS NB */}
        <Badge variant="secondary" className="text-xl font-bold">
          {questionsLeft} <span className="text-sm">❤️</span>
        </Badge>

        {/* RIGHT: BUTTONS */}
        <div className="flex items-center gap-2">
          <InfoButton />
          <HistoryButton history={history} />
          <ToggleModeButton
            inputMode={inputMode}
            toggleInputMode={toggleInputMode}
          />
          <AnswerButton />
        </div>
      </div>

      {/* MAIN CARD */}
      <Card className="flex flex-col gap-2 h-full justify-between">
        <h2 className="text-2xl font-bold justify-between">{game?.excerpt}</h2>
        {getCardContent()}
      </Card>
    </section>
  );
}
