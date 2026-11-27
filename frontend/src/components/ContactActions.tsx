"use client";

import { MessageCircle, Phone } from "lucide-react";
import { whatsappLink } from "@/lib/utils";
import { ButtonLink } from "./ui";

/** Standard Call + WhatsApp icon buttons, used on every list */
export function ContactActions({
  phone,
  message = "",
  onWhatsApp,
  showCall = true,
}: {
  phone: string;
  message?: string;
  onWhatsApp?: () => void;
  showCall?: boolean;
}) {
  return (
    <>
      {showCall && (
        <ButtonLink href={`tel:${phone}`} variant="secondary" size="icon" title="Call">
          <Phone />
        </ButtonLink>
      )}
      <ButtonLink href={whatsappLink(phone, message)} variant="whatsapp" size="icon" title="WhatsApp" onClick={onWhatsApp}>
        <MessageCircle />
      </ButtonLink>
    </>
  );
}
