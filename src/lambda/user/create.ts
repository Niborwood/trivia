import {
  AdminCreateUserCommand,
  CognitoIdentityProviderClient,
  UsernameExistsException,
} from "@aws-sdk/client-cognito-identity-provider";
import type { APIGatewayProxyEventV2 } from "aws-lambda";
import { Resource } from "sst";
import { z } from "zod";

const eventBodySchema = z.object({
  email: z.string().email(),
});

export const handler = async (event: APIGatewayProxyEventV2) => {
  const { email } = eventBodySchema.parse(JSON.parse(event.body || "{}"));

  const client = new CognitoIdentityProviderClient({
    region: "eu-west-3",
  });

  try {
    const command = new AdminCreateUserCommand({
      UserPoolId: Resource.MyUserPool.id,
      Username: email,
      UserAttributes: [
        { Name: "email", Value: email },
        { Name: "email_verified", Value: "true" },
      ],
      MessageAction: "SUPPRESS",
    });

    await client.send(command);
    return {
      statusCode: 200,
      body: JSON.stringify({ success: true }),
    };
  } catch (error) {
    if (error instanceof UsernameExistsException) {
      return {
        statusCode: 200,
        body: JSON.stringify({ success: true }),
      };
    } else {
      return {
        statusCode: 500,
        body: JSON.stringify({
          error: error instanceof Error ? error.message : "Unknown error",
        }),
      };
    }
  }
};
