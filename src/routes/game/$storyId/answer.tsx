import { createFileRoute } from "@tanstack/react-router";
import { useTranscriber } from "@/hooks/useTranscriber";

export const Route = createFileRoute("/game/$storyId/answer")({
  component: RouteComponent,
});

function RouteComponent() {
  const { storyId } = Route.useParams();
  const { startTranscribing } = useTranscriber({ callback: () => {} });

  return (
    <div>
      <button
        type="button"
        className="bg-blue-500 text-white p-2 rounded-md"
        onClick={startTranscribing}
      >
        Alors, que s'est-il passé ?
      </button>
    </div>
  );
}
