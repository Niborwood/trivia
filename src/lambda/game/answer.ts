import {
  type AttributeValue,
  UpdateItemCommand,
} from "@aws-sdk/client-dynamodb";
import { marshall } from "@aws-sdk/util-dynamodb";
import type { APIGatewayProxyEventV2WithJWTAuthorizer } from "aws-lambda";
import { getBedrockResponse } from "src/lambda/utils/bedrock";
import { dynamoClient, getGame, getUserData } from "src/lambda/utils/dynamo";
import { getAnswerPrompt } from "src/lambda/utils/prompt";
import { Resource } from "sst";
import z from "zod";
import type { Game } from "@/models/schemas";

const eventPathParametersSchema = z.object({
  storyId: z.string(),
});

const eventBodySchema = z.object({
  answer: z.string(),
});

export const handler = async (
  event: APIGatewayProxyEventV2WithJWTAuthorizer,
) => {
  const { storyId } = eventPathParametersSchema.parse(event.pathParameters);
  const { username: userId } = getUserData(event.requestContext.authorizer);
  const { answer } = eventBodySchema.parse(JSON.parse(event.body || "{}"));

  const game = await getGame({ userId, storyId });

  if (game.status === "won" || game.status === "lost") {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "Game is over" }),
    };
  }

  const prompt = getAnswerPrompt({
    answer,
    fullStory: game.story.fullStory,
  });

  const bedrockResponse = await getBedrockResponse({ prompt });
  const evaluation = parseInt(bedrockResponse ?? "0");

  // Determine if game should end
  const newCurrentAnswerAttempt = game.currentAnswerAttempt + 1;
  let newStatus: Game["status"] = game.status;

  // Check if max attempts reached
  if (newCurrentAnswerAttempt >= game.maxAnswerAttempts) {
    newStatus = "lost";
  }

  // Check if answer is correct (>= 72)
  if (evaluation >= 72) {
    newStatus = "won";
  }

  // Update game state
  const updateExpression =
    newStatus !== game.status
      ? "SET currentAnswerAttempt = :inc, #s = :status, updatedAt = :now"
      : "SET currentAnswerAttempt = :inc, updatedAt = :now";

  const expressionAttributeValues: Record<string, AttributeValue> = {
    ":inc": { N: newCurrentAnswerAttempt.toString() },
    ":now": { S: new Date().toISOString() },
  };

  const expressionAttributeNames: Record<string, string> = {};

  if (newStatus !== game.status) {
    expressionAttributeValues[":status"] = { S: newStatus };
    expressionAttributeNames["#s"] = "status";
  }

  await dynamoClient.send(
    new UpdateItemCommand({
      TableName: Resource.UserGames.name,
      Key: marshall({ userId, storyId }),
      UpdateExpression: updateExpression,
      ExpressionAttributeValues: expressionAttributeValues,
      ExpressionAttributeNames:
        Object.keys(expressionAttributeNames).length > 0
          ? expressionAttributeNames
          : undefined,
    }),
  );

  return {
    statusCode: 200,
    body: JSON.stringify({
      evaluation,
      answersLeft: game.maxAnswerAttempts - newCurrentAnswerAttempt,
    }),
  };
};
