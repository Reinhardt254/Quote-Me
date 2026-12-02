"use client";

import { useMemo, useState } from "react";
import { Check, LayoutTemplate } from "lucide-react";
import QuoteCanvas from "@/components/quote/QuoteCanvas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const SAMPLE_PROMPT = "Design is intelligence made visible.";

export function TemplateThumb({
  layoutKey = "brutalist",
  image = "",
  name,
  category,
  active = false,
  onClick,
  className,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group flex cursor-pointer flex-col gap-2 rounded-xl border p-2 text-left transition hover:border-primary",
        active
          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
          : "border-border",
        className
      )}
    >
      <div className="relative overflow-hidden rounded-lg bg-muted">
        <QuoteCanvas
          prompt={SAMPLE_PROMPT}
          author="Quote-Me"
          tag="design"
          image={image || ""}
          layoutKey={layoutKey || "brutalist"}
          aspectRatio="1:1"
          className="pointer-events-none mx-auto max-w-none"
        />
        {active ? (
          <span className="absolute right-2 top-2 inline-flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
            <Check className="size-3.5" />
          </span>
        ) : null}
      </div>
      <div className="flex items-start justify-between gap-2 px-0.5">
        <span className="text-sm font-semibold leading-tight">{name}</span>
        {category ? (
          <Badge variant="outline" className="shrink-0 capitalize">
            {category}
          </Badge>
        ) : null}
      </div>
    </button>
  );
}

export default function TemplatePicker({
  templates = [],
  value,
  onChange,
  allowNone = false,
  noneValue = "none",
  noneLabel = "No template",
  label = "Template",
  buttonLabel,
  className,
  triggerClassName,
  compact = false,
}) {
  const [open, setOpen] = useState(false);

  const selected = useMemo(
    () => templates.find((item) => item.id === value) || null,
    [templates, value]
  );

  const handlePick = (template) => {
    onChange?.(template);
    setOpen(false);
  };

  const handleNone = () => {
    onChange?.(null);
    setOpen(false);
  };

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label ? (
        <span className="text-sm font-medium leading-none">{label}</span>
      ) : null}

      <Button
        type="button"
        variant="outline"
        className={cn(
          "h-auto justify-start gap-3 px-2 py-2",
          compact && "min-w-[160px]",
          triggerClassName
        )}
        onClick={() => setOpen(true)}
      >
        {selected ? (
          <>
            <div className="w-14 shrink-0 overflow-hidden rounded-md border bg-muted">
              <QuoteCanvas
                prompt={SAMPLE_PROMPT}
                author=""
                tag=""
                image={selected.defaultImage?.url || selected.image || ""}
                layoutKey={selected.layoutKey || "brutalist"}
                aspectRatio="1:1"
                className="pointer-events-none max-w-none"
              />
            </div>
            <span className="min-w-0 flex-1 text-left">
              <span className="block truncate font-medium">
                {selected.name}
              </span>
              <span className="block text-xs text-muted-foreground capitalize">
                {selected.category || selected.layoutKey || "layout"}
              </span>
            </span>
          </>
        ) : (
          <>
            <span className="inline-flex size-12 items-center justify-center rounded-md border bg-muted">
              <LayoutTemplate className="size-5 text-muted-foreground" />
            </span>
            <span className="text-left text-sm text-muted-foreground">
              {buttonLabel || noneLabel || "Choose a template"}
            </span>
          </>
        )}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="max-h-[85vh] overflow-y-auto sm:max-w-4xl"
          showCloseButton
        >
          <DialogHeader>
            <DialogTitle>Choose a template</DialogTitle>
            <DialogDescription>
              Pick a layout by its design preview.
            </DialogDescription>
          </DialogHeader>

          {allowNone ? (
            <Button
              type="button"
              variant={value === noneValue || !value ? "default" : "outline"}
              size="sm"
              className="w-fit"
              onClick={handleNone}
            >
              {noneLabel}
            </Button>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((template) => (
              <TemplateThumb
                key={template.id}
                layoutKey={template.layoutKey}
                image={template.defaultImage?.url || template.image || ""}
                name={template.name}
                category={template.category}
                active={template.id === value}
                onClick={() => handlePick(template)}
              />
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
