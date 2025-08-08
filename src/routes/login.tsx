import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useCognito } from "../hooks/useCognito";

export const Route = createFileRoute("/login")({
  beforeLoad: async () => {
    const accessToken = localStorage.getItem("accessToken");
    if (accessToken) {
      throw redirect({ to: "/" });
    }
  },
  component: RouteComponent,
  validateSearch: (search) => {
    return {
      redirect: search.redirect as string,
    };
  },
});

function RouteComponent() {
  const { signUp, confirmOTP, isWaitingForOTP, isLoading } = useCognito();
  const { redirect } = Route.useSearch();
  const [username, setUsername] = useState<string>("");
  const [otp, setOtp] = useState<string>("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const formUsername = formData.get("username") as string;
    setUsername(formUsername);
    await signUp({ username: formUsername });
  };

  const handleConfirmOTP = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const confirmed = await confirmOTP({ username, otp });
    if (confirmed) navigate({ to: "/" });
  };

  return (
    <>
      {isWaitingForOTP ? (
        <form onSubmit={handleConfirmOTP} className="flex flex-col gap-2">
          <p className="text-center text-balance mb-4">
            Entrez le code de vérification reçu par email.
          </p>
          <InputOTP
            maxLength={8}
            onChange={(value) => setOtp(value)}
            value={otp}
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
            </InputOTPGroup>
            <InputOTPGroup>
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
              <InputOTPSlot index={6} />
              <InputOTPSlot index={7} />
            </InputOTPGroup>
          </InputOTP>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Connexion..." : "Valider"}
          </Button>
        </form>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-8 lg:max-w-md"
        >
          <p className="text-center text-balance">
            Un code de vérification sera envoyé à cette adresse email.
          </p>
          <div className="space-y-2">
            <Input type="text" name="username" placeholder="Email" />
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? "Vérification..." : "Valider"}
            </Button>
          </div>
        </form>
      )}
    </>
  );
}
