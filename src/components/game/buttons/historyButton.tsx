import { ScrollArea } from "@radix-ui/react-scroll-area";
import { History } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { GameHistory } from "@/models/schemas";

interface HistoryButtonProps {
  history: GameHistory[];
}

export const HistoryButton = ({ history }: HistoryButtonProps) => {
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  return (
    <Dialog open={isHistoryModalOpen} onOpenChange={setIsHistoryModalOpen}>
      <DialogTrigger asChild>
        <Button
          rounded
          className="hover:rotate-6 transition-all"
          aria-label="Consulter l'historique"
          title="Consulter l'historique"
        >
          <History strokeWidth={2.5} />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Historique</DialogTitle>
        </DialogHeader>
        <DialogDescription asChild>
          {/* TODO: add search + filter */}
          <ScrollArea className="h-[500px]">
            <ul className="flex flex-col gap-3 text-black">
              {history.map((history) => (
                <li key={history.createdAt}>
                  <p className="w-fit">{history.question}</p>
                  <p className="text rounded-xl w-fit font-bold">
                    {history.answer}
                  </p>
                </li>
              ))}
            </ul>
          </ScrollArea>
        </DialogDescription>
      </DialogContent>
    </Dialog>
  );
};
