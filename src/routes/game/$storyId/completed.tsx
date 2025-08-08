import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useState } from "react";
import { twMerge } from "tailwind-merge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { GameCompleted } from "@/models/schemas";

export const Route = createFileRoute("/game/$storyId/completed")({
  component: RouteComponent,
});

function RouteComponent() {
  const { storyId } = Route.useParams();
  const navigate = useNavigate();
  const [isShowingSolution, setIsShowingSolution] = useState(false);

  const completedQuery = useQuery({
    queryKey: ["game", storyId, "completed"],
    queryFn: () =>
      fetch(`${import.meta.env.VITE_API_URL}/game/${storyId}/completed`, {
        headers: {
          Authorization: `${localStorage.getItem("accessToken")}`,
        },
      }).then(async (res) => {
        if (!res.ok) {
          // Navigate to play if the game is not completed (403)
          if (res.status === 403) {
            return navigate({
              to: "/game/$storyId/play",
              params: { storyId },
            });
          }

          throw new Error(res.statusText);
        }

        return res.json() as Promise<GameCompleted>;
      }),
  });

  if (completedQuery.isLoading) {
    return <div>Loading...</div>;
  }

  if (completedQuery.isError) {
    return <div>Error: {completedQuery.failureReason?.message}</div>;
  }

  return (
    <div className="space-y-4">
      <Button
        rounded
        className="hover:rotate-12 transition-transform duration-300"
      >
        <Link to="/">
          <X className="w-4 h-4" />
        </Link>
      </Button>
      <Card className="space-y-4 animate-in fade-in-0 duration-300">
        <h1 className="text-2xl font-bold">
          {completedQuery.data?.status === "won" ? "Gagné" : "Perdu"} !
        </h1>
        {completedQuery.data?.status === "won" ? (
          <p>
            Vous avez trouvé la bonne réponse en{" "}
            <strong>{completedQuery.data?.answersAttempted}&nbsp;essais</strong>{" "}
            et{" "}
            <strong>
              {completedQuery.data?.questionsAttempted}&nbsp;questions
            </strong>
            .
          </p>
        ) : !isShowingSolution ? (
          <Button onClick={() => setIsShowingSolution(true)} variant="dark">
            Afficher la solution
          </Button>
        ) : null}
        <ScrollArea
          className={twMerge(
            "h-[350px] mt-2",
            !isShowingSolution &&
              completedQuery.data?.status !== "won" &&
              "blur-xs",
          )}
        >
          <p className="text-sm text-muted-foreground whitespace-break-spaces">
            {completedQuery.data?.story.fullStory}
          </p>
        </ScrollArea>
      </Card>
    </div>
  );
}
