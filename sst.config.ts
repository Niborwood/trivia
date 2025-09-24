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

    // ---- Cognito
    const userPool = new sst.aws.CognitoUserPool("MyUserPool", {
      usernames: ["email"],
      transform: {
        userPool: {
          autoVerifiedAttributes: ["email"],
          signInPolicy: {
            allowedFirstAuthFactors: ["EMAIL_OTP", "PASSWORD"],
          },
        },
      },
    });
    const userPoolClient = userPool.addClient("Web", {
      transform: {
        client: {
          explicitAuthFlows: ["ALLOW_USER_AUTH"],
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
    const userGamesTable = new sst.aws.Dynamo("UserGames", {
      fields: {
        userId: "string", // Partition Key
        storyId: "string", // Sort Key
      },
      primaryIndex: {
        hashKey: "userId",
        rangeKey: "storyId",
      },
    });

    const storiesTable = new sst.aws.Dynamo("Stories", {
      fields: {
        storyId: "string", // Partition Key
      },
      primaryIndex: {
        hashKey: "storyId",
      },
    });

    // ---- API Gateway + Lambda
    const api = new sst.aws.ApiGatewayV2("Api", {
      cors: {
        allowOrigins: [
          "http://localhost:1809",
          "https://d2m04nog45qaci.cloudfront.net",
          "https://trivia.flare-asso.com",
        ],
      },
    });
    const authorizer = api.addAuthorizer({
      name: "myCognitoAuthorizer",
      jwt: {
        issuer: $interpolate`https://cognito-idp.${aws.getRegionOutput().name}.amazonaws.com/${userPool.id}`,
        audiences: [userPoolClient.id],
      },
    });

    // POST /game/start
    const gameStartLambda = new sst.aws.Function("GameStart", {
      handler: "src/lambda/game/start.handler",
      link: [userGamesTable, storiesTable],
    });
    api.route("POST /game/start", gameStartLambda.arn, {
      auth: {
        jwt: {
          authorizer: authorizer.id,
        },
      },
    });

    // GET /game/$storyId/info
    const gameInfoLambda = new sst.aws.Function("GameInfo", {
      handler: "src/lambda/game/info.handler",
      link: [userGamesTable],
    });
    api.route("GET /game/{storyId}/info", gameInfoLambda.arn, {
      auth: {
        jwt: {
          authorizer: authorizer.id,
        },
      },
    });

    // POST /game/$storyId/question
    const gameQuestionLambda = new sst.aws.Function("GameQuestion", {
      handler: "src/lambda/game/question.handler",
      link: [userGamesTable],
      permissions: [
        {
          actions: ["bedrock:InvokeModel"],
          resources: ["*"],
        },
      ],
    });
    api.route("POST /game/{storyId}/question", gameQuestionLambda.arn, {
      auth: {
        jwt: {
          authorizer: authorizer.id,
        },
      },
    });

    // POST /game/$storyId/answer
    const gameAnswerLambda = new sst.aws.Function("GameAnswer", {
      handler: "src/lambda/game/answer.handler",
      link: [userGamesTable],
      permissions: [
        {
          actions: ["bedrock:InvokeModel"],
          resources: ["*"],
        },
      ],
    });
    api.route("POST /game/{storyId}/answer", gameAnswerLambda.arn, {
      auth: {
        jwt: {
          authorizer: authorizer.id,
        },
      },
    });

    // GET /game/$storyId/completed
    const gameCompletedLambda = new sst.aws.Function("GameCompleted", {
      handler: "src/lambda/game/completed.handler",
      link: [userGamesTable],
    });
    api.route("GET /game/{storyId}/completed", gameCompletedLambda.arn, {
      auth: {
        jwt: {
          authorizer: authorizer.id,
        },
      },
    });

    // POST /user/create
    const userCreateLambda = new sst.aws.Function("UserCreate", {
      handler: "src/lambda/user/create.handler",
      link: [userPool],
    });
    api.route("POST /user/create", userCreateLambda.arn);

    // GET /user/$userId/games
    const userGamesLambda = new sst.aws.Function("UserGamesLambda", {
      handler: "src/lambda/user/games.handler",
      link: [userGamesTable],
    });
    api.route("GET /user/{userId}/games", userGamesLambda.arn, {
      auth: {
        jwt: {
          authorizer: authorizer.id,
        },
      },
    });

    // GET /stories
    const storiesLambda = new sst.aws.Function("StoriesLambda", {
      handler: "src/lambda/stories.handler",
      link: [storiesTable],
    });
    api.route("GET /stories", storiesLambda.arn, {
      auth: {
        jwt: {
          authorizer: authorizer.id,
        },
      },
    });

    // ---- Static Site (S3 + CloudFront)
    new sst.aws.StaticSite("WebSite", {
      domain: $app.stage === "production" ? "trivia.flare-asso.com" : undefined,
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
        VITE_STAGE: $app.stage,
      },
    });
  },
});
