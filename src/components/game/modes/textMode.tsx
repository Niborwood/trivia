import { MessageCircleQuestionMark, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GameQuestionResponse } from "@/models/schemas";

interface TextQuestionProps {
  askQuestion: (question: string) => Promise<GameQuestionResponse>;
}

export const TextMode = ({ askQuestion }: TextQuestionProps) => {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const question = formData.get("question") as string;
    askQuestion(question);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 animate-in fade-in-0 duration-1000"
    >
      <div className="flex gap-2 items-start">
        <Terminal className="mt-1 animate-pulse" strokeWidth={2.5} />
        <textarea
          className="w-full italic text-zinc-700 focus-visible:outline-none text-xl resize-none"
          name="question"
          placeholder="L'histoire se passe-t-elle avant 1980 ?"
          id="question"
          rows={10}
        />
      </div>
      <div className="flex justify-end gap-2">
        <Button
          type="submit"
          variant="dark"
          className="self-end flex items-center gap-2"
        >
          <MessageCircleQuestionMark strokeWidth={2.5} />
        </Button>
      </div>
    </form>
  );
};
