import { Goal, X } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { Button } from "@/components/ui/button";

interface AnswerButtonProps {
  isAnswerMode: boolean;
  setIsAnswerMode: Dispatch<SetStateAction<boolean>>;
}

export const AnswerButton = ({
  isAnswerMode,
  setIsAnswerMode,
}: AnswerButtonProps) => {
  return (
    <Button
      rounded
      variant="light"
      className="hover:rotate-360 transition-all duration-1000 bg-green-600 text-white"
      onClick={() => setIsAnswerMode((prev) => !prev)}
    >
      {isAnswerMode ? <X strokeWidth={2.5} /> : <Goal strokeWidth={2.5} />}
    </Button>
  );
};
