"use client";

import Hls from "hls.js";
import { useEffect, useRef } from "react";

export default function HLSAudioPlayer({ url, labelledBy }: { url: string; labelledBy?: string }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(url);
      hls.attachMedia(audio);
      return () => hls.destroy();
    }
    if (audio.canPlayType("application/vnd.apple.mpegurl")) {
      audio.src = url;
      // src に空文字を入れると、ページ自身の URL を読み込もうとする。属性を外して load するのが読み込みを止める方法
      return () => {
        audio.removeAttribute("src");
        audio.load();
      };
    }
    console.error("HLS is not supported in this browser.");
  }, [url]);

  if (!url) {
    return <p>No URL provided.</p>;
  }

  return (
    <audio ref={audioRef} controls className="w-full" aria-labelledby={labelledBy}>
      Your browser does not support the audio element.
    </audio>
  );
}