import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/game/$storyId/final')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/game/$storyId/final"!</div>
}
