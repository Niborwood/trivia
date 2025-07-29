import { useTranscriber } from '../../../hooks/useTranscriber';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/game/$gameId/answer')({
  component: RouteComponent,
})

function RouteComponent() {
    const { gameId } = Route.useParams();
    const { isProcessing, startTranscribing, stopTranscribing, duration, answer, isTranscribing } = useTranscriber({ gameId });

  return <div>
    <button type="button" className="bg-blue-500 text-white p-2 rounded-md" onClick={startTranscribing}>Alors, que s'est-il passé ?</button>
  </div>
}
