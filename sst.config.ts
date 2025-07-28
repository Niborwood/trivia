/// <reference path="./.sst/platform/config.d.ts" />

// import { $config } from ".sst/platform/src/config";

export default $config({
  app(input) {
    return {
      name: "blackgpt",
      removal: input?.stage === "production" ? "retain" : "remove",
      protect: ["production"].includes(input?.stage),
      home: "aws",
      providers: {
        aws: {
          region: "eu-west-3",
          version: "7.1.0",
        },
      },
    };
  },
  async run() {
    // Bedrock
    new aws.cloudwatch.LogGroup("Logs", {
      name: $interpolate`/${$app.name}/${$app.stage}/bedrockLogs`,
      tags: {
        stage: $app.stage,
        app: $app.name,
      },
    });

    new aws.bedrock.AgentPrompt("AgentPrompt", {});

    // ---- Cognito
    const userPool = new sst.aws.CognitoUserPool("MyUserPool", {
      usernames: ["email"],
    });
    const userPoolClient = userPool.addClient("Web", {
      transform: {
        client: {
          explicitAuthFlows: ["USER_PASSWORD_AUTH"],
        },
      },
    });

    const identityPool = new sst.aws.CognitoIdentityPool("MyIdentityPool", {
      userPools: [
        {
          userPool: userPool.id,
          client: userPoolClient.id,
        },
      ],
      permissions: {
        authenticated: [
          {
            actions: [
              "transcribe:StartStreamTranscription",
              "transcribe:StartStreamTranscriptionWebSocket",
            ],
            resources: ["*"],
          },
        ],
      },
    });

    // ---- DynamoDB
    const userGames = new sst.aws.Dynamo("UserGames", {
      fields: {
        userId: "string", // Partition Key
        gameId: "string", // Sort Key
      },
      primaryIndex: {
        hashKey: "userId",
        rangeKey: "gameId",
      },
    });

    // ---- API Gateway + Lambda
    const api = new sst.aws.ApiGatewayV2("Api", {
      cors: {
        allowOrigins: ["http://localhost:1809"],
      },
    });
    const authorizer = api.addAuthorizer({
      name: "myCognitoAuthorizer",
      jwt: {
        issuer: $interpolate`https://cognito-idp.${aws.getRegionOutput().name}.amazonaws.com/${userPool.id}`,
        audiences: [userPoolClient.id],
      },
    });

    api.route("GET /", "lambda/hello.handler", {
      auth: {
        jwt: {
          authorizer: authorizer.id,
        },
      },
    });

    // POST /game/start
    const gameStart = new sst.aws.Function("GameStart", {
      handler: "lambda/game/start.handler",
      link: [userGames],
    });
    api.route("POST /game/start", gameStart.arn, {
      auth: {
        jwt: {
          authorizer: authorizer.id,
        },
      },
    });

    // POST /game/question
    const gameQuestion = new sst.aws.Function("GameQuestion", {
      handler: "lambda/game/question.handler",
      link: [userGames],
      permissions: [
        {
          actions: ["bedrock:InvokeModel"],
          resources: ["*"],
        },
      ],
    });
    api.route("POST /game/question", gameQuestion.arn, {
      auth: {
        jwt: {
          authorizer: authorizer.id,
        },
      },
    });

    // ---- Static Site (S3 + CloudFront)
    new sst.aws.StaticSite("WebSite", {
      build: {
        command: "npm run build",
        output: "dist",
      },
      environment: {
        VITE_USER_POOL_ID: userPool.id,
        VITE_IDENTITY_POOL_ID: identityPool.id,
        VITE_AWS_REGION: aws.Region.EUWest3,
        VITE_USER_POOL_CLIENT_ID: userPoolClient.id,
        VITE_API_URL: api.url,
      },
    });
  },
});
