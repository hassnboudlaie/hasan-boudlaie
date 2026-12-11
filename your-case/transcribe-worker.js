import { pipeline, env } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1";

env.allowLocalModels = false;
env.backends.onnx.wasm.numThreads = 1;
let model;

self.onmessage = async ({ data }) => {
  try {
    model ||= await pipeline("automatic-speech-recognition", "Xenova/whisper-tiny", {
      dtype: "q8",
      device: "wasm",
      progress_callback: status => {
        if (status.status === "progress") self.postMessage({ progress: Math.floor(status.progress) });
      }
    });
    self.postMessage({ running: true });
    const output = await model(data, {
      language: "persian", task: "transcribe",
      chunk_length_s: 25, stride_length_s: 4, return_timestamps: false
    });
    if (typeof output.text !== "string" || !output.text.trim()) throw Error();
    self.postMessage({ text: output.text });
  } catch {
    self.postMessage({ error: true });
  }
};
