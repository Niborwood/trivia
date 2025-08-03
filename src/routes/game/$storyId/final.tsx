import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/game/$storyId/final")({
  component: RouteComponent,
});

function RouteComponent() {
  return <Card>Hello "/game/$storyId/final"!</Card>;
}
