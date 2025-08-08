import { MessageCircleQuestionMark, Send, Terminal } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { Button } from "@/components/ui/button";
import type {
  GameAnswerResponse,
  GameQuestionResponse,
} from "@/models/schemas";

interface TextQuestionProps {
  isAnswerMode: boolean;
  askQuestion: (question: string) => Promise<GameQuestionResponse>;
  askAnswer: (answer: string) => Promise<GameAnswerResponse>;
}

export const TextMode = ({
  isAnswerMode,
  askQuestion,
  askAnswer,
}: TextQuestionProps) => {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const prompt = formData.get("prompt") as string;
    console.log(prompt);

    if (isAnswerMode) {
      askAnswer(prompt);
    } else {
      askQuestion(prompt);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col justify-between h-full animate-in fade-in-0 duration-1000 flex-1 mt-4"
    >
      <div className="flex gap-2 items-start">
        <Terminal className="mt-1 animate-pulse" strokeWidth={2.5} />
        <textarea
          className="w-full italic text-zinc-700 focus-visible:outline-none text-xl resize-none"
          name="prompt"
          placeholder={
            isAnswerMode
              ? "Propose une explication complète de l'histoire"
              : "L'histoire se passe-t-elle avant 1980 ?"
          }
          id="prompt"
          rows={5}
        />
      </div>
      <div className="flex justify-end gap-2">
        <Button
          type="submit"
          variant="dark"
          className={twMerge(
            "self-end flex items-center gap-2",
            isAnswerMode && "bg-green-600",
          )}
        >
          {isAnswerMode ? (
            <Send strokeWidth={2.5} className="size-8" />
          ) : (
            <MessageCircleQuestionMark strokeWidth={2.5} className="size-8" />
          )}
        </Button>
      </div>
    </form>
  );
};
