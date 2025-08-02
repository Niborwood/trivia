import { DynamoDBClient, GetItemCommand } from "@aws-sdk/client-dynamodb";
import { marshall } from "@aws-sdk/util-dynamodb";
import type { APIGatewayProxyEventV2WithJWTAuthorizer } from "aws-lambda";
import { Resource } from "sst/resource";
import { getUserData } from "../utils/dynamo";

export const handler = async (
  event: APIGatewayProxyEventV2WithJWTAuthorizer,
) => {
  const { username: userId } = getUserData(event.requestContext.authorizer);
  const dynamoClient = new DynamoDBClient({ region: "eu-west-3" });

  const games = await dynamoClient.send(
    new GetItemCommand({
      TableName: Resource.UserGames.name,
      Key: marshall({ userId }),
    }),
  );

  return {
    statusCode: 200,
    body: JSON.stringify(games),
  };
};
