import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export const InfoButton = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          rounded
          className="hover:rotate-6 transition-all"
          aria-label="Consulter les informations"
          title="Consulter les informations"
        >
          <Info strokeWidth={2.5} />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Règles du jeu</DialogTitle>
        </DialogHeader>
        <DialogDescription className="text-black text-base space-y-4">
          <ol className="list-decimal list-inside text-black space-y-1.5">
            <li>Vous avez {20} questions pour découvrir l'histoire.</li>
            <li>Chaque question doit être fermée (réponse par oui ou non).</li>
            <li>
              Lorsque vous vous sentez prêts, cliquez sur le bouton vert pour
              proposer l'explication complète de l'anecdote.
            </li>
            <li>
              Vous obtiendrez une évaluation sur 100 points en fonction de la
              pertinence de votre réponse. A 80 points, c'est gagné !
            </li>
          </ol>

          <h3 className="text-lg font-bold text-black">Tips</h3>
          <p>
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Explicabo
            laborum sit nesciunt magnam quos quas consectetur ipsam, aliquid,
            doloremque nulla saepe id, sunt iste modi asperiores reprehenderit
            praesentium consequatur libero numquam expedita quod accusamus et!
            Expedita fugit nesciunt ducimus minus dolorem enim sint deleniti
            alias, odit quis quae.
          </p>
        </DialogDescription>
      </DialogContent>
    </Dialog>
  );
};
