"use client";

import Image from "next/image";
import Button from "@/components/common/button";
import { cn } from "@/utils/cn";
import { useEffect, useRef, useState } from "react";

interface FileUploadProps {
  label?: string;
  // Muted line above the dropzone, e.g. "PNG or JPG · up to 25 MB · square works best".
  helperText?: string;
  accept?: string;
  /** Called when a file is selected. `url` is an object URL for image variants (null for csv). */
  onFile: (file: File, url: string | null) => void;
  /** Called when the uploaded file is removed with the trash button. */
  onClear?: () => void;
  variant?: "image" | "csv";
  className?: string;
  /** When set and no new file has been picked, shows this URL as the current logo. */
  existingUrl?: string;
  /** "dark" (default): white text on dark cards. "light": navy text inside a white modal. */
  tone?: "dark" | "light";
  /** Overrides the dropzone headline (defaults to "Drag & Drop your file here."). */
  prompt?: string;
  /**
   * The redesign's text styles (Schedule's Edit game and Import schedule): a 20px helper line ("Small Body"
   * 14/20), a 24px file-name line and Figma's 24px trash icon. Other forms keep the tighter originals.
   */
  relaxed?: boolean;
  /** Shown faded and can't take a file, e.g. a field the backend doesn't save yet. */
  disabled?: boolean;
  /**
   * Shows the picked image as Figma's 129.6×72 landscape logo (Add sponsor's "Uploaded logo", 16.5b), for wide
   * logos, instead of the 72px circle.
   */
  landscape?: boolean;
  /** Keeps the helper line above the picked file too, not only above the empty dropzone (Add sponsor, 16.5b). */
  helperWithFile?: boolean;
  /** Extra utilities for Choose File (120px by default), e.g. Add sponsor's auto width with 24px sides. */
  chooseButtonClassName?: string;
}

// 26_214_400 → "25 MB", 320_000 → "313 KB".
const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${Math.round(bytes / (1024 * 1024))} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/**
 * Figma "Dropzone" (Edit game → Opponent logo, Import schedule → Upload your file): a dashed 188px box with
 * the upload icon, a prompt, "or" and Choose File. Once a file is picked (or a current logo is given) it shows
 * the "Logo upload" row instead: the 72px round preview, file name and size, and a red trash button.
 */
export default function FileUpload({
  label,
  helperText,
  accept,
  onFile,
  onClear,
  variant = "image",
  className,
  existingUrl,
  tone = "dark",
  prompt,
  relaxed = false,
  disabled = false,
  landscape = false,
  helperWithFile = false,
  chooseButtonClassName,
}: FileUploadProps) {
  const light = tone === "light";
  const text = light ? "text-midnight-navy" : "text-white";
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<{ name: string; size: number } | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Revoke any outstanding object URL on unmount to avoid leaks.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFile = (picked: File) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = variant === "image" ? URL.createObjectURL(picked) : null;
    setFile({ name: picked.name, size: picked.size });
    setPreviewUrl(url);
    onFile(picked, url);
  };

  const handleClear = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    if (inputRef.current) inputRef.current.value = "";
    onClear?.();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) handleFile(dropped);
  };

  const helper = helperText ?? (variant === "image" ? "PNG, JPG or SVG · square works best" : undefined);
  const resolvedAccept = accept ?? (variant === "image" ? ".png,.jpg,.jpeg,.svg" : ".csv");
  const showExisting = !file && variant === "image" && !!existingUrl;
  const imageSrc = previewUrl ?? (showExisting ? existingUrl : null);
  const helperLine = helper && (
    <p
      className={cn(
        "text-sm",
        relaxed ? "leading-5" : "leading-[1.21]",
        light ? "text-midnight-navy/60" : "text-[#a8a8b2]"
      )}
    >
      {helper}
    </p>
  );

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {label && <span className={cn("text-base font-medium leading-6", text)}>{label}</span>}

      {file || showExisting ? (
        <>
          {helperWithFile && helperLine}
          <div className="flex items-center gap-6">
            {imageSrc && (
              <Image
                src={imageSrc}
                alt={file?.name ?? "Current logo"}
                width={landscape ? 130 : 72}
                height={72}
                // A local blob: preview, or a logo on a remote host with no configured image domain.
                unoptimized
                className={
                  landscape
                    ? "w-[129.6px] h-[72px] shrink-0 object-contain"
                    : "size-[72px] shrink-0 rounded-full object-cover bg-[#231f20]"
                }
              />
            )}
            <div className="flex-1 min-w-0 flex items-start justify-between gap-4">
              <div className="min-w-0 flex flex-col gap-1">
                <span className={cn("text-base font-medium truncate", relaxed ? "leading-6" : "leading-[1.21]", text)}>
                  {file?.name ?? "Current logo"}
                </span>
                {file && (
                  <span className={cn("text-xs leading-[19px]", light ? "text-midnight-navy/50" : "text-white/50")}>
                    {formatSize(file.size)}
                  </span>
                )}
              </div>
              {onClear || file ? (
                <Button
                  variant="text"
                  size="icon"
                  aria-label={file ? `Remove ${file.name}` : "Remove current logo"}
                  icon={
                    relaxed ? (
                      <Image src="/icons/icon-trash-red-24.svg" alt="" width={24} height={24} className="size-6" />
                    ) : (
                      <Image src="/icons/icon-trash-red.svg" alt="" width={20} height={20} className="size-5" />
                    )
                  }
                  onClick={handleClear}
                  className={cn("rounded-none hover:opacity-80", relaxed ? "size-6" : "size-5")}
                />
              ) : (
                <Button variant="glass" size="sm" label="Change" onClick={() => inputRef.current?.click()} />
              )}
            </div>
          </div>
        </>
      ) : (
        <>
          {helperLine}
          <div
            aria-disabled={disabled || undefined}
            onDragOver={(e) => {
              e.preventDefault();
              if (!disabled) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => (disabled ? e.preventDefault() : handleDrop(e))}
            // A click anywhere in the box opens the picker too; Choose File is the keyboard control.
            onClick={() => !disabled && inputRef.current?.click()}
            className={cn(
              "h-[188px] px-4 py-3 flex flex-col items-center justify-center gap-2 rounded-[8px] border-2 border-dashed transition-colors",
              disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
              light
                ? cn("border-[rgba(11,28,45,0.25)]", !disabled && "hover:border-steel-blue")
                : cn("border-[rgba(255,255,255,0.31)]", !disabled && "hover:border-[rgba(255,255,255,0.5)]"),
              dragging && (light ? "border-steel-blue bg-steel-blue/5" : "border-white bg-white/[0.04]")
            )}
          >
            <Image
              src="/icons/icon-cloud-upload.svg"
              alt=""
              width={24}
              height={24}
              className={cn("size-6", light && "brightness-0 opacity-80")}
            />
            <p className={cn("text-base font-medium leading-6 text-center", text)}>
              {prompt ?? "Drag & Drop your file here."}
            </p>
            <p className={cn("text-sm leading-5 text-center opacity-40", text)}>or</p>
            <Button
              variant={light ? "secondary" : "glass"}
              size="sm"
              label="Choose File"
              // No handler of its own: the click reaches the box, which opens the picker once.
              className={cn("w-[120px]", chooseButtonClassName)}
              disabled={disabled}
            />
          </div>
        </>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={resolvedAccept}
        className="sr-only"
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          const picked = e.target.files?.[0];
          if (picked) handleFile(picked);
        }}
      />
    </div>
  );
}
