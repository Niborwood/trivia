import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import type { Story } from "@/models/schemas";

export const Route = createFileRoute("/game/start")({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const {
    data: stories,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["stories"],
    queryFn: async () => {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/stories`, {
        headers: {
          Authorization: `${localStorage.getItem("accessToken")}`,
        },
      });
      const data = await response.json();
      return data as Story[];
    },
    refetchOnWindowFocus: false,
  });

  const handleStartGame = async () => {
    if (!selectedStoryId) return;

    const response = await fetch(`${import.meta.env.VITE_API_URL}/game/start`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `${localStorage.getItem("accessToken")}`,
      },
      body: JSON.stringify({ storyId: selectedStoryId }),
    });

    if (!response.ok) {
      console.error("Error starting game", response);
      return;
    }

    const data = await response.json();

    navigate({ to: `/game/${data.storyId}/question` });
  };

  if (isLoading) return <div>Loading stories...</div>;
  if (isError) return <div>Error loading stories</div>;

  return (
    <div>
      Règles :
      <ul>
        <li>Vous devez répondre à la question</li>
        <li>Selected: {selectedStoryId}</li>
      </ul>
      <div className="grid gap-2">
        {stories?.map((story) => (
          <button
            key={story.storyId}
            value={story.storyId}
            onClick={() => setSelectedStoryId(story.storyId)}
            type="button"
            className="bg-white text-black p-2 rounded-md"
          >
            <div className="border-3 rounded-md border-black p-2">
              {story.excerpt}
            </div>
          </button>
        ))}
      </div>
      <button
        className="bg-blue-500 text-white p-2 rounded-md"
        onClick={handleStartGame}
        type="button"
      >
        {isLoading ? "Creating your game..." : "Start"}
      </button>
    </div>
  );
}
