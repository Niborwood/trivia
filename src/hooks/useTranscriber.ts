import {
  StartStreamTranscriptionCommand,
  TranscribeStreamingClient,
} from "@aws-sdk/client-transcribe-streaming";
import { fromCognitoIdentityPool } from "@aws-sdk/credential-provider-cognito-identity";
import MicrophoneStream from "microphone-stream";
import { useEffect, useRef, useState } from "react";
import { wait } from "@/utils";

const SAMPLE_RATE = 44100;
const AUDIO_MAX_DURATION = 5000;
const INTERVAL_DURATION =
  import.meta.env.VITE_STAGE === "production" ? 100 : 1_000;

const encodePCMChunk = (chunk: Buffer) => {
  const input = MicrophoneStream.toRaw(chunk);
  let offset = 0;
  const buffer = new ArrayBuffer(input.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < input.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, input[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return Buffer.from(buffer);
};

export const useTranscriber = ({
  callback,
}: {
  callback: (transcript: string) => any;
}) => {
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [duration, setDuration] = useState(AUDIO_MAX_DURATION);
  const transcriptRef = useRef("");
  const [isStopping, setIsStopping] = useState(false);
  const [microphoneStream, setMicrophoneStream] =
    useState<MicrophoneStream | null>(null);
  const autoStopTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  console.log("--- RS TRANSCRIPT MAIN", transcriptRef.current);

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

  const startTranscribing = async () => {
    setIsProcessing(true);
    setDuration(AUDIO_MAX_DURATION);
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
    });
    const micStream = new MicrophoneStream();
    micStream.setStream(stream);
    setMicrophoneStream(micStream);

    const idToken = localStorage.getItem("idToken");
    if (!idToken) return;

    // Create abort controller for the transcription
    abortControllerRef.current = new AbortController();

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

    const intervalId = setInterval(() => {
      if (isStopping) {
        return;
      }

      setDuration((prev) => prev - INTERVAL_DURATION);
    }, INTERVAL_DURATION);

    // Set up auto-stop timeout
    autoStopTimeoutRef.current = setTimeout(async () => {
      console.log("--- RS AUTO-STOPPING TRANSCRIBING after 5 seconds");
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      // Stop the microphone stream immediately
      console.log("--- RS STOPPING TRANSCRIBING", transcriptRef.current);
      await stopTranscribing(micStream);
    }, AUDIO_MAX_DURATION);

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
          // Check if transcription was aborted
          if (abortControllerRef.current?.signal.aborted) {
            break;
          }

          if (
            event.TranscriptEvent?.Transcript?.Results?.[0]?.Alternatives?.[0]
              ?.Transcript
          ) {
            transcriptRef.current =
              event.TranscriptEvent.Transcript.Results[0].Alternatives[0].Transcript;
          }
        }
      }
    } catch (error: any) {
      if (error.name === "AbortError") {
        console.log("--- RS TRANSCRIPTION ABORTED");
      } else {
        console.log("--- RS ERROR WHILE SENDING TRANSCRIPT", error);
      }
      stopTranscribing();
    } finally {
      // Clear the interval if the transcription ends naturally
      clearInterval(intervalId);
    }
  };

  const stopTranscribing = async (micStream?: MicrophoneStream) => {
    console.log("--- RS STOPPING TRANSCRIBING");
    setIsStopping(true);
    setIsTranscribing(false);

    // Artificially wait 2 seconds to let the transcription finish
    await wait(2000);

    setIsStopping(false);

    // Clear the auto-stop timeout if it exists
    if (autoStopTimeoutRef.current) {
      clearTimeout(autoStopTimeoutRef.current);
      autoStopTimeoutRef.current = null;
    }

    // Abort the transcription if it's running
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    console.log("--- RS TRANSCRIPT", transcriptRef.current);

    // Callback with the transcript to process final sentence
    if (transcriptRef.current) {
      await callback(transcriptRef.current);
    }

    // micStream?.stop();
    microphoneStream?.stop();

    setMicrophoneStream(null);
    setDuration(AUDIO_MAX_DURATION);
    transcriptRef.current = "";

    setIsProcessing(false);
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (autoStopTimeoutRef.current) {
        clearTimeout(autoStopTimeoutRef.current);
      }
    };
  }, []);

  return {
    isTranscribing,
    isProcessing,
    transcript: transcriptRef.current,
    startTranscribing,
    stopTranscribing,
    duration,
    isStopping,
  };
};
