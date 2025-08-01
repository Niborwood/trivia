import { Goal } from "lucide-react";
import { Button } from "@/components/ui/button";

export const AnswerButton = () => {
  return (
    <Button
      rounded
      variant="light"
      className="hover:rotate-6 transition-all bg-green-600"
    >
      <Goal />
    </Button>
  );
};
