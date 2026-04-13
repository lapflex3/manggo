export async function startRecording(): Promise<MediaRecorder> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mediaRecorder = new MediaRecorder(stream);
  return mediaRecorder;
}

export function stopRecording(mediaRecorder: MediaRecorder): Promise<{ blob: Blob, base64: string }> {
  return new Promise((resolve) => {
    const chunks: Blob[] = [];
    mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'audio/webm' });
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve({ blob, base64 });
      };
      
      // Stop all tracks to release the microphone
      mediaRecorder.stream.getTracks().forEach(track => track.stop());
    };
    mediaRecorder.stop();
  });
}
