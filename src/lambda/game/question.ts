import { UpdateItemCommand } from "@aws-sdk/client-dynamodb";
import { marshall } from "@aws-sdk/util-dynamodb";
import type { APIGatewayProxyEventV2WithJWTAuthorizer } from "aws-lambda";
import { getBedrockResponse } from "src/lambda/utils/bedrock";
import { dynamoClient, getGame, getUserData } from "src/lambda/utils/dynamo";
import { Resource } from "sst/resource";
import z from "zod";
import {
  eventPathParametersSchema,
  gameQuestionResponseSchema,
} from "@/models/schemas";
import { getQuestionPrompt } from "../utils/prompt";

const eventBodySchema = z.object({
  question: z
    .string()
    .min(7, "La question doit contenir au moins 7 caractères")
    .max(1000, "La question ne doit pas dépasser 1000 caractères"),
});

export const handler = async (
  event: APIGatewayProxyEventV2WithJWTAuthorizer,
) => {
  const isTestMode = Resource.App.stage !== "production";

  if (isTestMode) {
    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "Oui",
        history: [
          {
            question: "Question ?",
            answer: "Oui",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        questionsLeft: 19,
      }),
    };
  }

  const { storyId } = eventPathParametersSchema.parse(event.pathParameters);
  const { question } = eventBodySchema.parse(JSON.parse(event.body || "{}"));
  const { username: userId } = getUserData(event.requestContext.authorizer);

  const game = await getGame({ userId, storyId });

  // Early return if game is over
  if (game.currentQuestion >= game.maxQuestions) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "MAX_QUESTIONS reached" }),
    };
  }

  // Early return if answer attempts are over
  if (game.currentAnswerAttempt >= game.maxAnswerAttempts) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "MAX_ANSWER_ATTEMPTS reached" }),
    };
  }

  // Create history string for prompt
  const history = game.history
    .map((item) => {
      const question = item.question;
      const answer = item.answer;
      return `Question: "${question}" --> Réponse: "${answer}"`;
    })
    .join("\n");

  // Get prompt
  const prompt = getQuestionPrompt({
    question,
    context: game.story.fullStory,
    history,
  });

  try {
    // Get response from Bedrock
    const bedrockResponse = await getBedrockResponse({
      prompt,
      testMode: isTestMode,
    });

    const now = new Date().toISOString();

    // Update game
    await dynamoClient.send(
      new UpdateItemCommand({
        TableName: Resource.UserGames.name,
        Key: marshall({ userId, storyId }),
        UpdateExpression:
          "ADD currentQuestion :inc SET history = list_append(history, :newEntry), updatedAt = :now",
        ExpressionAttributeValues: {
          ":inc": { N: "1" },
          ":now": { S: now },
          ":newEntry": {
            L: [
              {
                M: marshall({
                  question,
                  answer: bedrockResponse,
                  createdAt: now,
                  updatedAt: now,
                }),
              },
            ],
          },
        },
      }),
    );

    // Build response
    const response = gameQuestionResponseSchema.parse({
      message: bedrockResponse,
      questionsLeft: game.maxQuestions - game.currentQuestion - 1,
      history: [
        ...game.history,
        { question, answer: bedrockResponse, createdAt: now, updatedAt: now },
      ],
    });

    return {
      statusCode: 200,
      body: JSON.stringify(response),
    };
  } catch (error: any) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message }),
    };
  }
};
