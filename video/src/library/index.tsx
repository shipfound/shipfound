import React from "react";
import { AbsoluteFill, Freeze } from "remotion";
import { ThenWhat, ThenWhatImage, type LibraryProps } from "./ThenWhat";
import { planOf, type ThenWhatSpec } from "./plan";
import example from "../../library/then-what.web.json";

// The ad library's own designs, by id. library/library.json says what each is
// for and which product it suits; the ads made elsewhere in the kit (the
// product's screens, the AI presenter, the post) are listed there too.
// A new ad: its component here, its entry there, and an example of each side.

export const LIBRARY: { id: string; film: React.FC<LibraryProps>; image: React.FC<LibraryProps>; frames: (s: ThenWhatSpec) => number; example: ThenWhatSpec }[] = [
  { id: "then-what", film: ThenWhat, image: ThenWhatImage, frames: (s) => planOf(s).total, example: example as unknown as ThenWhatSpec },
];

export const LIBRARY_SIZES = [
  ["vertical", 1080, 1920],
  ["portrait", 1080, 1350],
  ["square", 1200, 1200],
] as const;

/** A frame every half second of the 9:16 cut, for the check before anyone sees it. */
export const LibrarySheet: React.FC<{ id: string; spec: ThenWhatSpec }> = ({ id, spec }) => {
  const ad = LIBRARY.find((a) => a.id === id)!;
  const n = Math.ceil(ad.frames(spec) / 15);
  return (
    <AbsoluteFill style={{ background: "#333", flexDirection: "row", flexWrap: "wrap", alignContent: "flex-start" }}>
      {Array.from({ length: n }, (_, i) => Math.min(ad.frames(spec) - 1, i * 15 + 8)).map((f) => (
        <div key={f} style={{ position: "relative", width: 216, height: 384, overflow: "hidden", outline: "1px solid #333" }}>
          <div style={{ width: 1080, height: 1920, transform: "scale(0.2)", transformOrigin: "0 0" }}><Freeze frame={f}><ad.film w={1080} h={1920} spec={spec} /></Freeze></div>
          <div style={{ position: "absolute", left: 4, top: 3, font: "700 13px sans-serif", color: "#fff", background: "#000" }}>{(f / 30).toFixed(1)}s</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
