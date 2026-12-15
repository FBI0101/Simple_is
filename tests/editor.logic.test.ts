import { describe, expect, it } from "vitest";

import { getAspectRatio, isHexColor, normalizeHexColor } from "../lib/editor-options";
import { getCanonicalYouTubeUrl, parseYouTubeVideoId } from "../lib/youtube";

describe("parseYouTubeVideoId", () => {
  it("reads watch, short, shorts and embed links", () => {
    expect(parseYouTubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=8")).toBe("dQw4w9WgXcQ");
    expect(parseYouTubeVideoId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(parseYouTubeVideoId("youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(parseYouTubeVideoId("https://www.youtube.com/embed/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("rejects malformed IDs and non-YouTube domains", () => {
    expect(parseYouTubeVideoId("https://example.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(parseYouTubeVideoId("https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(parseYouTubeVideoId("https://youtube.com/watch?v=short")).toBeNull();
    expect(parseYouTubeVideoId("not a link")).toBeNull();
  });

  it("canonicalizes accepted YouTube URLs and refuses other hosts", () => {
    expect(getCanonicalYouTubeUrl("https://youtu.be/dQw4w9WgXcQ?t=8")).toBe(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    );
    expect(getCanonicalYouTubeUrl("https://example.com/watch?v=dQw4w9WgXcQ")).toBeNull();
  });
});

describe("editor options", () => {
  it("maps the standard aspect presets to their numeric ratios", () => {
    expect(getAspectRatio("9:16")).toBeCloseTo(9 / 16);
    expect(getAspectRatio("1:1")).toBe(1);
    expect(getAspectRatio("4:5")).toBeCloseTo(4 / 5);
    expect(getAspectRatio("16:9")).toBeCloseTo(16 / 9);
  });

  it("accepts six-digit hex background colors and normalizes casing", () => {
    expect(isHexColor("#aBc123")).toBe(true);
    expect(normalizeHexColor("#aBc123")).toBe("#ABC123");
    expect(isHexColor("ABC123")).toBe(false);
    expect(isHexColor("#ABC")).toBe(false);
    expect(normalizeHexColor("nope")).toBeNull();
  });
});
