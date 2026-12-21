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
}

// Figma "Upload your file" card (2.5a School, 2.5d Club team): the dropzone, then Download CSV Template and
// Preview Data.
export default function UploadCard({ badge, resetKey, reading, onFile, onClear, canPreview, onPreview }: UploadCardProps) {
  return (
    <SectionCard badge={badge} title="Upload your file" description="You can upload CSV, PDF, JPG or PNG." relaxed>
      <FileUpload key={resetKey} variant="csv" accept={UPLOAD_ACCEPT} onFile={(file) => onFile(file)} onClear={onClear} />
      {reading && (
        <div role="status" className="-mt-2 flex items-center gap-2 text-sm leading-5 text-white/60">
          <Loader size="sm" />
          Reading your schedule…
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
