import {
  TranscribeStreamingClient,
  StartStreamTranscriptionCommand,
} from "@aws-sdk/client-transcribe-streaming";
import { fromCognitoIdentityPool } from "@aws-sdk/credential-provider-cognito-identity";
import MicrophoneStream from "microphone-stream";
import { useCallback, useEffect, useState } from "react";
import { useCognito } from "./useCognito";

const SAMPLE_RATE = 44100;
const AUDIO_MAX_DURATION = 5000;

const encodePCMChunk = (chunk: Buffer) => {
  const input = MicrophoneStream.toRaw(chunk);
  let offset = 0;
  const buffer = new ArrayBuffer(input.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < input.length; i++, offset += 2) {
    let s = Math.max(-1, Math.min(1, input[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return Buffer.from(buffer);
};

export const useTranscriber = ({ gameId }: { gameId: string }) => {
  const { user } = useCognito();
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [duration, setDuration] = useState(AUDIO_MAX_DURATION);
  const [transcript, setTranscript] = useState("");
  const [answer, setAnswer] = useState("");
  const [microphoneStream, setMicrophoneStream] =
    useState<MicrophoneStream | null>(null);

  console.log("--- RS TRANSCRIPT", transcript);

  useEffect(() => {
    const runEffect = async () => {
      const idToken = localStorage.getItem("idToken");
      if (!idToken) return;
    };

    runEffect();
  }, []);

  const getAudioStream = async function* (stream: MicrophoneStream) {
    for await (const chunk of stream as any) {
      if (chunk.length <= SAMPLE_RATE) {
        yield {
          AudioEvent: {
            AudioChunk: encodePCMChunk(chunk),
          },
        };
      }
    }
  };

  const handleTranscript = useCallback(
    async (transcript: string) => {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/game/question`,
        {
          method: "POST",
          body: JSON.stringify({
            question: transcript,
            gameId,
            userId: user?.username,
          }),
          headers: {
            Authorization: `Bearer ${localStorage.getItem("idToken")}`,
          },
        },
      );
      const { message: answer } = await response.json();
      console.log("--- ANSWER", answer);
      setAnswer(answer);
    },
    [gameId, user?.username],
  );

  const startTranscribing = async () => {
    setIsProcessing(true);
    setAnswer("");
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
    });
    const micStream = new MicrophoneStream();
    micStream.setStream(stream);
    setMicrophoneStream(micStream);

    const idToken = localStorage.getItem("idToken");
    if (!idToken) return;

    const transcribeClient = new TranscribeStreamingClient({
      region: "eu-west-2",
      credentials: fromCognitoIdentityPool({
        clientConfig: {
          region: import.meta.env.VITE_AWS_REGION,
        },
        identityPoolId: import.meta.env.VITE_IDENTITY_POOL_ID,
        logins: {
          [`cognito-idp.${import.meta.env.VITE_AWS_REGION}.amazonaws.com/${import.meta.env.VITE_USER_POOL_ID}`]:
            idToken,
        },
      }),
    });

    // Set up timeout to stop transcribing after 5 seconds
    const timeoutId = setTimeout(() => {
      stopTranscribing();
    }, AUDIO_MAX_DURATION);

    const intervalId = setInterval(() => {
      setDuration((prev) => prev - 100);
    }, 100);

    setIsTranscribing(true);

    try {
      const startStreamTranscriptionCommand =
        new StartStreamTranscriptionCommand({
          LanguageCode: "fr-FR",
          MediaEncoding: "pcm",
          MediaSampleRateHertz: SAMPLE_RATE,
          AudioStream: getAudioStream(micStream),
        });

      const response = await transcribeClient.send(
        startStreamTranscriptionCommand,
      );

      if (response.TranscriptResultStream) {
        for await (const event of response.TranscriptResultStream) {
          if (
            event.TranscriptEvent?.Transcript?.Results?.[0]?.Alternatives?.[0]
              ?.Transcript
          ) {
            setTranscript(
              event.TranscriptEvent.Transcript.Results[0].Alternatives[0]
                .Transcript,
            );
          }
        }
      }
    } catch (error) {
      console.log("--- RS ERROR WHILE SENDING TRANSCRIPT", error);
      stopTranscribing();
    } finally {
      // Clear the timeout if the transcription ends naturally
      clearTimeout(timeoutId);
      clearInterval(intervalId);
    }
  };

  const stopTranscribing = async () => {
    console.log("--- RS STOPPING TRANSCRIBING");
    setDuration(AUDIO_MAX_DURATION);
    setIsTranscribing(false);

    // if (transcript) {
    await handleTranscript(transcript || "Est-ce que ça se passe à Rome ?");
    // }

    microphoneStream?.stop();
    setMicrophoneStream(null);
    setTranscript("");

    setIsProcessing(false);
  };

  return {
    isTranscribing,
    isProcessing,
    transcript,
    startTranscribing,
    stopTranscribing,
    duration,
    answer,
  };
};
