import { DynamoDBClient, GetItemCommand } from "@aws-sdk/client-dynamodb";
import type { APIGatewayEvent } from "aws-lambda";
import { Resource } from "sst/resource";

export const handler = async (event: APIGatewayEvent) => {
  console.log("--- EVENT", event);
  const { userId } = event.pathParameters;
  const dynamoClient = new DynamoDBClient({ region: "eu-west-3" });
  const games = await dynamoClient.send(
    new GetItemCommand({
      TableName: Resource.UserGames.name,
      Key: { userId: { S: userId } },
    }),
  );

  return {
    statusCode: 200,
    body: JSON.stringify(games),
  };
};
