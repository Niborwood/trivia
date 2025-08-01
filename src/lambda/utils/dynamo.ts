import {
  DynamoDBClient,
  GetItemCommand,
  ScanCommand,
} from "@aws-sdk/client-dynamodb";
import { marshall, unmarshall } from "@aws-sdk/util-dynamodb";
import type { APIGatewayProxyEventHeaders } from "aws-lambda";
import { jwtDecode } from "jwt-decode";
import type { Game } from "src/models/schemas";
import {
  eventHeadersSchema,
  gameSchema,
  storySchema,
} from "src/models/schemas";
import { Resource } from "sst";
import z from "zod";

export const dynamoClient = new DynamoDBClient({ region: "eu-west-3" });

export const getGame = async ({
  userId,
  storyId,
}: {
  userId: string;
  storyId: string;
}): Promise<Game> => {
  try {
    const command = new GetItemCommand({
      TableName: Resource.UserGames.name,
      Key: marshall({
        userId,
        storyId,
      }),
    });

    const result = await dynamoClient.send(command);

    if (!result.Item) {
      throw new Error("Game not found");
    }

    const game = unmarshall(result.Item);

    return gameSchema.parse(game);
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const getStory = async (storyId: string) => {
  const command = new GetItemCommand({
    TableName: Resource.Stories.name,
    Key: marshall({ storyId }),
  });

  const result = await dynamoClient.send(command);

  if (!result.Item) {
    throw new Error("Story not found");
  }

  return storySchema.parse(unmarshall(result.Item));
};

export const getStories = async () => {
  try {
    const command = new ScanCommand({
      TableName: Resource.Stories.name,
    });

    const result = await dynamoClient.send(command);

    const stories = result.Items?.map((item) => unmarshall(item));
    if (!stories) {
      throw new Error("No stories found");
    }

    return z.array(storySchema).parse(stories);
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const getUserData = (eventHeaders: APIGatewayProxyEventHeaders) => {
  const { authorization } = eventHeadersSchema.parse(eventHeaders);
  const decodedToken = jwtDecode<{ username: string }>(authorization);
  return {
    username: decodedToken.username,
  };
};
