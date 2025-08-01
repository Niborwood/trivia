import { Send } from "lucide-react";
import type { GameQuestionResponse } from "@/models/schemas";
import { Button } from "../ui/button";

interface TextQuestionProps {
  askQuestion: (question: string) => Promise<GameQuestionResponse>;
}

export const TextQuestion = ({ askQuestion }: TextQuestionProps) => {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const question = formData.get("question") as string;
    askQuestion(question);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <textarea
        className="mt-4 w-full italic text-shadow-zinc-700 focus-visible:outline-none"
        name="question"
        placeholder="L'histoire se passe-t-elle avant 1980 ?"
        id="question"
        rows={10}
      />
      <Button
        type="submit"
        variant="dark"
        className="self-end flex items-center gap-2"
      >
        <Send className="w-4 h-4" /> Poser la question
      </Button>
    </form>
  );
};
