"use client";

import { useRef, useState } from "react";
import { ArrowUpFromLine, FileText, ShieldCheck, X } from "lucide-react";
import type { UploadedFile } from "@/types/invoice";
import { formatFileSize } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "./button";

interface DropzoneProps {
  onFileSelected: (file: UploadedFile) => void;
  disabled?: boolean;
  className?: string;
  error?: string | null;
}

const MAX_SIZE_MB = 10;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

/** Upload dropzone — empty / dragging / selected / invalid states. */
export function Dropzone({ onFileSelected, disabled, className, error }: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [selected, setSelected] = useState<UploadedFile | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const validateAndSet = (file: File) => {
    setLocalError(null);
    if (!/\.pdf$/i.test(file.name)) {
      setLocalError("Only PDF files are supported. Please select a .pdf invoice.");
      setSelected(null);
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setLocalError(`File too large — the maximum supported size is ${MAX_SIZE_MB} MB.`);
      setSelected(null);
      return;
    }
    const uploaded: UploadedFile = {
      name: file.name,
      size: file.size,
      type: file.type || "application/pdf",
      lastModified: file.lastModified,
      file,
    };
    setSelected(uploaded);
    onFileSelected(uploaded);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    const file = event.dataTransfer.files?.[0];
    if (file) validateAndSet(file);
  };

  const message = error ?? localError;

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed bg-gray-50/60 px-6 py-12 text-center",
          dragging ? "border-blue-500 bg-blue-50/60" : "border-gray-300",
          message && "border-danger-400",
          disabled && "pointer-events-none opacity-60"
        )}
      >
        <div
          className={cn(
            "flex h-14 w-14 items-center justify-center rounded-2xl",
            message ? "bg-danger-50" : "bg-blue-50"
          )}
        >
          {message ? (
            <X aria-hidden className="h-7 w-7 text-danger-600" />
          ) : (
            <ArrowUpFromLine aria-hidden className="h-7 w-7 text-blue-600" />
          )}
        </div>
        {selected && !message ? (
          <>
            <div className="flex items-center gap-2.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 shadow-sm">
              <FileText aria-hidden className="h-4 w-4 text-danger-500" />
              <span className="max-w-[220px] truncate text-sm font-medium text-navy-900">
                {selected.name}
              </span>
              <span className="text-xs text-gray-400">{formatFileSize(selected.size)}</span>
              <button
                type="button"
                aria-label="Remove selected file"
                onClick={() => {
                  setSelected(null);
                  setLocalError(null);
                  if (inputRef.current) inputRef.current.value = "";
                }}
                className="rounded p-0.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X aria-hidden className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="text-sm text-gray-500">Ready to process.</p>
          </>
        ) : (
          <>
            <p className="text-sm font-medium text-navy-900">
              {message ? message : "Drag & drop your invoice PDF here"}
            </p>
            <p className="text-xs text-gray-500">
              {message ? "Please select a valid PDF file to continue." : `PDF up to ${MAX_SIZE_MB} MB`}
            </p>
          </>
        )}
        <Button
          type="button"
          variant="outline"
          onClick={() => inputRef.current?.click()}
          disabled={disabled}
        >
          Browse Files
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          aria-label="Upload invoice PDF"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) validateAndSet(file);
            event.target.value = "";
          }}
        />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-gray-500">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck aria-hidden className="h-3.5 w-3.5 text-success-600" />
          Secure Upload
        </span>
        <span className="inline-flex items-center gap-1.5">
          <FileText aria-hidden className="h-3.5 w-3.5 text-blue-600" />
          Fast Processing
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck aria-hidden className="h-3.5 w-3.5 text-warning-600" />
          Accurate Verification
        </span>
      </div>
    </div>
  );
}