import { UndoDot } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface AnswerPartProps {
  evaluation: number;
  questionsLeft: number;
  onReset: () => void;
  onSetIsAnswerMode: (isAnswerMode: boolean) => void;
}

export const AnswerPart = ({
  evaluation,
  questionsLeft,
  onReset,
  onSetIsAnswerMode,
}: AnswerPartProps) => {
  return (
    <div className="flex flex-col h-full justify-between">
      <div className="space-y-2">
        <Badge className="text-xl">Evaluation: {evaluation}</Badge>
        <p>
          Malheureusement, vous n'êtes pas tout à fait proche de la vérité. Un
          score minimal de{" "}
          <Badge className="text-base bg-green-600 font-bold">72/100</Badge> est
          requis pour accéder la solution de l'énigme.
        </p>
        <p>
          Il vous reste encore <strong>2 tentatives</strong> et{" "}
          <strong>{questionsLeft} questions</strong> !
        </p>
      </div>
      <Button
        className="w-fit ml-auto hover:rotate-12 transition-all duration-300"
        onClick={() => {
          onReset();
          onSetIsAnswerMode(false);
        }}
        variant="dark"
      >
        <UndoDot strokeWidth={2.5} />
      </Button>
    </div>
  );
};
