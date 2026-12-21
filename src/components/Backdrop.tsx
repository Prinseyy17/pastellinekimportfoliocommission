import { useEffect, useRef } from "react";
import { useReducedMotion } from "../hooks/motion";
import clip from "../assets/backdrop/red-swirl.mp4?url";
import "./Backdrop.css";

/**
 * Red-swirl backdrop: a looping clip of dark red liquid (from a Pinterest pin),
 * under a red-black tint so text and crimson stay readable. A coded crimson glow
 * shows until the video can play, and stays if it can't.
 * The video pauses while the tab is hidden; under reduced motion it holds one still frame.
 */
function useBackdropVideo(reduced: boolean) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const ready = () => v.classList.add("is-ready");
    v.addEventListener("loadeddata", ready);
    if (v.readyState >= 2) ready();
    if (reduced) { v.pause(); return () => v.removeEventListener("loadeddata", ready); }
    const play = () => { if (!document.hidden) v.play().catch(() => {}); };
    const onVis = () => (document.hidden ? v.pause() : play());
    play();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      v.removeEventListener("loadeddata", ready);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [reduced]);
  return video;
}

export function Backdrop() {
  const reduced = useReducedMotion();
  const video = useBackdropVideo(reduced);

  return (
    <div className="backdrop" aria-hidden="true">
      <div className="backdrop__light backdrop__light--a" />
      <div className="backdrop__light backdrop__light--b" />
      <video
        ref={video}
        className="backdrop__video"
        src={clip}
        muted
        loop
        playsInline
        preload={reduced ? "metadata" : "auto"}
        autoPlay={!reduced}
        disablePictureInPicture
        tabIndex={-1}
      />
      <div className="backdrop__tint" />
    </div>
  );
}
