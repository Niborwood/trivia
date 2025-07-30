import { PutItemCommand } from "@aws-sdk/client-dynamodb";
import type { APIGatewayEvent } from "aws-lambda";
import { Resource } from "sst/resource";
import { marshall } from "@aws-sdk/util-dynamodb";
import { dynamoClient, getStories, getUserData } from "lambda/utils/dynamo";

const MAX_QUESTIONS = 20;

export const handler = async (event: APIGatewayEvent) => {
  try {
    const { username: userId } = getUserData(event.headers);
    const gameId = crypto.randomUUID();

    const stories = await getStories();
    const randomStory = stories[Math.floor(Math.random() * stories.length)];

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
          storyId: randomStory.storyId,
          excerpt: randomStory.excerpt,
          fullStory: randomStory.fullStory,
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
