import { getPrompt } from "../utils/prompt";
import type { APIGatewayEvent } from "aws-lambda";
import z from "zod";
import { Resource } from "sst/resource";
import { UpdateItemCommand } from "@aws-sdk/client-dynamodb";
import { dynamoClient, getGame } from "lambda/utils/dynamo";
import { jwtDecode } from "jwt-decode";
import { marshall } from "@aws-sdk/util-dynamodb";
import { getBedrockResponse } from "lambda/utils/bedrock";

const TEST = true;

const eventBodySchema = z.object({
  question: z.string(),
});

const eventPathParametersSchema = z.object({
  gameId: z.string(),
});

const eventHeadersSchema = z.object({
  authorization: z.string(),
});

export const handler = async (event: APIGatewayEvent) => {
  const { gameId } = eventPathParametersSchema.parse(event.pathParameters);
  const { authorization } = eventHeadersSchema.parse(event.headers);
  const decodedToken = jwtDecode<{ username: string }>(authorization);
  const { question } = eventBodySchema.parse(JSON.parse(event.body || "{}"));
  const userId = decodedToken.username;

  const game = await getGame({ userId, gameId });

  // Early return if game not found
  if (!game) {
    return {
      statusCode: 404,
      body: JSON.stringify({ error: "Game not found" }),
    };
  }

  // Early return if game is over
  if (game.currentQuestion >= game.maxQuestions) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "Game is over" }),
    };
  }

  const history = game.history
    .map((item) => {
      const question = item.question;
      const answer = item.answer;
      return `Question: "${question}" --> Réponse: "${answer}"`;
    })
    .join("\n");

  const testContext = `En octobre 1958, le pape Pie XII décède au palais de Castel Gandolfo de Rome. Son médecin personnel, Dr Riccardo Galeazzi-Lisi, décide d'employer une méthode expérimentale : il enduit le corps d'huiles, de résines et l'enveloppe dans du plastique au lieu d'enlever les organes internes pour stopper la décomposition.

  Résultat : une chaleur d'automne humide, aucun refroidissement et un corps scellé favorisent la putréfaction. Des bactéries produisent du gaz à l'intérieur du cadavre. Quelques jours plus tard, la poitrine se dilate, une odeur nauséabonde envahit la salle et, selon les témoins, le corps a subitement explosé lors de son transport vers la basilique Saint-Pierre. La peau devient verdâtre, le visage se couvre de rides, et plusieurs gardes suisses, incommodés, s'évanouissent.

  Les cardinaux sont obligés de confisquer l'embaumement : pour éviter un nouveau scandale, le corps est ré-embaumé la nuit et masqué avec un masque de cire et argent avant d'être présenté neuf jours de plus aux fidèles.

  Le Dr Galeazzi-Lisi est immédiatement renvoyé, radié de l'Ordre des médecins et exclu du Vatican.`;

  const prompt = getPrompt({ question, context: testContext, history });

  try {
    const bedrockResponse = await getBedrockResponse({ prompt });

    // Update game
    await dynamoClient.send(
      new UpdateItemCommand({
        TableName: Resource.UserGames.name,
        Key: marshall({ userId, gameId }),
        UpdateExpression:
          "ADD currentQuestion :inc SET history = list_append(history, :newEntry)",
        ExpressionAttributeValues: {
          ":inc": { N: "1" },
          ":newEntry": {
            L: [
              {
                M: marshall({
                  question,
                  answer: bedrockResponse,
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                }),
              },
            ],
          },
        },
      }),
    );

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: bedrockResponse,
        questionsLeft: game.maxQuestions - game.currentQuestion - 1,
      }),
    };
  } catch (error: any) {
    console.error(`ERROR: Can't invoke. Reason: ${error.message}`);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message }),
    };
  }
};
