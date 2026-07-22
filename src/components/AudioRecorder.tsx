import { useRef, useState } from 'react';
import { requestTranscription } from '../services/transcriptionService';

type AudioRecorderProps = {
  disabled: boolean;
  onTranscript: (transcript: string) => void;
};

const MIME_TYPE_CANDIDATES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];

function getSupportedMimeType() {
  return MIME_TYPE_CANDIDATES.find((mimeType) => MediaRecorder.isTypeSupported(mimeType));
}

export function AudioRecorder({ disabled, onTranscript }: AudioRecorderProps) {
  const [recordingState, setRecordingState] = useState<'idle' | 'recording' | 'transcribing'>('idle');
  const [error, setError] = useState('');
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const cancelRef = useRef(false);

  async function startRecording() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Recording is not supported in this browser.');
      return;
    }

    setError('');
    cancelRef.current = false;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = getSupportedMimeType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);

      streamRef.current = stream;
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const recordedType = recorder.mimeType || mimeType || 'audio/webm';
        const audio = new Blob(chunksRef.current, { type: recordedType });
        cleanupRecorder();

        if (cancelRef.current) {
          setRecordingState('idle');
          return;
        }

        void transcribe(audio);
      };

      recorder.start();
      setRecordingState('recording');
    } catch {
      cleanupRecorder();
      setRecordingState('idle');
      setError('Microphone access was denied or unavailable.');
    }
  }

  function stopRecording() {
    if (recorderRef.current?.state === 'recording') {
      setRecordingState('transcribing');
      recorderRef.current.stop();
    }
  }

  function cancelRecording() {
    cancelRef.current = true;
    if (recorderRef.current?.state === 'recording') {
      recorderRef.current.stop();
    } else {
      cleanupRecorder();
      setRecordingState('idle');
    }
  }

  async function transcribe(audio: Blob) {
    if (!audio.size) {
      setRecordingState('idle');
      setError('No audio was recorded.');
      return;
    }

    try {
      const result = await requestTranscription(audio);
      onTranscript(result.transcript);
      setError('');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to transcribe audio.');
    } finally {
      setRecordingState('idle');
    }
  }

  function cleanupRecorder() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
    chunksRef.current = [];
  }

  const isRecording = recordingState === 'recording';
  const isTranscribing = recordingState === 'transcribing';

  return (
    <div className="recorder-panel">
      <div className="recorder-actions" aria-label="Audio recording controls">
        {!isRecording ? (
          <button className="record-button" type="button" onClick={startRecording} disabled={disabled || isTranscribing}>
            {isTranscribing ? 'Uploading Audio...' : 'Record'}
          </button>
        ) : (
          <>
            <button className="stop-button" type="button" onClick={stopRecording}>
              Stop
            </button>
            <button className="cancel-button" type="button" onClick={cancelRecording}>
              Cancel
            </button>
          </>
        )}
      </div>
      {isRecording ? <p className="recorder-status">Recording...</p> : null}
      {isTranscribing ? <p className="recorder-status">Transcribing with Gemini...</p> : null}
      {error ? <p className="recorder-error">{error}</p> : null}
    </div>
  );
}
