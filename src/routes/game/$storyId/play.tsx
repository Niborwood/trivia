import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Brain, LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { AnswerButton } from "@/components/game/buttons/answerButton";
import { HistoryButton } from "@/components/game/buttons/historyButton";
import { InfoButton } from "@/components/game/buttons/infoButton";
import { ToggleModeButton } from "@/components/game/buttons/toggleModeButton";
import { TextMode } from "@/components/game/modes/textMode";
import { TranscribeMode } from "@/components/game/modes/transcribeMode";
import { AnswerPart } from "@/components/game/parts/answerPart";
import { QuestionResponsePart } from "@/components/game/parts/questionResponsePart";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

import type {
  GameAnswerResponse,
  GameInfo,
  GameQuestionResponse,
} from "@/models/schemas";
import { wait } from "@/utils";

export const Route = createFileRoute("/game/$storyId/play")({
  component: RouteComponent,
});

function RouteComponent() {
  const { storyId } = Route.useParams();
  const navigate = useNavigate();
  const [inputMode, setInputMode] = useState<"transcribe" | "text">(
    "transcribe",
  );
  const [questionResponse, setQuestionResponse] = useState<string | null>(null);
  const [isDisplayingAnswer, setIsDisplayingAnswer] = useState(false);
  const [isAnswerMode, setIsAnswerMode] = useState(false);

  // AUTO NAVIGATION ON QUESTION RESPONSE DISPLAY
  useEffect(() => {
    const runEffect = async () => {
      if (!questionResponse) return;

      await wait(3000);
      setIsDisplayingAnswer(false);
      setQuestionResponse(null);
    };

    runEffect();
  }, [questionResponse]);

  // QUERIES
  const infoQuery = useQuery({
    queryKey: ["game", storyId],
    queryFn: () =>
      fetch(`${import.meta.env.VITE_API_URL}/game/${storyId}/info`, {
        headers: {
          Authorization: `${localStorage.getItem("accessToken")}`,
        },
      }).then(async (res) => {
        if (!res.ok) {
          throw new Error(res.statusText);
        }
        const data = (await res.json()) as GameInfo;

        // Auto-navigation on game end if status is not pending
        if (data.status !== "pending") {
          return navigate({
            to: "/game/$storyId/completed",
            params: { storyId },
            replace: true,
          });
        }

        return data;
      }),
  });

  const {
    data: questionData,
    mutateAsync: askQuestion,
    isPending,
    isSuccess,
    failureReason,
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

      setQuestionResponse(data.message);
      setIsDisplayingAnswer(true);
    },
    onError: (error) => {
      console.error(error);
    },
  });

  const answerMutation = useMutation({
    mutationFn: (userAnswer: string) =>
      fetch(`${import.meta.env.VITE_API_URL}/game/${storyId}/answer`, {
        method: "POST",
        body: JSON.stringify({ answer: userAnswer }),
        headers: {
          Authorization: `${localStorage.getItem("accessToken")}`,
        },
      }).then((res) => {
        if (!res.ok) {
          throw new Error(res.statusText);
        }
        return res.json() as Promise<GameAnswerResponse>;
      }),
    onSuccess: async ({ evaluation }) => {
      if (evaluation >= 72) {
        return navigate({
          to: "/game/$storyId/completed",
          params: { storyId },
          replace: true,
        });
      }
    },
  });

  const toggleInputMode = () => {
    setInputMode(inputMode === "transcribe" ? "text" : "transcribe");
  };

  const getCardContent = useCallback(() => {
    // Question / Answer mutation is pending
    if (isPending || answerMutation.isPending) {
      return (
        <div className="grid place-items-center flex-1">
          <Brain className="animate-ping w-16 h-16" strokeWidth={2.5} />
        </div>
      );
    }

    // Answer evaluation is completed (auto-navigation on win to /game/$storyId/final)
    if (answerMutation.isSuccess) {
      return (
        <AnswerPart
          evaluation={answerMutation.data.evaluation}
          questionsLeft={
            questionData?.questionsLeft ?? infoQuery.data?.questionsLeft ?? 0
          }
          onReset={() => {
            answerMutation.reset();
            setIsAnswerMode(false);
          }}
          onSetIsAnswerMode={setIsAnswerMode}
        />
      );
    }

    // Question response is displayed
    if (isSuccess && isDisplayingAnswer) {
      return <QuestionResponsePart answer={questionResponse} />;
    }

    // Transcribe mode - User Input
    if (inputMode === "transcribe") {
      return <TranscribeMode askQuestion={askQuestion} />;
    }

    // Text mode - User Input
    if (inputMode === "text") {
      return (
        <TextMode
          isAnswerMode={isAnswerMode}
          askQuestion={askQuestion}
          askAnswer={answerMutation.mutateAsync}
        />
      );
    }

    // Default to nothing
    return null;
  }, [
    isPending,
    answerMutation.isPending,
    isSuccess,
    isDisplayingAnswer,
    inputMode,
    questionResponse,
    askQuestion,
    answerMutation.mutateAsync,
    isAnswerMode,
    answerMutation.isSuccess,
    answerMutation.data,
    questionData?.questionsLeft,
    infoQuery.data?.questionsLeft,
    answerMutation.reset,
  ]);

  // LOADING STATE
  if (infoQuery.isLoading) {
    return (
      <LoaderCircle className="animate-spin w-16 h-16" strokeWidth={2.5} />
    );
  }

  // ERROR STATE
  if (infoQuery.isError) {
    return (
      <div>
        Une <span className="text-red-500">erreur</span> est survenue
      </div>
    );
  }

  // DERIVED DATA
  const answersLeft =
    answerMutation.data?.answersLeft ?? infoQuery.data?.answersLeft ?? 0;
  const questionsLeft =
    questionData?.questionsLeft ?? infoQuery.data?.questionsLeft ?? 0;

  // GAME STATE
  return (
    <section>
      <div className="flex justify-between mb-4 items-end">
        {/* LEFT: QUESTIONS + ANSWERNB */}
        <div className="flex gap-2">
          <Badge
            variant="secondary"
            className="text-xl font-bold"
            title={`${questionsLeft} questions restantes`}
          >
            {questionsLeft} <span className="text-sm">❤️</span>
          </Badge>
          <Badge
            variant="secondary"
            className="text-xl font-bold"
            title={`${answersLeft} réponses restantes`}
          >
            {answersLeft} <span className="text-sm">🔍</span>
          </Badge>
        </div>

        {/* RIGHT: BUTTONS */}
        <div className="flex items-center gap-2">
          <InfoButton />
          <HistoryButton
            history={questionData?.history ?? infoQuery.data?.history ?? []}
          />
          <ToggleModeButton
            inputMode={inputMode}
            toggleInputMode={toggleInputMode}
          />
          <AnswerButton
            isAnswerMode={isAnswerMode}
            setIsAnswerMode={setIsAnswerMode}
          />
        </div>
      </div>

      {/* MAIN CARD */}
      <Card className="flex flex-col gap-2 h-full justify-between min-h-[400px] lg:min-h-[500px]">
        {/* TITLES */}
        <div className="space-y-2">
          <h2 className="text-xl lg:text-2xl font-bold justify-between">
            {infoQuery.data?.excerpt}
          </h2>
          {isAnswerMode && !answerMutation.isSuccess && (
            <h3 className="text-4xl animate-in fade-in-0 duration-1000">
              ...mais alors, que s'est-il vraiment passé ?
            </h3>
          )}
        </div>

        {/* CARD CONTENT */}
        {getCardContent()}
      </Card>
      {failureReason && (
        <div className="bg-red-500 p-4 rounded-md text- mt-4">
          {failureReason?.message ?? answerMutation.failureReason?.message}
        </div>
      )}
      {infoQuery.failureReason && (
        <div className="bg-red-500 p-4 rounded-md text- mt-4">
          {infoQuery.failureReason?.message}
        </div>
      )}
    </section>
  );
}
