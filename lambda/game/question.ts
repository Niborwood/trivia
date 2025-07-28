import {
  BedrockRuntimeClient,
  ConversationRole,
  ConverseCommand,
} from "@aws-sdk/client-bedrock-runtime";
import { getPrompt } from "../utils/prompt";
import type { APIGatewayEvent } from "aws-lambda";
import z from "zod";
import { Resource } from "sst/resource";
import {
  DynamoDBClient,
  GetItemCommand,
  UpdateItemCommand,
} from "@aws-sdk/client-dynamodb";

const TEST = true;

const eventBodySchema = z.object({
  question: z.string(),
  gameId: z.string().uuid(),
  userId: z.string(),
});

const gameSchema = z.object({
  userId: z.string(),
  gameId: z.string().uuid(),
  maxQuestions: z.number(),
  currentQuestion: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
  history: z.array(
    z.object({
      question: z.string(),
      answer: z.string().nullable(),
    }),
  ),
});

export const handler = async (event: APIGatewayEvent) => {
  console.log("--- RS EVENT", event.body);
  const { question, gameId, userId } = eventBodySchema.parse(
    JSON.parse(event.body || "{}"),
  );

  console.log("DECODE TOKEN", event.headers.Authorization);

  const dynamoClient = new DynamoDBClient({ region: "eu-west-3" });

  const game = await dynamoClient.send(
    new GetItemCommand({
      TableName: Resource.UserGames.name,
      Key: {
        userId: { S: userId },
        gameId: { S: gameId },
      },
    }),
  );

  // Early return if game not found
  if (!game.Item) {
    return {
      statusCode: 404,
      body: JSON.stringify({ error: "Game not found" }),
    };
  }

  // Early return if game is over
  if (
    game.Item.currentQuestion.N &&
    game.Item.maxQuestions.N &&
    game.Item.currentQuestion.N >= game.Item.maxQuestions.N
  ) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "Game is over" }),
    };
  }

  const history = game.Item.history.L?.filter(
    (item) => item.M?.answer.S && item.M?.question.S,
  )
    .map((item) => {
      const question = item.M?.question.S;
      const answer = item.M?.answer.S;
      return `Question: "${question}" --> Réponse: "${answer}"`;
    })
    .join("\n");

  const bedrockClient = new BedrockRuntimeClient({ region: "eu-west-3" });

  const modelId = "eu.amazon.nova-micro-v1:0";

  const testContext = `En octobre 1958, le pape Pie XII décède au palais de Castel Gandolfo de Rome. Son médecin personnel, Dr Riccardo Galeazzi‑Lisi, décide d'employer une méthode expérimentale : il enduit le corps d'huiles, de résines et l'enveloppe dans du plastique au lieu d'enlever les organes internes pour stopper la décomposition.

  Résultat : une chaleur d'automne humide, aucun refroidissement et un corps scellé favorisent la putréfaction. Des bactéries produisent du gaz à l'intérieur du cadavre. Quelques jours plus tard, la poitrine se dilate, une odeur nauséabonde envahit la salle et, selon les témoins, le corps a subitement explosé lors de son transport vers la basilique Saint‑Pierre. La peau devient verdâtre, le visage se couvre de rides, et plusieurs gardes suisses, incommodés, s'évanouissent.

  Les cardinaux sont obligés de confisquer l'embaumement : pour éviter un nouveau scandale, le corps est ré-embaumé la nuit et masqué avec un masque de cire et argent avant d'être présenté neuf jours de plus aux fidèles.

  Le Dr Galeazzi-Lisi est immédiatement renvoyé, radié de l'Ordre des médecins et exclu du Vatican.`;

  const message = {
    content: [
      {
        text: TEST
          ? `Réponds UNIQUEMENT "Test"`
          : getPrompt({ question, context: testContext, history }),
      },
    ],
    role: ConversationRole.USER,
  };

  const request = {
    modelId,
    messages: [message],
    inferenceConfig: {
      maxTokens: 10, // The maximum response length
      temperature: 0.1, // Using temperature for randomness control
    },
  };

  try {
    const response = await bedrockClient.send(new ConverseCommand(request));

    // Update game
    await dynamoClient.send(
      new UpdateItemCommand({
        TableName: Resource.UserGames.name,
        Key: {
          userId: { S: userId },
          gameId: { S: gameId },
        },
        UpdateExpression: "ADD currentQuestion :inc",
        ExpressionAttributeValues: {
          ":inc": { N: "1" },
        },
      }),
    );
    return {
      statusCode: 200,
      body: JSON.stringify({
        message: response.output?.message?.content?.[0]?.text,
      }),
    };
  } catch (error: any) {
    console.error(`ERROR: Can't invoke '${modelId}'. Reason: ${error.message}`);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message }),
    };
  }
};
