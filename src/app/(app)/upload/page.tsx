"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, FileText, FlaskConical, ShieldCheck, Sparkles } from "lucide-react";
import { Dropzone } from "@/components/ui/dropzone";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { useToast } from "@/components/ui/toast";
import type { UploadedFile } from "@/types/invoice";
import { invoiceService } from "@/services/invoiceService";
import { apiEnabled } from "@/lib/api";
import { cn } from "@/lib/utils";

const DEMO_FILES = [
  {
    name: "invoice_INV1022.pdf",
    label: "Perfect Match · auto-approve",
    description: "2 lines match PO-5002 exactly → approved with no human touch.",
  },
  {
    name: "invoice_INV1023.pdf",
    label: "Price Mismatch · approval",
    description: "Laptop unit price RM 500 over the PO → routed for approval.",
  },
  {
    name: "invoice_INV1026.pdf",
    label: "Quantity Mismatch · approval",
    description: "4 monitors invoiced against a 6-unit PO → quantity flag.",
  },
  {
    name: "invoice_INV1027.pdf",
    label: "Partial Match · multi-line",
    description: "Chair OK, desk overcharged → mixed results in one invoice.",
  },
  {
    name: "invoice_INV1028.pdf",
    label: "3-Line Perfect Match",
    description: "Paper, toner, staplers — all matched → auto-approved.",
  },
  {
    name: "invoice_INV1029.pdf",
    label: "Total Mismatch · tax diff",
    description: "Lines match but invoice total is RM 252 over → total flag.",
  },
  {
    name: "invoice_INV1047.pdf",
    label: "Missing PO · approval",
    description: "No purchase order on file → flagged for manual review.",
  },
  {
    name: "invoice_INV1053.pdf",
    label: "Processing Error · retry",
    description: "Extraction fails mid-run → demonstrates the retry flow.",
  },
  {
    name: "invoice_INV1054.pdf",
    label: "Multi-page · 3 pages",
    description: "Line items spread across 3 pages → stitched and auto-approved.",
  },
  {
    name: "invoice_INV1055.pdf",
    label: "USD Invoice · auto-approve",
    description: "US-dollar invoice matches PO-5010 exactly → approved.",
  },
  {
    name: "invoice_INV1056.pdf",
    label: "EUR Invoice · price mismatch",
    description: "Euro freight priced €3,050 vs PO €2,400 → routed for approval.",
  },
  {
    name: "invoice_INV1057.pdf",
    label: "Scanned Image · no text layer",
    description: "Image-only scan → the agent honestly reports it cannot read it.",
  },
  {
    name: "invoice_INV1058.pdf",
    label: "Bilingual · Bahasa + 中文",
    description: "Malay/Chinese line items matched via item codes → auto-approved.",
  },
] as const;

const HOW_IT_WORKS = [
  { title: "Upload", text: "Drop your invoice PDF — data is encrypted in transit." },
  { title: "AI extraction", text: "Vendor, line items, tax, totals are read automatically." },
  { title: "PO matching", text: "Every line item is checked against its purchase order." },
  { title: "Decision", text: "Perfect matches auto-approve; issues route to your review." },
];

export default function UploadPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [file, setFile] = useState<UploadedFile | null>(null);
  const [uploading, setUploading] = useState(false);

  const process = async (selected: UploadedFile) => {
    setUploading(true);
    try {
      const { id } = await invoiceService.uploadInvoice(selected);
      toast({
        variant: "info",
        title: "Invoice uploaded",
        description: `${selected.name} is queued for AI verification.`,
      });
      router.push(`/processing/${id}`);
    } catch (error) {
      toast({
        variant: "error",
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Please try again.",
      });
      setUploading(false);
    }
  };

  /** Demo files are real sample PDFs (public/samples) — in API mode their actual
   * bytes are extracted by the AI agent; in mock mode the filename resolves
   * the seeded demo outcome. */
  const processDemoFile = async (demoName: string) => {
    setUploading(true);
    try {
      const response = await fetch(`/samples/${demoName}`);
      if (!response.ok) throw new Error(`Sample file "${demoName}" could not be loaded.`);
      const blob = await response.blob();
      const sampleFile = new File([blob], demoName, { type: "application/pdf" });
      await process({
        name: demoName,
        size: sampleFile.size,
        type: "application/pdf",
        lastModified: sampleFile.lastModified,
        file: sampleFile,
      });
    } catch (error) {
      toast({
        variant: "error",
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Please try again.",
      });
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <PageHeader
        title="Upload Invoice"
        subtitle="Upload an invoice PDF and Invoice Sheriff will verify it against your purchase orders automatically."
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Invoice PDF</CardTitle>
          </CardHeader>
          <CardContent>
            <Dropzone onFileSelected={setFile} disabled={uploading} />
            <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-gray-100 pt-5">
              <Button
                variant="outline"
                onClick={() => setFile(null)}
                disabled={!file || uploading}
              >
                Clear
              </Button>
              <Button
                loading={uploading}
                disabled={!file}
                onClick={() => file && process(file)}
              >
                <Sparkles aria-hidden className="h-4 w-4" />
                Process Invoice
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>How it works</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="flex flex-col gap-4">
                {HOW_IT_WORKS.map((step, index) => (
                  <li key={step.title} className="flex gap-3">
                    <span
                      aria-hidden
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-50 text-xs font-semibold text-navy-700"
                    >
                      {index + 1}
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <p className="text-sm font-semibold text-navy-900">{step.title}</p>
                      <p className="text-xs leading-relaxed text-gray-500">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Demo files</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <p className="text-xs text-gray-500">
                No PDF handy? These sample files reproduce each verification journey for the demo.
              </p>
              {DEMO_FILES.map((demo) => (
                <button
                  key={demo.name}
                  type="button"
                  disabled={uploading}
                  onClick={() => void processDemoFile(demo.name)}
                  className={cn(
                    "flex flex-col gap-1 rounded-lg border border-gray-200 px-4 py-3 text-left",
                    "hover:border-gray-400 hover:bg-gray-50 disabled:opacity-60",
                    file?.name === demo.name && "border-navy-800 bg-navy-50/40"
                  )}
                >
                  <span className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                    <FileText aria-hidden className="h-4 w-4 text-danger-500" />
                    {demo.name}
                    <FlaskConical aria-hidden className="ml-auto h-3.5 w-3.5 text-gray-300" />
                  </span>
                  <span className="text-xs font-medium text-navy-700">{demo.label}</span>
                  <span className="text-xs leading-relaxed text-gray-500">{demo.description}</span>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <p className="flex items-center gap-2 text-xs text-gray-400">
        <ShieldCheck aria-hidden className="h-3.5 w-3.5 text-success-600" />
        {apiEnabled
          ? "Files are validated as PDF (max 10 MB) before processing. Invoices are stored in Cloud Storage and verified against live purchase-order data."
          : "Files are validated as PDF (max 10 MB) before processing. All demo data stays in-memory."}
        <ArrowRight aria-hidden className="h-3 w-3" />
      </p>
    </div>
  );
}