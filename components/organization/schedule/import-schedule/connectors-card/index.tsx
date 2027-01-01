"use client";

import { useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import Button from "@/components/common/button";
import Input from "@/components/common/input";
import SectionCard from "@/components/common/section-card";
import Select from "@/components/common/select";
import {
  CONNECTION_TYPE_OPTIONS,
  SCHOOL_CONNECTORS,
  isIcsLink,
  type ConnectionType,
  type SchoolConnectorId,
} from "@/components/organization/schedule/import-schedule/data";
import PlatformLogo from "@/components/organization/schedule/import-schedule/platform-logo";

interface ConnectorValues {
  type: ConnectionType;
  apiKey: string;
  secretKey: string;
  icsLink: string;
}

interface KeyFieldProps {
  name: string;
  caption: string;
  value: string;
  onChange: (value: string) => void;
  valid: boolean;
  placeholder?: string;
  // Dots instead of the characters, as Figma shows the secret key. Not type="password": its show/hide button
  // would sit where the green check goes.
  masked?: boolean;
}

// Figma "input-base" with the green check once the value looks right, and its caption 4px below.
function KeyField({ name, caption, value, onChange, valid, placeholder, masked }: KeyFieldProps) {
  return (
    <div className="flex flex-1 min-w-0 flex-col gap-1">
      <Input
        label={caption}
        labelClassName="sr-only"
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        inputClassName={masked ? "[-webkit-text-security:disc]" : undefined}
        suffix={
          valid && (
            <Image src="/icons/icon-check-circle.svg" alt="Looks right" width={24} height={24} className="block size-6" />
          )
        }
      />
      <p className="text-sm leading-[19px] text-white/60">{caption}</p>
    </div>
  );
}

// Figma "Connect other platforms" (2.5a School): each athletic platform with how it connects (an API key and
// secret, or a calendar link). None of them has a backend integration yet, so Connect says so instead of
// pretending to connect, and nothing typed here is sent anywhere.
export default function ConnectorsCard({ badge }: { badge: string }) {
  const [values, setValues] = useState<Record<SchoolConnectorId, ConnectorValues>>(
    () =>
      Object.fromEntries(
        SCHOOL_CONNECTORS.map((c) => [c.id, { type: c.defaultType, apiKey: "", secretKey: "", icsLink: "" }])
      ) as Record<SchoolConnectorId, ConnectorValues>
  );

  const update = (id: SchoolConnectorId, patch: Partial<ConnectorValues>) =>
    setValues((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));

  return (
    <SectionCard
      badge={badge}
      relaxed
      title="Connect other platforms"
      description="Connect the athletic platform your school already uses. Games sync automatically."
    >
      <div className="flex flex-col gap-6">
        {SCHOOL_CONNECTORS.map((c, index) => {
          const v = values[c.id];
          const row = (
            // Below sm the logo and dropdown share a line and the fields go full width under them.
            <div className="flex flex-wrap sm:flex-nowrap items-start gap-4">
              <PlatformLogo id={c.id} />
              <Select
                label={`${c.name} connection type`}
                labelClassName="sr-only"
                name={`connector-type-${c.id}`}
                value={v.type}
                onChange={(e) => update(c.id, { type: e.target.value as ConnectionType })}
                options={CONNECTION_TYPE_OPTIONS}
                className="w-[144px] shrink-0"
              />
              <div className="flex w-full sm:w-auto sm:flex-1 min-w-0 flex-col sm:flex-row gap-4">
                {v.type === "api" ? (
                  <>
                    <KeyField
                      name={`connector-api-key-${c.id}`}
                      caption="API key"
                      value={v.apiKey}
                      onChange={(apiKey) => update(c.id, { apiKey })}
                      valid={v.apiKey.trim().length > 0}
                    />
                    <KeyField
                      name={`connector-secret-key-${c.id}`}
                      caption="Secret key"
                      value={v.secretKey}
                      onChange={(secretKey) => update(c.id, { secretKey })}
                      valid={v.secretKey.trim().length > 0}
                      masked
                    />
                  </>
                ) : (
                  <KeyField
                    name={`connector-ics-${c.id}`}
                    caption="ICS link"
                    value={v.icsLink}
                    onChange={(icsLink) => update(c.id, { icsLink })}
                    valid={isIcsLink(v.icsLink)}
                    placeholder="https://"
                  />
                )}
              </div>
            </div>
          );
          // Figma labels only the first row's column.
          return index === 0 ? (
            <div key={c.id} className="flex flex-col gap-2">
              <p className="text-sm leading-5 text-white">Choose Connection type</p>
              {row}
            </div>
          ) : (
            <div key={c.id}>{row}</div>
          );
        })}
      </div>
      <Button
        variant="glass"
        label="Connect"
        onClick={() => toast("Connecting Arbiter and Rank One is coming soon.")}
        className="self-start px-6"
      />
    </SectionCard>
  );
}
