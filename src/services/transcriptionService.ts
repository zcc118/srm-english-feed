export type TranscriptionResult = {
  transcript: string;
};

export async function requestTranscription(audio: Blob): Promise<TranscriptionResult> {
  const formData = new FormData();
  formData.append('audio', audio, `answer-${Date.now()}.${getExtension(audio.type)}`);

  const response = await fetch('/api/transcribe', {
    method: 'POST',
    body: formData
  });

  const payload = (await response.json().catch(() => null)) as TranscriptionResult | { error?: string } | null;

  if (!response.ok) {
    throw new Error(payload && 'error' in payload && payload.error ? payload.error : 'Unable to transcribe audio.');
  }

  if (!payload || !('transcript' in payload) || typeof payload.transcript !== 'string') {
    throw new Error('The transcription response was invalid.');
  }

  return payload;
}

function getExtension(mimeType: string) {
  if (mimeType.includes('mp4')) {
    return 'mp4';
  }

  if (mimeType.includes('ogg')) {
    return 'ogg';
  }

  if (mimeType.includes('mpeg') || mimeType.includes('mp3')) {
    return 'mp3';
  }

  return 'webm';
}
