"use client";

import { forwardRef, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  FONT_PRESETS,
  getAspectDimensions,
  normalizeStyleConfig,
  PALETTE_PRESETS,
} from "@/lib/quote-presets";
import {
  isProbablyHtml,
  sanitizeQuoteHtml,
  stripHtml,
} from "@/lib/sanitize-html";

function TagChip({ tag, style, className }) {
  if (!tag) return null;
  return (
    <span
      style={style}
      className={cn("text-[26px] font-semibold tracking-wide", className)}
    >
      #{tag.replace(/^#/, "")}
    </span>
  );
}

function BrandMark({ show, text, style, className }) {
  if (!show) return null;
  return (
    <p style={style} className={cn("text-[22px] font-semibold", className)}>
      {text || "Quote-Me"}
    </p>
  );
}

function AuthorLine({ author, style, className }) {
  if (!author || !author.trim()) return null;
  return (
    <p
      style={style}
      className={cn("mt-4 text-[26px] font-medium tracking-wide", className)}
    >
      — {author.trim()}
    </p>
  );
}

function QuoteBody({ prompt, fontSize, align, className, style }) {
  const raw = prompt || "";
  const html = isProbablyHtml(raw) ? sanitizeQuoteHtml(raw) : "";
  const plain = stripHtml(raw) || "Your quote will appear here…";

  if (html && html.replace(/<[^>]+>/g, "").trim()) {
    return (
      <div
        style={{
          fontSize: `${Math.round(fontSize)}px`,
          textAlign: align,
          ...style,
        }}
        className={cn(
          "quote-rich-body min-w-0 max-w-full break-words font-medium leading-[1.28] [overflow-wrap:anywhere] [&_h1]:mb-2 [&_h1]:text-[1.15em] [&_h1]:font-bold [&_h2]:mb-2 [&_h2]:text-[1.08em] [&_h2]:font-bold [&_h3]:mb-1 [&_h3]:font-semibold [&_p]:mb-2 [&_p:last-child]:mb-0",
          className
        )}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <p
      style={{
        fontSize: `${Math.round(fontSize)}px`,
        textAlign: align,
        ...style,
      }}
      className={cn(
        "min-w-0 max-w-full break-words font-medium leading-[1.28] [overflow-wrap:anywhere] whitespace-pre-wrap",
        className
      )}
    >
      {plain}
    </p>
  );
}

function CanvasArt({
  prompt,
  author,
  tag,
  image,
  layoutKey,
  aspectRatio,
  styleConfig,
  creator,
}) {
  const cfg = normalizeStyleConfig(styleConfig);
  const palette = PALETTE_PRESETS[cfg.palette] || PALETTE_PRESETS.brand;
  const font = FONT_PRESETS[cfg.fontFamily] || FONT_PRESETS.sans;
  const isWide = aspectRatio === "16:9";
  const isTall = aspectRatio === "9:16";
  const ratioMult = isWide ? 0.8 : isTall ? 1.08 : 1;
  const charLen = (prompt || "").length;
  const lengthMult = charLen > 180 ? 0.78 : charLen > 120 ? 0.88 : 1;
  const scaleFactor = cfg.fontSizeScale * ratioMult * lengthMult;
  const imageScale = cfg.imageScale || 1.25;
  const alignItems = cfg.align === "center" ? "items-center text-center" : "";
  const rootStyle = { fontFamily: font.fontFamily };
  const creatorName = creator?.username || cfg.watermarkText || "quoteme";
  const photoImgStyle = {
    transform: `scale(${imageScale})`,
    transformOrigin: "center center",
  };

  switch (layoutKey) {
    case "gradient":
      return (
        <div
          style={{
            ...rootStyle,
            backgroundImage: `linear-gradient(135deg, ${palette.gradientFrom}, ${palette.gradientVia}, ${palette.gradientTo})`,
          }}
          className="relative flex h-full w-full flex-col justify-between p-[86px]"
        >
          <TagChip tag={tag} className="text-white/95" />
          <div className={cn("flex flex-col", alignItems)}>
            <QuoteBody
              prompt={prompt}
              fontSize={50 * scaleFactor}
              align={cfg.align}
              className="text-white drop-shadow"
            />
            <AuthorLine author={author} className="text-white/90" />
          </div>
          <BrandMark
            show={cfg.showWatermark}
            text={cfg.watermarkText}
            className="text-white/85"
          />
        </div>
      );

    case "poster":
      return (
        <div
          style={rootStyle}
          className="relative flex h-full w-full flex-col justify-between bg-black p-[86px]"
        >
          <div
            style={{ backgroundColor: palette.accent }}
            className="h-[10px] w-[110px] rounded-full"
          />
          <div className={cn("flex flex-col", alignItems)}>
            <QuoteBody
              prompt={prompt}
              fontSize={54 * scaleFactor}
              align={cfg.align}
              className="font-bold text-white"
            />
            <AuthorLine
              author={author}
              style={{ color: palette.highlight }}
            />
          </div>
          <div className="flex items-center justify-between gap-4">
            <TagChip tag={tag} style={{ color: palette.accent }} />
            <BrandMark
              show={cfg.showWatermark}
              text={cfg.watermarkText}
              className="text-white/70"
            />
          </div>
        </div>
      );

    case "overlay":
      return (
        <div
          style={rootStyle}
          className="relative h-full w-full overflow-hidden bg-neutral-950"
        >
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt=""
              style={photoImgStyle}
              className="absolute inset-0 h-full w-full object-cover"
              crossOrigin="anonymous"
            />
          ) : null}
          <div
            style={{ backgroundColor: `rgba(0, 0, 0, ${cfg.scrimOpacity})` }}
            className="absolute inset-0"
          />
          <div className="relative z-10 flex h-full flex-col justify-end gap-6 p-[86px]">
            <div className={cn("flex flex-col", alignItems)}>
              <QuoteBody
                prompt={prompt}
                fontSize={48 * scaleFactor}
                align={cfg.align}
                className="text-white"
              />
              <AuthorLine author={author} className="text-white/85" />
            </div>
            <div className="flex items-center justify-between pt-2">
              <TagChip tag={tag} style={{ color: palette.highlight }} />
              <BrandMark
                show={cfg.showWatermark}
                text={cfg.watermarkText}
                className="text-white/75"
              />
            </div>
          </div>
        </div>
      );

    case "split":
      return (
        <div
          style={{ ...rootStyle, backgroundColor: palette.paper }}
          className="grid h-full w-full grid-cols-2"
        >
          <div className="relative overflow-hidden bg-neutral-200">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt=""
                style={photoImgStyle}
                className="absolute inset-0 h-full w-full object-cover"
                crossOrigin="anonymous"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-[28px] text-neutral-500">
                Image
              </div>
            )}
          </div>
          <div className="flex min-w-0 flex-col justify-between p-[58px]">
            <TagChip tag={tag} style={{ color: palette.secondary }} />
            <div className={cn("flex flex-col", alignItems)}>
              <QuoteBody
                prompt={prompt}
                fontSize={34 * scaleFactor}
                align={cfg.align}
                style={{ color: palette.ink }}
              />
              <AuthorLine
                author={author}
                style={{ color: palette.mutedInk }}
                className="text-[22px]"
              />
            </div>
            <BrandMark
              show={cfg.showWatermark}
              text={cfg.watermarkText}
              style={{ color: palette.mutedInk }}
            />
          </div>
        </div>
      );

    case "editorial":
      return (
        <div
          style={{
            ...rootStyle,
            backgroundColor: palette.paper,
            boxShadow: `inset 0 0 0 12px ${palette.accent}`,
          }}
          className="relative flex h-full w-full flex-col justify-between p-[72px]"
        >
          <p
            style={{ color: palette.secondary }}
            className="text-[22px] font-bold uppercase tracking-[0.2em]"
          >
            Quote-Me Editorial
          </p>
          <div className={cn("flex flex-col", alignItems)}>
            <QuoteBody
              prompt={prompt}
              fontSize={50 * scaleFactor}
              align={cfg.align}
              style={{ color: palette.ink }}
              className="font-semibold tracking-tight"
            />
            <AuthorLine author={author} style={{ color: palette.mutedInk }} />
          </div>
          <div className="flex items-center justify-between">
            <TagChip tag={tag} style={{ color: palette.accent }} />
            <BrandMark
              show={cfg.showWatermark}
              text={cfg.watermarkText}
              style={{ color: palette.mutedInk }}
            />
          </div>
        </div>
      );

    case "social":
      return (
        <div
          style={{
            ...rootStyle,
            backgroundImage: `linear-gradient(135deg, ${palette.paper}, #f4f4f5)`,
          }}
          className="relative flex h-full w-full items-center justify-center p-[80px]"
        >
          <div className="flex w-full flex-col gap-8 rounded-[36px] border-2 border-black/10 bg-white p-[64px] shadow-[0_24px_70px_rgba(0,0,0,0.08)]">
            <div className="flex items-center gap-5">
              {creator?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={creator.image}
                  alt=""
                  className="h-[84px] w-[84px] rounded-full object-cover ring-4 ring-black/5"
                  crossOrigin="anonymous"
                />
              ) : (
                <div
                  style={{ backgroundColor: palette.accent }}
                  className="flex h-[84px] w-[84px] items-center justify-center rounded-full text-[34px] font-bold text-white"
                >
                  {creatorName.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-[30px] font-bold text-neutral-950">
                  {author?.trim() || creatorName}
                </p>
                <p className="truncate text-[24px] text-neutral-500">
                  @{creatorName.replace(/^@/, "").replace(/\s+/g, "").toLowerCase()}
                </p>
              </div>
            </div>

            <QuoteBody
              prompt={prompt}
              fontSize={44 * scaleFactor}
              align={cfg.align}
              className="text-neutral-900"
            />

            <div className="flex items-center justify-between border-t border-black/10 pt-6">
              <TagChip tag={tag} style={{ color: palette.accent }} />
              <BrandMark
                show={cfg.showWatermark}
                text={cfg.watermarkText}
                className="text-neutral-400"
              />
            </div>
          </div>
        </div>
      );

    case "quotemark":
      return (
        <div
          style={{ ...rootStyle, backgroundColor: palette.paper }}
          className="relative flex h-full w-full flex-col justify-between overflow-hidden p-[86px]"
        >
          <span
            aria-hidden="true"
            style={{
              color: palette.accent,
              fontFamily: "var(--font-serif), Georgia, serif",
            }}
            className="pointer-events-none absolute -top-10 left-[56px] select-none text-[360px] font-bold leading-none opacity-15"
          >
            “
          </span>
          <div className="relative z-10 flex items-center justify-between">
            <TagChip tag={tag} style={{ color: palette.secondary }} />
            <div
              style={{ backgroundColor: palette.accent }}
              className="h-[6px] w-[64px] rounded-full"
            />
          </div>
          <div className={cn("relative z-10 flex flex-col", alignItems)}>
            <QuoteBody
              prompt={prompt}
              fontSize={52 * scaleFactor}
              align={cfg.align}
              style={{
                color: palette.ink,
                fontFamily:
                  cfg.fontFamily === "sans"
                    ? "var(--font-serif), Georgia, serif"
                    : font.fontFamily,
              }}
            />
            <AuthorLine author={author} style={{ color: palette.accent }} />
          </div>
          <div className="relative z-10 flex items-center justify-end">
            <BrandMark
              show={cfg.showWatermark}
              text={cfg.watermarkText}
              style={{ color: palette.mutedInk }}
            />
          </div>
        </div>
      );

    case "polaroid":
      return (
        <div
          style={{ ...rootStyle, backgroundColor: "#F5F2EB" }}
          className="relative flex h-full w-full items-center justify-center p-[68px]"
        >
          <div className="flex h-full w-full flex-col justify-between bg-white p-[44px] pb-[56px] shadow-[0_24px_60px_rgba(0,0,0,0.12)] ring-1 ring-black/5">
            <div
              className="relative w-full overflow-hidden bg-neutral-200"
              style={{ height: `${Math.min(62, 54 * imageScale)}%` }}
            >
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image}
                  alt=""
                  style={photoImgStyle}
                  className="absolute inset-0 h-full w-full object-cover"
                  crossOrigin="anonymous"
                />
              ) : null}
            </div>
            <div className={cn("mt-6 flex flex-1 flex-col justify-center", alignItems)}>
              <QuoteBody
                prompt={prompt}
                fontSize={36 * scaleFactor}
                align={cfg.align}
                className="text-neutral-900"
              />
              <AuthorLine author={author} className="text-[22px] text-neutral-500" />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <TagChip tag={tag} style={{ color: palette.secondary }} />
              <BrandMark
                show={cfg.showWatermark}
                text={cfg.watermarkText}
                className="text-neutral-400"
              />
            </div>
          </div>
        </div>
      );

    case "glass":
      return (
        <div
          style={rootStyle}
          className="relative flex h-full w-full items-center justify-center overflow-hidden bg-neutral-900 p-[76px]"
        >
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt=""
              style={{
                ...photoImgStyle,
                transform: `scale(${Math.max(imageScale, 1.05)})`,
              }}
              className="absolute inset-0 h-full w-full object-cover blur-[6px]"
              crossOrigin="anonymous"
            />
          ) : null}
          <div
            style={{ backgroundColor: `rgba(0, 0, 0, ${cfg.scrimOpacity * 0.5})` }}
            className="absolute inset-0"
          />
          <div className="relative z-10 flex w-full flex-col justify-between gap-10 rounded-[36px] border border-white/30 bg-white/15 p-[68px] shadow-2xl backdrop-blur-xl">
            <TagChip tag={tag} style={{ color: palette.highlight }} />
            <div className={cn("flex flex-col", alignItems)}>
              <QuoteBody
                prompt={prompt}
                fontSize={46 * scaleFactor}
                align={cfg.align}
                className="text-white drop-shadow"
              />
              <AuthorLine author={author} className="text-white/85" />
            </div>
            <BrandMark
              show={cfg.showWatermark}
              text={cfg.watermarkText}
              className="text-white/80"
            />
          </div>
        </div>
      );

    case "brutalist":
      return (
        <div
          style={{ ...rootStyle, backgroundColor: palette.highlight }}
          className="relative flex h-full w-full items-center justify-center p-[76px]"
        >
          <div
            style={{
              backgroundColor: palette.paper,
              boxShadow: `22px 22px 0px 0px ${palette.accent}`,
            }}
            className="flex h-full w-full flex-col justify-between border-[8px] border-black p-[64px]"
          >
            <div className="flex items-center justify-between">
              <span
                style={{ backgroundColor: palette.accent }}
                className="inline-block border-[4px] border-black px-5 py-1.5 text-[24px] font-extrabold uppercase tracking-wider text-white"
              >
                #{(tag || "quote").replace(/^#/, "")}
              </span>
              <BrandMark
                show={cfg.showWatermark}
                text={cfg.watermarkText}
                style={{ color: palette.ink }}
                className="font-extrabold uppercase"
              />
            </div>

            <div className={cn("flex flex-col", alignItems)}>
              <QuoteBody
                prompt={prompt}
                fontSize={48 * scaleFactor}
                align={cfg.align}
                style={{ color: palette.ink }}
                className="font-bold"
              />
              <AuthorLine
                author={author}
                style={{ color: palette.secondary }}
                className="font-bold"
              />
            </div>

            <div className="h-[8px] w-full bg-black" />
          </div>
        </div>
      );

    case "duotone":
      return (
        <div
          style={rootStyle}
          className="relative h-full w-full overflow-hidden bg-black"
        >
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt=""
              style={photoImgStyle}
              className="absolute inset-0 h-full w-full object-cover grayscale contrast-125"
              crossOrigin="anonymous"
            />
          ) : null}
          <div
            style={{
              backgroundImage: `linear-gradient(135deg, ${palette.accent}, ${palette.secondary})`,
              opacity: Math.min(cfg.scrimOpacity + 0.2, 0.88),
            }}
            className="absolute inset-0 mix-blend-multiply"
          />
          <div className="absolute inset-0 bg-black/25" />
          <div className="relative z-10 flex h-full flex-col justify-between p-[86px]">
            <TagChip tag={tag} className="text-white" />
            <div className={cn("flex flex-col", alignItems)}>
              <QuoteBody
                prompt={prompt}
                fontSize={50 * scaleFactor}
                align={cfg.align}
                className="font-bold text-white drop-shadow"
              />
              <AuthorLine author={author} style={{ color: palette.highlight }} />
            </div>
            <BrandMark
              show={cfg.showWatermark}
              text={cfg.watermarkText}
              className="text-white/85"
            />
          </div>
        </div>
      );

    case "magazine":
      return (
        <div
          style={{ ...rootStyle, backgroundColor: "#FAF6EE" }}
          className="relative flex h-full w-full flex-col justify-between p-[86px]"
        >
          <div className="flex items-center justify-between border-b-2 border-neutral-900/20 pb-5">
            <span className="text-[20px] font-semibold uppercase tracking-[0.25em] text-neutral-500">
              Issue · Anthology
            </span>
            <TagChip tag={tag} style={{ color: palette.accent }} />
          </div>

          <div className={cn("flex flex-col", alignItems)}>
            <QuoteBody
              prompt={prompt}
              fontSize={48 * scaleFactor}
              align={cfg.align}
              style={{
                fontFamily:
                  cfg.fontFamily === "sans"
                    ? "var(--font-serif), Georgia, serif"
                    : font.fontFamily,
              }}
              className="text-neutral-900"
            />
            <AuthorLine author={author} className="italic text-neutral-600" />
          </div>

          <div className="flex items-center justify-between border-t-2 border-neutral-900/20 pt-5">
            <span
              style={{ color: palette.secondary }}
              className="text-[20px] font-semibold uppercase tracking-[0.2em]"
            >
              Curated Edition
            </span>
            <BrandMark
              show={cfg.showWatermark}
              text={cfg.watermarkText}
              className="text-neutral-600"
            />
          </div>
        </div>
      );

    case "accentbar":
      return (
        <div
          style={{ ...rootStyle, backgroundColor: palette.paper }}
          className="relative flex h-full w-full flex-col justify-between p-[86px]"
        >
          <div
            style={{
              backgroundImage: `linear-gradient(180deg, ${palette.accent}, ${palette.secondary})`,
            }}
            className="absolute bottom-[76px] left-[56px] top-[76px] w-[14px] rounded-full"
          />
          <div className="pl-[48px]">
            <TagChip tag={tag} style={{ color: palette.secondary }} />
          </div>
          <div className={cn("flex flex-col pl-[48px]", alignItems)}>
            <QuoteBody
              prompt={prompt}
              fontSize={48 * scaleFactor}
              align={cfg.align}
              style={{ color: palette.ink }}
              className="font-semibold"
            />
            <AuthorLine author={author} style={{ color: palette.accent }} />
          </div>
          <div className="flex items-center justify-between pl-[48px]">
            <BrandMark
              show={cfg.showWatermark}
              text={cfg.watermarkText}
              style={{ color: palette.mutedInk }}
            />
          </div>
        </div>
      );

    case "classic":
    default:
      return (
        <div
          style={{ ...rootStyle, backgroundColor: palette.paper }}
          className="relative flex h-full w-full flex-col justify-between p-[86px]"
        >
          {image ? (
            <div
              className="relative mb-8 shrink-0 overflow-hidden rounded-[28px]"
              style={{ height: `${Math.min(58, 45 * imageScale)}%` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image}
                alt=""
                style={photoImgStyle}
                className="absolute inset-0 h-full w-full object-cover"
                crossOrigin="anonymous"
              />
            </div>
          ) : (
            <div
              style={{ backgroundColor: palette.accent }}
              className="mb-4 h-[8px] w-[120px] rounded-full"
            />
          )}
          <div className={cn("flex min-h-0 flex-1 flex-col justify-center", alignItems)}>
            <QuoteBody
              prompt={prompt}
              fontSize={42 * scaleFactor}
              align={cfg.align}
              style={{ color: palette.ink }}
            />
            <AuthorLine author={author} style={{ color: palette.mutedInk }} />
          </div>
          <div className="mt-8 flex items-center justify-between gap-4 border-t border-black/10 pt-8">
            <TagChip tag={tag} style={{ color: palette.secondary }} />
            <BrandMark
              show={cfg.showWatermark}
              text={cfg.watermarkText}
              style={{ color: palette.mutedInk }}
            />
          </div>
        </div>
      );
  }
}

const QuoteCanvas = forwardRef(function QuoteCanvas(
  {
    prompt = "",
    author = "",
    tag = "",
    image = "",
    layoutKey = "brutalist",
    aspectRatio = "1:1",
    styleConfig = null,
    creator = null,
    className,
    size = "preview",
  },
  ref
) {
  const isExport = size === "export";
  const dims = getAspectDimensions(aspectRatio);
  const shellRef = useRef(null);
  const [scale, setScale] = useState(null);
  const borderedLayout =
    layoutKey === "editorial" ||
    layoutKey === "brutalist" ||
    layoutKey === "accentbar";

  useLayoutEffect(() => {
    if (isExport) return undefined;
    const node = shellRef.current;
    if (!node) return undefined;

    const update = () => {
      const width = node.clientWidth || dims.width;
      setScale(Math.max(width / dims.width, 0.01));
    };

    update();

    if (typeof ResizeObserver === "undefined") return undefined;

    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [isExport, dims.width]);

  const art = (
    <CanvasArt
      prompt={prompt}
      author={author}
      tag={tag}
      image={image}
      layoutKey={layoutKey || "brutalist"}
      aspectRatio={dims.key}
      styleConfig={styleConfig}
      creator={creator}
    />
  );

  if (isExport) {
    return (
      <div
        ref={ref}
        className={cn("overflow-hidden bg-white", className)}
        style={{ width: dims.width, height: dims.height }}
        data-quote-canvas
      >
        {art}
      </div>
    );
  }

  return (
    <div
      ref={shellRef}
      className={cn(
        "relative w-full max-w-md bg-muted/30 shadow-sm ring-1 ring-border",
        borderedLayout ? "overflow-visible rounded-none" : "overflow-hidden rounded-xl",
        dims.aspectClass,
        className
      )}
    >
      <div
        ref={ref}
        className={cn(
          "absolute left-0 top-0 origin-top-left bg-white transition-opacity",
          borderedLayout ? "overflow-visible" : "overflow-hidden",
          scale ? "opacity-100" : "opacity-0"
        )}
        style={{
          width: dims.width,
          height: dims.height,
          transform: `scale(${scale || 0.01})`,
        }}
        data-quote-canvas
      >
        {art}
      </div>
    </div>
  );
});

export default QuoteCanvas;
