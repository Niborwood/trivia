import {
  ConditionalCheckFailedException,
  PutItemCommand,
} from "@aws-sdk/client-dynamodb";
import { marshall } from "@aws-sdk/util-dynamodb";
import type { APIGatewayProxyEventV2WithJWTAuthorizer } from "aws-lambda";
import { dynamoClient, getStory, getUserData } from "src/lambda/utils/dynamo";
import { Resource } from "sst/resource";
import z from "zod";
import { MAX_ANSWER_ATTEMPTS, MAX_QUESTIONS } from "@/lib/constants";

const eventBodySchema = z.object({
  storyId: z.string(),
});

export const handler = async (
  event: APIGatewayProxyEventV2WithJWTAuthorizer,
) => {
  try {
    const { username: userId } = getUserData(event.requestContext.authorizer);
    const { storyId } = eventBodySchema.parse(JSON.parse(event.body ?? "{}"));

    const chosenStory = await getStory(storyId);

    const command = new PutItemCommand({
      TableName: Resource.UserGames.name,
      Item: marshall({
        userId,
        storyId,
        maxQuestions: MAX_QUESTIONS,
        maxAnswerAttempts: MAX_ANSWER_ATTEMPTS,
        currentAnswerAttempt: 0,
        currentQuestion: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: "pending",
        story: {
          storyId,
          excerpt: chosenStory.excerpt,
          fullStory: chosenStory.fullStory,
        },
        history: [],
      }),
      ConditionExpression:
        "attribute_not_exists(userId) AND attribute_not_exists(storyId)",
    });

    try {
      await dynamoClient.send(command);

      return {
        statusCode: 200,
        body: JSON.stringify({ storyId }),
      };
    } catch (error) {
      if (error instanceof ConditionalCheckFailedException) {
        return {
          statusCode: 200,
          body: JSON.stringify({ storyId }),
        };
      }

      throw error;
    }
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ message: "Internal server error", error }),
    };
  }
};
