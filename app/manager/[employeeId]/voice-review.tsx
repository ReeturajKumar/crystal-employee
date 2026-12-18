"use client";

import { useEffect, useRef, useState } from "react";
import { draftFromVoice } from "@/app/manager/[employeeId]/actions";
import { Icon } from "@/components/icon";
import type { VoiceDraft } from "@/lib/review-ai";

const MAX_SECONDS = 90;
const BAR_COUNT = 32;

type Status =
  | { name: "idle"; message?: string }
  | { name: "recording"; seconds: number }
  | { name: "working" }
  | { name: "failed"; message: string };

// The browser's speech-to-text. Chrome and Edge have it (prefixed); Firefox doesn't.
type Recognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: (event: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
};
type RecognitionClass = new () => Recognition;

function getRecognitionClass() {
  const scope = window as unknown as Record<string, RecognitionClass | undefined>;
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
}

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

type VoiceReviewProps = {
  onDraft: (draft: VoiceDraft) => void;
  onBusyChange: (busy: boolean) => void;
};

/**
 * Opens a listening window: live waveform and live transcript while the manager talks.
 * The recording itself goes to Gemini, which turns it into scores and a comment.
 */
export function VoiceReview({ onDraft, onBusyChange }: VoiceReviewProps) {
  const [status, setStatus] = useState<Status>({ name: "idle" });
  const [transcript, setTranscript] = useState({ final: "", interim: "" });
  const [hasLiveText, setHasLiveText] = useState(true);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const barsRef = useRef<HTMLDivElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const stopListeningRef = useRef<() => void>(() => {});
  const cancelledRef = useRef(false);

  useEffect(() => onBusyChange(status.name !== "idle"), [status.name, onBusyChange]);

  // Count up while recording, and stop at the limit.
  useEffect(() => {
    if (status.name !== "recording") return;
    if (status.seconds >= MAX_SECONDS) {
      recorderRef.current?.stop();
      return;
    }
    const timer = setTimeout(
      () =>
        setStatus((current) =>
          current.name === "recording" ? { ...current, seconds: current.seconds + 1 } : current,
        ),
      1000,
    );
    return () => clearTimeout(timer);
  }, [status]);

  // Leaving the page mid-recording must release the microphone.
  useEffect(() => {
    const dialog = dialogRef.current;
    return () => {
      cancelledRef.current = true;
      stopListeningRef.current();
      dialog?.close();
    };
  }, []);

  async function start() {
    dialogRef.current?.showModal();
    setTranscript({ final: "", interim: "" });
    cancelledRef.current = false;

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setStatus({ name: "failed", message: "Allow microphone access in your browser to record." });
      return;
    }

    // Waveform: read the mic level every frame and set the bar heights directly.
    const audio = new AudioContext();
    const analyser = audio.createAnalyser();
    analyser.fftSize = 128;
    audio.createMediaStreamSource(stream).connect(analyser);
    const levels = new Uint8Array(analyser.frequencyBinCount);
    let frame = requestAnimationFrame(function draw() {
      analyser.getByteFrequencyData(levels);
      barsRef.current?.childNodes.forEach((bar, index) => {
        const level = levels[index + 2] / 255;
        // `scale`, not `transform`: Tailwind's scale-y class sets `scale`, and the two would multiply.
        (bar as HTMLElement).style.scale = `1 ${Math.max(0.08, level)}`;
      });
      frame = requestAnimationFrame(draw);
    });

    // Live transcript, where the browser can do it. Gemini still hears the real recording.
    const RecognitionClass = getRecognitionClass();
    setHasLiveText(!!RecognitionClass);
    let recognition: Recognition | null = null;
    if (RecognitionClass) {
      recognition = new RecognitionClass();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = navigator.language;
      recognition.onresult = (event) => {
        let final = "";
        let interim = "";
        for (const result of Array.from(event.results)) {
          if (result.isFinal) final += result[0].transcript;
          else interim += result[0].transcript;
        }
        setTranscript({ final, interim });
      };
      // Chrome ends it after a pause; carry on while still recording.
      recognition.onend = () => {
        if (recorderRef.current?.state === "recording") recognition?.start();
      };
      recognition.start();
    }

    stopListeningRef.current = () => {
      cancelAnimationFrame(frame);
      recognition?.stop();
      stream.getTracks().forEach((track) => track.stop());
      void audio.close();
      if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    };

    // Opus keeps 90 seconds well under the upload limit; Safari only records MP4.
    const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
      ? "audio/webm;codecs=opus"
      : "";
    const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 32_000 });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.onstop = async () => {
      recorderRef.current = null;
      stopListeningRef.current();
      if (cancelledRef.current) return;
      setStatus({ name: "working" });

      const formData = new FormData();
      formData.append("audio", new Blob(chunks, { type: recorder.mimeType }), "review");
      try {
        const result = await draftFromVoice(formData);
        if ("error" in result) {
          setStatus({ name: "failed", message: result.error });
          return;
        }
        onDraft(result.draft);
        dialogRef.current?.close();
        setStatus({ name: "idle", message: "Filled in from your recording. Check it before saving." });
      } catch {
        setStatus({ name: "failed", message: "Couldn't reach the server. Check your connection and try again." });
      }
    };

    recorderRef.current = recorder;
    recorder.start();
    setStatus({ name: "recording", seconds: 0 });
  }

  function cancel() {
    cancelledRef.current = true;
    stopListeningRef.current();
    dialogRef.current?.close();
    setStatus({ name: "idle" });
  }

  const heard = transcript.final + transcript.interim;

  return (
    <div className="rounded-lg border border-neutral-200 p-3">
      <div className="flex items-center gap-3">
        <span className="hidden size-9 shrink-0 items-center justify-center rounded-lg bg-black text-white sm:flex">
          <Icon name="mic" className="size-4.5" />
        </span>
        <div className="mr-auto min-w-0">
          <p className="truncate text-sm font-medium">Speak the review</p>
          <p className="hidden text-xs text-neutral-600 sm:block">
            AI fills in the scores and comment. You check them before saving.
          </p>
        </div>
        <button
          type="button"
          onClick={start}
          disabled={status.name !== "idle"}
          className="flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 sm:px-4 text-sm font-medium hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60"
        >
          <Icon name="mic" className="size-4" />
          Record
        </button>
      </div>
      {status.name === "idle" && status.message && (
        <p aria-live="polite" className="mt-2 border-t border-neutral-200 pt-2 text-xs text-neutral-700">
          {status.message}
        </p>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby="voice-title"
        // Esc would close it mid-recording, so treat it as Cancel.
        onCancel={(event) => {
          event.preventDefault();
          if (status.name !== "working") cancel();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white text-neutral-950 shadow-xl backdrop:bg-black/50"
      >
        <div className="flex flex-col items-center px-6 pt-8 pb-6 text-center">
          <div className="relative flex size-20 items-center justify-center">
            {status.name === "recording" && (
              <span className="absolute inset-0 animate-ping rounded-full bg-black/10" />
            )}
            <span
              className={`relative flex size-16 items-center justify-center rounded-full text-white ${
                status.name === "failed" ? "bg-neutral-400" : "bg-black"
              }`}
            >
              <Icon name="mic" className="size-7" />
            </span>
          </div>

          <h2 id="voice-title" className="mt-4 text-lg font-medium">
            {status.name === "working"
              ? "Writing your draft…"
              : status.name === "failed"
                ? "Something went wrong"
                : "Listening…"}
          </h2>
          <p className="text-sm text-neutral-600" aria-live="polite">
            {status.name === "recording"
              ? `${formatTime(status.seconds)} / ${formatTime(MAX_SECONDS)} · Say a score for each area and what to tell the employee`
              : status.name === "working"
                ? "AI is picking the scores and writing the comment."
                : status.name === "failed"
                  ? status.message
                  : "Starting the microphone…"}
          </p>

          <div
            ref={barsRef}
            aria-hidden
            className={`mt-5 flex h-12 items-center gap-1 transition-opacity ${
              status.name === "recording" ? "" : "opacity-30"
            }`}
          >
            {Array.from({ length: BAR_COUNT }, (_, index) => (
              <span
                key={index}
                className={`h-full w-1 origin-center scale-y-[0.08] rounded-full bg-black transition-transform duration-75 ${
                  status.name === "working" ? "animate-pulse" : ""
                }`}
              />
            ))}
          </div>

          <div className="mt-5 h-32 w-full overflow-y-auto rounded-xl bg-neutral-50 px-4 py-3 text-left text-sm">
            {heard ? (
              <p>
                {transcript.final}
                <span className="text-neutral-500">{transcript.interim}</span>
              </p>
            ) : (
              <p className="text-neutral-500">
                {hasLiveText
                  ? "What you say appears here as you talk."
                  : "Live text isn't available in this browser. Your recording is still used."}
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-neutral-200 px-5 py-3">
          {status.name === "failed" ? (
            <>
              <button
                type="button"
                onClick={cancel}
                className="cursor-pointer rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                Close
              </button>
              <button
                type="button"
                onClick={start}
                className="cursor-pointer rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                Try again
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={cancel}
                disabled={status.name === "working"}
                className="cursor-pointer rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => recorderRef.current?.stop()}
                disabled={status.name !== "recording"}
                className="flex cursor-pointer items-center gap-2 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:bg-neutral-400"
              >
                <Icon name="stop" className="size-4" />
                {status.name === "working" ? "Working…" : "Done"}
              </button>
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
