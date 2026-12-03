"use client";

import Hls from "hls.js";
import { useEffect, useRef } from "react";
import { useMounted } from "@/app/hooks/useMounted";

const canPlayHls = () => Hls.isSupported() || document.createElement("audio").canPlayType("application/vnd.apple.mpegurl") !== "";

// unsupportedNotice は、HLS を再生できないブラウザで再生ボタンの代わりに出す
export default function HLSAudioPlayer({ url, labelledBy, unsupportedNotice }: { url: string; labelledBy?: string; unsupportedNotice: string }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // サーバーでは判定できないので、描き終わるまではプレイヤーを出しておく
  const supported = !useMounted() || canPlayHls();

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
  }, [url]);

  if (!url) {
    return <p>No URL provided.</p>;
  }

  if (!supported) {
    return <p>{unsupportedNotice}</p>;
  }

  return (
    <audio ref={audioRef} controls className="w-full" aria-labelledby={labelledBy}>
      Your browser does not support the audio element.
    </audio>
  );
}
