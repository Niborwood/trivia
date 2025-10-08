import { createFileRoute, Link } from "@tanstack/react-router";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MAX_QUESTIONS } from "@/lib/constants";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <div className="p-2 grid place-items-center space-y-8">
      <h3 className="text-4xl font-bold text-center">
        Une <span className="text-red-500">anecdote</span>,
        <br />
        <span className="text-red-500">{MAX_QUESTIONS}</span> questions.
      </h3>

      <Button className="w-full flex gap-2 items-center justify-center text-xl hover:-rotate-1 transition-all duration-300">
        <Play strokeWidth={2.5} />
        <Link to="/game/start">Commencer</Link>
      </Button>
    </div>
  );
}
