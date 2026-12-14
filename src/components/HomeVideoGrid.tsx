"use client";

import React, { useState } from "react";
import { Play, X } from "lucide-react";
import type { VideoItem } from "@/lib/types";

export function HomeVideoGrid({ videos }: { videos: VideoItem[] }) {
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  return (
    <>
      <div className="wy-grid-4">
        {videos.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setActiveVideo(v)}
            style={{
              textAlign: "left",
              padding: 0,
              border: "1px solid rgba(212, 177, 140, 0.24)",
              borderRadius: "16px 26px 16px 26px",
              overflow: "hidden",
              background: "rgba(255, 255, 255, 0.05)",
              color: "#ffffff",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ position: "relative", aspectRatio: "16 / 10", width: "100%", overflow: "hidden", background: "#000" }}>
              <img
                src={v.thumbnail}
                alt={v.title}
                loading="lazy"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <span
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "grid",
                  placeItems: "center",
                  background: "rgba(21, 17, 19, 0.34)",
                }}
              >
                <span
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 999,
                    background: "rgba(109, 22, 46, 0.92)",
                    color: "#ffffff",
                    display: "grid",
                    placeItems: "center",
                    boxShadow: "0 10px 24px rgba(0,0,0,0.4)",
                  }}
                >
                  <Play size={18} fill="currentColor" />
                </span>
              </span>
            </div>
            <div style={{ padding: "14px 15px 16px" }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--champagne)" }}>
                {v.tag}
              </div>
              <div
                style={{
                  marginTop: 5,
                  fontSize: 13.5,
                  fontWeight: 700,
                  lineHeight: 1.4,
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {v.title}
              </div>
            </div>
          </button>
        ))}
      </div>

      {activeVideo && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 110,
            background: "rgba(21, 17, 19, 0.84)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
          onClick={() => setActiveVideo(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(860px, 100%)",
              background: "var(--obsidian)",
              borderRadius: 18,
              overflow: "hidden",
              border: "1px solid rgba(212, 177, 140, 0.3)",
            }}
          >
            <div style={{ padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, color: "#ffffff" }}>
              <strong style={{ fontSize: 14 }}>{activeVideo.title}</strong>
              <button
                type="button"
                aria-label="Бичлэг хаах"
                onClick={() => setActiveVideo(null)}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 999,
                  border: "1px solid rgba(255,255,255,0.2)",
                  background: "transparent",
                  color: "#ffffff",
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                }}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ aspectRatio: "16 / 9", width: "100%", background: "#000" }}>
              <iframe
                src={`${activeVideo.embedUrl}?autoplay=1`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ width: "100%", height: "100%", border: 0 }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
