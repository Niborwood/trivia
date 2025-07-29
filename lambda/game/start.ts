import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";
import type { APIGatewayEvent } from "aws-lambda";
import { z } from "zod";
import { Resource } from "sst/resource";

const schema = z.object({
  userId: z.string(),
});

const MAX_QUESTIONS = 20;

export const handler = async (event: APIGatewayEvent) => {
  try {
    const { userId } = schema.parse(JSON.parse(event.body || "{}"));

    const gameId = crypto.randomUUID();

    const client = new DynamoDBClient({ region: "eu-west-3" });

    const command = new PutItemCommand({
      TableName: Resource.UserGames.name,
      Item: {
        userId: { S: userId },
        gameId: { S: gameId },
        maxQuestions: { N: MAX_QUESTIONS.toString() },
        currentQuestion: { N: "0" },
        createdAt: { S: new Date().toISOString() },
        updatedAt: { S: new Date().toISOString() },
        history: { L: [] },
      },
    });

    await client.send(command);

    return {
      statusCode: 200,
      body: JSON.stringify({ gameId }),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ message: "Internal server error", error }),
    };
  }
};
