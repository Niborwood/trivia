import { Keyboard, Mic2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ToggleModeButtonProps {
  inputMode: "transcribe" | "text";
  toggleInputMode: () => void;
}

export const ToggleModeButton = ({
  inputMode,
  toggleInputMode,
}: ToggleModeButtonProps) => {
  return (
    <Button
      onClick={toggleInputMode}
      rounded
      className="hover:rotate-6 transition-all"
      aria-label={`Passer en mode ${inputMode === "transcribe" ? "texte" : "audio"}`}
      title={`Passer en mode ${inputMode === "transcribe" ? "texte" : "audio"}`}
    >
      {inputMode === "transcribe" ? (
        <Keyboard strokeWidth={2.5} />
      ) : (
        <Mic2 strokeWidth={2.5} />
      )}
    </Button>
  );
};
