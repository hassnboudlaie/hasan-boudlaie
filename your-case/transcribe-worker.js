import { pipeline, env } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1";

env.allowLocalModels = false;
env.backends.onnx.wasm.numThreads = 1;
let model;

self.onmessage = async ({ data }) => {
  try {
    model ||= await pipeline("automatic-speech-recognition", "onnx-community/whisper-small", {
      revision: "36050c46d777d46dc4b5f43f6d90574fc38f8732",
      dtype: { encoder_model: "q8", decoder_model_merged: "q4" },
      device: "wasm",
      progress_callback: status => {
        if (status.status === "progress") self.postMessage({ progress: Math.floor(status.progress) });
      }
    });
    self.postMessage({ running: true });
    const output = await model(data, {
      language: "persian", task: "transcribe",
      chunk_length_s: 25, stride_length_s: 4, return_timestamps: false,
      max_new_tokens: Math.min(160, Math.max(32, Math.ceil(data.length / 1600))),
      no_repeat_ngram_size: 3
    });
    if (typeof output.text !== "string" || !output.text.trim()) throw Error();
    self.postMessage({ text: output.text });
  } catch {
    self.postMessage({ error: true });
  }
};
