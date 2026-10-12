/**
 * Vidu Q4 preview reference-to-video via PowerTokens native Vidu endpoints.
 * Model id: viduq4-preview
 * Docs: https://docs.powertokens.ai/en/zmodelVideo/vidu/viduq4-preview-reference-to-video
 * Run: POWERTOKENS_API_KEY=... npx tsx video/viduq4_preview_reference_to_video.ts
 */
const API = "https://api.powertokens.ai";
const key = process.env.POWERTOKENS_API_KEY;
if (!key) throw new Error("Set POWERTOKENS_API_KEY");

const headers = {
  Authorization: `Bearer ${key}`,
  "Content-Type": "application/json",
};

const submit = await fetch(`${API}/vidu/ent/v2/reference2video`, {
  method: "POST",
  headers,
  body: JSON.stringify({
    model: "viduq4-preview",
    images: [
      "https://prod-ss-images.s3.cn-northwest-1.amazonaws.com.cn/vidu-maas/template/reference2video-1.png",
    ],
    prompt:
      "Cinematic shot: an astronaut walks slowly on the lunar surface, camera pulls back from close-up to wide shot.",
    duration: 5,
    aspect_ratio: "16:9",
    resolution: "720p",
  }),
});

if (!submit.ok) {
  throw new Error(`submit ${submit.status}: ${await submit.text()}`);
}

const created = (await submit.json()) as { task_id: string; state: string };
console.log("submitted", created);

for (let i = 0; i < 60; i++) {
  await new Promise((r) => setTimeout(r, 5000));
  const poll = await fetch(
    `${API}/vidu/ent/v2/tasks/${created.task_id}/creations`,
    { headers: { Authorization: `Bearer ${key}` } },
  );
  if (!poll.ok) {
    throw new Error(`poll ${poll.status}: ${await poll.text()}`);
  }
  const status = (await poll.json()) as {
    state: string;
    err_code?: string;
    creations?: { url?: string }[];
  };
  console.log("state", status.state);
  if (status.state === "success") {
    console.log("video", status.creations?.[0]?.url);
    break;
  }
  if (status.state === "failed") {
    throw new Error(`task failed: ${status.err_code ?? "unknown"}`);
  }
}
