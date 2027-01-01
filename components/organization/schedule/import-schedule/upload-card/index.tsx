"use client";

import Image from "next/image";
import Button from "@/components/common/button";
import FileUpload from "@/components/common/file-upload";
import Loader from "@/components/common/loader";
import SectionCard from "@/components/common/section-card";
import { downloadCsvTemplate, UPLOAD_ACCEPT } from "@/components/organization/schedule/import-schedule/data";

interface UploadCardProps {
  badge: string;
  // Bumped to empty the dropzone again (a rejected or failed file).
  resetKey: number;
  reading: boolean;
  onFile: (file: File) => void;
  onClear: () => void;
  // Enabled once a file has been read.
  canPreview: boolean;
  onPreview: () => void;
  // Every bad row of the last CSV, as the backend words them ("Row 3: Opponent is required").
  rowErrors?: string[];
}

// Rows listed under the dropzone; the rest are counted.
const MAX_ROW_ERRORS = 10;

// Figma "Upload your file" card (2.5a School, 2.5d Club team): the dropzone, then Download CSV Template and
// Preview Data.
export default function UploadCard({
  badge,
  resetKey,
  reading,
  onFile,
  onClear,
  canPreview,
  onPreview,
  rowErrors = [],
}: UploadCardProps) {
  const more = rowErrors.length - MAX_ROW_ERRORS;
  return (
    <SectionCard badge={badge} title="Upload your file" description="You can upload CSV, PDF, JPG or PNG." relaxed>
      <FileUpload
        key={resetKey}
        variant="csv"
        accept={UPLOAD_ACCEPT}
        onFile={(file) => onFile(file)}
        onClear={onClear}
        // Figma: as wide as its label, 24px each side (138px).
        chooseButtonClassName="w-auto px-6"
      />
      {reading && (
        <div role="status" className="-mt-2 flex items-center gap-2 text-sm leading-5 text-white/60">
          <Loader size="sm" />
          Reading your schedule…
        </div>
      )}
      {/* Nothing was saved: every row to fix, so the whole file can be corrected in one go. */}
      {rowErrors.length > 0 && (
        <div role="alert" className="-mt-2 flex flex-col gap-1 text-sm leading-5">
          <p className="font-semibold text-white">Nothing was imported. Fix these rows and upload the file again:</p>
          <ul className="flex flex-col gap-0.5 text-error">
            {rowErrors.slice(0, MAX_ROW_ERRORS).map((message, i) => (
              <li key={i}>{message}</li>
            ))}
          </ul>
          {more > 0 && <p className="text-white/60">{`and ${more} more`}</p>}
        </div>
      )}
      <div className="flex flex-wrap items-start gap-6">
        <Button
          variant="link"
          label="Download CSV Template"
          icon={<Image src="/icons/icon-cloud-download.svg" alt="" width={24} height={24} className="size-6" />}
          onClick={downloadCsvTemplate}
        />
        <Button
          variant="link"
          label="Preview Data"
          icon={<Image src="/icons/icon-eye.svg" alt="" width={24} height={24} className="size-6" />}
          onClick={onPreview}
          disabled={!canPreview}
        />
      </div>
    </SectionCard>
  );
}
