"use client";

import { toBlob, toJpeg, toPng } from "html-to-image";
import { getAspectDimensions } from "@/lib/quote-presets";

export async function downloadQuoteImage(
  node,
  {
    filename = "quote-me",
    format = "png",
    aspectRatio = "1:1",
    pixelRatio = 1,
    quoteId = null,
  } = {}
) {
  if (!node) {
    throw new Error("Quote canvas not ready");
  }

  const { width, height } = getAspectDimensions(aspectRatio);
  const options = {
    cacheBust: true,
    pixelRatio,
    width,
    height,
    quality: 0.94,
    style: {
      transform: "none",
      width: `${width}px`,
      height: `${height}px`,
    },
  };

  let dataUrl;
  const ext = format === "jpeg" ? "jpg" : "png";
  if (format === "jpeg") {
    dataUrl = await toJpeg(node, { ...options, backgroundColor: "#ffffff" });
  } else {
    dataUrl = await toPng(node, options);
  }

  const link = document.createElement("a");
  link.download = filename.endsWith(`.${ext}`) ? filename : `${filename}.${ext}`;
  link.href = dataUrl;
  link.click();

  if (quoteId) {
    fetch(`/api/prompt/${quoteId}/download`, { method: "POST" }).catch(() => {});
  }
}

export async function downloadQuoteAsPng(node, filename = "quote-me.png", opts = {}) {
  return downloadQuoteImage(node, {
    filename: filename.replace(/\.png$/i, ""),
    format: "png",
    ...opts,
  });
}

export async function copyQuoteImageToClipboard(node, { aspectRatio = "1:1" } = {}) {
  if (!node) {
    throw new Error("Quote canvas not ready");
  }

  if (
    typeof navigator === "undefined" ||
    !navigator.clipboard ||
    typeof ClipboardItem === "undefined"
  ) {
    throw new Error("Clipboard image copy is not supported in this browser");
  }

  const { width, height } = getAspectDimensions(aspectRatio);
  const blob = await toBlob(node, {
    cacheBust: true,
    pixelRatio: 1,
    width,
    height,
    style: {
      transform: "none",
      width: `${width}px`,
      height: `${height}px`,
    },
  });

  if (!blob) {
    throw new Error("Could not render quote image");
  }

  await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
}
