import { PutItemCommand } from "@aws-sdk/client-dynamodb";
import { marshall } from "@aws-sdk/util-dynamodb";
import type { APIGatewayEvent } from "aws-lambda";
import { dynamoClient, getStory, getUserData } from "src/lambda/utils/dynamo";
import { Resource } from "sst/resource";
import z from "zod";

const MAX_QUESTIONS = 20;

const eventBodySchema = z.object({
  storyId: z.string(),
});

export const handler = async (event: APIGatewayEvent) => {
  try {
    const { username: userId } = getUserData(event.headers);
    const { storyId } = eventBodySchema.parse(JSON.parse(event.body ?? "{}"));
    const gameId = crypto.randomUUID();

    const chosenStory = await getStory(storyId);

    const command = new PutItemCommand({
      TableName: Resource.UserGames.name,
      Item: marshall({
        userId,
        gameId,
        maxQuestions: MAX_QUESTIONS,
        currentQuestion: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        story: {
          storyId: chosenStory.storyId,
          excerpt: chosenStory.excerpt,
          fullStory: chosenStory.fullStory,
        },
        history: [],
      }),
    });

    await dynamoClient.send(command);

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
