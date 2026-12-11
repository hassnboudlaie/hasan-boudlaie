const origin = "https://hassnboudlaie.github.io";
const maxAudioBytes = 5 * 1024 * 1024;
const headers = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "OPTIONS, POST",
  "Cache-Control": "no-store",
  "Content-Type": "application/json",
  "Vary": "Origin"
};
const reply = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers });

Deno.serve(async (req: Request) => {
  if (req.headers.get("origin") !== origin) return reply({ error: "origin" }, 403);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply({ error: "method" }, 405);
  const type = req.headers.get("content-type") || "";
  if (!type.startsWith("multipart/form-data;") || !req.body) return reply({ error: "file" }, 400);

  try {
    let size = 0;
    const buffer = req.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        size += chunk.byteLength;
        if (size > maxAudioBytes + 8192) {
          controller.error(new RangeError("file"));
          return;
        }
        controller.enqueue(chunk);
      }
    }));
    const form = await new Response(buffer, { headers: { "content-type": type } }).formData();
    const file = form.get("file");
    const extension = file instanceof File ? file.name.match(/\.(flac|mp3|m4a|ogg|wav|webm|mpeg|mpga|mp4)$/i)?.[1] : "";
    if (!(file instanceof File) || !extension || !file.size || file.size > maxAudioBytes || form.get("consent") !== "yes") {
      return reply({ error: "file" }, 400);
    }

    const key = Deno.env.get("OPENAI_API_KEY");
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const url = Deno.env.get("SUPABASE_URL");
    if (!key || !service || !url) return reply({ error: "not_configured" }, 503);
    const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(service + ":hb-case-audio:" + ip));
    const hash = Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, "0")).join("");
    const quota = await fetch(url + "/rest/v1/rpc/hb_reserve_case_audio", {
      method: "POST",
      headers: { apikey: service, Authorization: "Bearer " + service, "Content-Type": "application/json" },
      body: JSON.stringify({ p_hash: hash }),
      signal: AbortSignal.timeout(6000)
    });
    if (!quota.ok) return reply({ error: "quota_unavailable" }, 503);
    if (await quota.json() !== true) return reply({ error: "rate_limit" }, 429);

    const upload = new FormData();
    upload.set("file", file, "case." + extension.toLowerCase());
    upload.set("model", "gpt-transcribe");
    const result = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST", headers: { Authorization: "Bearer " + key }, body: upload,
      signal: AbortSignal.timeout(45000)
    });
    if (!result.ok) return reply({ error: "transcription" }, 502);
    const data = await result.json();
    if (typeof data.text !== "string" || !data.text.trim()) return reply({ error: "empty" }, 422);
    return reply({ text: data.text.trim() });
  } catch (error) {
    return error instanceof RangeError ? reply({ error: "file" }, 413) : reply({ error: "unavailable" }, 503);
  }
});
