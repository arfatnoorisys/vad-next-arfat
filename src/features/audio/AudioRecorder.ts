export class AudioRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private chunks: BlobPart[] = [];
  private stream: MediaStream | null = null;
  private mimeType: string | null = null;

  private static pickMimeType(): string | undefined {
    const candidates = [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/mp4",
      "audio/ogg;codecs=opus",
    ];

    return candidates.find((type) => MediaRecorder.isTypeSupported(type));
  }

  start(stream: MediaStream): void {
    this.stop();

    this.stream = stream;
    this.chunks = [];
    this.mimeType = AudioRecorder.pickMimeType() ?? null;

    this.mediaRecorder = new MediaRecorder(
      stream,
      this.mimeType ? { mimeType: this.mimeType } : undefined,
    );

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        this.chunks.push(event.data);
      }
    };

    this.mediaRecorder.start(100);
  }

  isRecording(): boolean {
    return this.mediaRecorder?.state === "recording";
  }

  stop(): Promise<Blob | null> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder || this.mediaRecorder.state === "inactive") {
        resolve(null);
        return;
      }

      const recorder = this.mediaRecorder;

      recorder.onstop = () => {
        if (this.chunks.length === 0) {
          resolve(null);
          return;
        }

        const type = this.mimeType ?? "audio/webm";
        resolve(new Blob(this.chunks, { type }));
      };

      recorder.stop();
      this.mediaRecorder = null;
    });
  }

  release(): void {
    this.stream = null;
    this.chunks = [];
    this.mediaRecorder = null;
  }
}
