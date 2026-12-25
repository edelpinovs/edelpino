import { describe, expect, it } from "vitest";
import { loopPath, youtubeEmbedUrl, youtubeId } from "./video";

describe("youtubeId", () => {
  it.each([
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://youtube.com/watch?v=dQw4w9WgXcQ&t=10s", "dQw4w9WgXcQ"],
    ["https://youtu.be/dQw4w9WgXcQ?si=abc", "dQw4w9WgXcQ"],
    ["https://www.youtube.com/shorts/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://www.youtube.com/embed/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://m.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ"],
  ])("reads %s", (url, id) => {
    expect(youtubeId(url)).toBe(id);
  });

  it.each([
    "http://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://vimeo.com/123456",
    "https://www.youtube.com/watch?v=short",
    "https://www.youtube.com/channel/abc",
    "https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ",
    "no es una dirección",
  ])("rejects %s", (url) => {
    expect(youtubeId(url)).toBeUndefined();
  });
});

describe("youtubeEmbedUrl", () => {
  it("uses the no-cookie domain", () => {
    expect(youtubeEmbedUrl("dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0",
    );
  });
});

describe("loopPath", () => {
  it("lives under public/videos/<slug>/", () => {
    expect(loopPath("gooolhub")).toBe("videos/gooolhub/loop.mp4");
  });
});
