import {
  AuthFlowType,
  ChallengeNameType,
  CognitoIdentityProviderClient,
  InitiateAuthCommand,
  type AuthenticationResultType,
  RespondToAuthChallengeCommand,
} from "@aws-sdk/client-cognito-identity-provider";
import { jwtDecode } from "jwt-decode";
import { useState } from "react";

interface User {
  sub: string;
  username: string;
  exp: number;
}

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
  const [user, setUser] = useState<User | null>(
    localStorage.getItem("accessToken")
      ? jwtDecode(localStorage.getItem("accessToken") ?? "")
      : null,
  );
  const isAuthenticated = !!user;

  const initiateAuth = async (
    params:
      | {
          type: "signUp";
          username: string;
          password: string;
        }
      | {
          type: "refreshToken";
          refreshToken: string;
        },
  ) => {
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
        AuthFlow: AuthFlowType.USER_PASSWORD_AUTH,
        AuthParameters: {
          USERNAME: params.username,
          PASSWORD: params.password,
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

    return response;
  };

  const signUp = async ({
    username,
    password,
    type,
  }: {
    username: string;
    password: string;
    type: "signUp" | "refreshToken";
  }) => {
    try {
      const authResponse = await initiateAuth({
        username,
        password,
        type,
        refreshToken: localStorage.getItem("refreshToken") || "",
      });

      if (
        authResponse.ChallengeName === ChallengeNameType.NEW_PASSWORD_REQUIRED
      ) {
        const command = new RespondToAuthChallengeCommand({
          ClientId: import.meta.env.VITE_USER_POOL_CLIENT_ID,
          ChallengeName: ChallengeNameType.NEW_PASSWORD_REQUIRED,
          Session: authResponse.Session,
          ChallengeResponses: {
            NEW_PASSWORD: "todo-mdp",
            USERNAME: "todo@email.com",
          },
        });

        const challengeResponse = await client.send(command);

        if (challengeResponse.AuthenticationResult) {
          storeTokens(challengeResponse.AuthenticationResult);
          setUser(
            challengeResponse.AuthenticationResult?.AccessToken
              ? jwtDecode(challengeResponse.AuthenticationResult?.IdToken ?? "")
              : null,
          );

          return;
        }

        return true;
      }

      storeTokens(authResponse.AuthenticationResult ?? {});

      setUser(
        authResponse.AuthenticationResult?.AccessToken
          ? jwtDecode(authResponse.AuthenticationResult?.AccessToken)
          : null,
      );

      return true;
    } catch (error) {
      console.error("ERROR RS", error);
      return false;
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

  const signUpChallenge = async ({ newPassword }: { newPassword: string }) => {
    console.log("newPassword", newPassword);
  };

  return {
    isAuthenticated,
    user,
    signUpChallenge,
    checkForRefreshToken,
    signUp,
  };
};
