"use client";

import Select from "@/components/common/select";
import { storeLine } from "@/components/sponsor/affiliate-program/data";
import { LABEL, SELECT } from "@/components/sponsor/affiliate-program/styles";
import type { MerchantQrCode, OfferVersionLocation } from "@/utils/types/affiliate-program";

interface QrStorePickerProps {
  offerId: string;
  locations: OfferVersionLocation[];
  // A store's key (see storeKey).
  value: string;
  onChange: (key: string) => void;
}

// A store of the offer's version, as the picker's value.
export const storeKey = (location: OfferVersionLocation, index: number) =>
  location.merchantLocationId ?? location.sponsorLocationId ?? `store-${index}`;

// Whether a QR code belongs to the store with this key.
export const isStoreCode = (qr: MerchantQrCode, key: string) =>
  qr.location?.merchantLocationId === key || qr.location?.sponsorLocationId === key;

// Picks which store's QR code the QR panel shows, for an offer with several stores. It sits on the live version's
// card, under its title, so the QR panel beside it stays as short as one code.
export default function QrStorePicker({ offerId, locations, value, onChange }: QrStorePickerProps) {
  return (
    <Select
      label="Show the QR code for"
      name={`qr-store-${offerId}`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      options={locations.map((location, i) => ({ value: storeKey(location, i), label: storeLine(location) }))}
      variant="dark"
      labelClassName={LABEL}
      selectClassName={SELECT}
    />
  );
}
