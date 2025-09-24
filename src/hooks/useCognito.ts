import {
  type AuthenticationResultType,
  AuthFlowType,
  CognitoIdentityProviderClient,
  InitiateAuthCommand,
  RespondToAuthChallengeCommand,
} from "@aws-sdk/client-cognito-identity-provider";
import { useNavigate } from "@tanstack/react-router";
import { jwtDecode } from "jwt-decode";
import { useState } from "react";
import type { User } from "@/models/schemas";

const client = new CognitoIdentityProviderClient({
  region: import.meta.env.VITE_AWS_REGION,
});

const storeTokens = (tokens: AuthenticationResultType) => {
  localStorage.setItem("accessToken", tokens.AccessToken ?? "");
  if (tokens.RefreshToken)
    localStorage.setItem("refreshToken", tokens.RefreshToken);
  localStorage.setItem("idToken", tokens.IdToken ?? "");
};

export const useCognito = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(
    localStorage.getItem("accessToken")
      ? jwtDecode(localStorage.getItem("accessToken") ?? "")
      : null,
  );

  const [session, setSession] = useState<string | null>(
    sessionStorage.getItem("session") ?? null,
  );

  const [isLoading, setIsLoading] = useState(false);

  const isWaitingForOTP = !!session;

  // TODO: split this
  const initiateAuth = async (
    params:
      | {
          type: "signUp";
          username: string;
        }
      | {
          type: "refreshToken";
          refreshToken: string;
        },
  ) => {
    setIsLoading(true);
    let command: InitiateAuthCommand;

    if (params.type === "refreshToken" && params.refreshToken !== "") {
      command = new InitiateAuthCommand({
        AuthFlow: AuthFlowType.REFRESH_TOKEN_AUTH,
        AuthParameters: {
          REFRESH_TOKEN: params.refreshToken,
        },
        ClientId: import.meta.env.VITE_USER_POOL_CLIENT_ID,
      });
    }

    if (params.type === "signUp") {
      command = new InitiateAuthCommand({
        AuthFlow: AuthFlowType.USER_AUTH,
        AuthParameters: {
          USERNAME: params.username,
        },
        ClientId: import.meta.env.VITE_USER_POOL_CLIENT_ID,
      });
    }

    const response = await client.send(command);

    if (response.AuthenticationResult) {
      storeTokens(response.AuthenticationResult);
      setUser(
        response.AuthenticationResult?.AccessToken
          ? jwtDecode(response.AuthenticationResult?.AccessToken)
          : null,
      );
    }

    setIsLoading(false);
    return response;
  };

  const confirmOTP = async ({
    username,
    otp,
  }: {
    username: string;
    otp: string;
  }) => {
    try {
      setIsLoading(true);
      if (!session) throw new Error("No session found");

      const command = new RespondToAuthChallengeCommand({
        ClientId: import.meta.env.VITE_USER_POOL_CLIENT_ID,
        ChallengeName: "EMAIL_OTP",
        Session: session,
        ChallengeResponses: {
          USERNAME: username,
          EMAIL_OTP_CODE: otp,
        },
      });

      const result = await client.send(command);
      if (!result.AuthenticationResult)
        throw new Error("Failed to confirm OTP");
      storeTokens(result.AuthenticationResult);
      setUser(
        result.AuthenticationResult?.AccessToken
          ? jwtDecode(result.AuthenticationResult?.AccessToken)
          : null,
      );
      setSession(null);
      return true;
    } catch (error) {
      console.error("ERROR CONFIRM OTP", error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async ({ username }: { username: string }) => {
    try {
      setIsLoading(true);
      await fetch(`${import.meta.env.VITE_API_URL}/user/create`, {
        method: "POST",
        body: JSON.stringify({ email: username }),
      });

      const authResponse = await initiateAuth({
        type: "signUp",
        username,
      });

      setSession(authResponse.Session ?? null);

      return true;
    } catch (error) {
      console.error("ERROR RS", error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const checkForRefreshToken = async () => {
    // If the user :
    // - is authenticated and the token is not expired, do nothing
    // - has no refresh token, do nothing
    if (
      (user?.exp && user.exp > Date.now() / 1000) ||
      !localStorage.getItem("refreshToken")
    )
      return;

    await initiateAuth({
      type: "refreshToken",
      refreshToken: localStorage.getItem("refreshToken") ?? "",
    });
  };

  const redirectIfNotAuthenticated = async () => {
    if (!user) {
      navigate({ to: "/login", replace: true });
    }
  };

  return {
    user,
    confirmOTP,
    checkForRefreshToken,
    signUp,
    isWaitingForOTP,
    isLoading,
    redirectIfNotAuthenticated,
  };
};
