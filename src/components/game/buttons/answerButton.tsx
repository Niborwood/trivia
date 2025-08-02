import { Goal } from "lucide-react";
import { Button } from "@/components/ui/button";

export const AnswerButton = () => {
  return (
    <Button
      rounded
      variant="light"
      className="hover:rotate-360 transition-all duration-1000 bg-green-600 text-white"
    >
      <Goal strokeWidth={2.5} />
    </Button>
  );
};
