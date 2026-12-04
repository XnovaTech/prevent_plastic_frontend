"use client"

import {
  EnvelopeSimple,
  FacebookLogo,
  InstagramLogo,
  MapPin,
  Phone,
  TiktokLogo,
  YoutubeLogo,
} from "@phosphor-icons/react"
import type { ComponentType } from "react"

import { useAboutUs } from "@/hooks/useAboutUs"
import type { SocialPlatform } from "@/types/aboutUs"

type FooterContactGroup = {
  icon: ComponentType<{ size?: number; weight?: "bold" }>
  label: string
  values: string[]
  valueType: "address" | "email" | "phone"
}

function contactValues(values?: string[] | null) {
  return values?.map((value) => value.trim()).filter(Boolean) ?? []
}

const socialIcons: Record<SocialPlatform, ComponentType<{ size?: number; weight?: "bold" }>> = {
  facebook: FacebookLogo,
  instagram: InstagramLogo,
  tiktok: TiktokLogo,
  youtube: YoutubeLogo,
}

export function FooterContactDetails() {
  const { about, error, isLoading } = useAboutUs("public")

  if (isLoading || error || !about) {
    return null
  }

  const availableContactGroups: FooterContactGroup[] = [
    {
      icon: Phone,
      label: "Phone",
      valueType: "phone",
      values: contactValues(about.phone),
    },
    {
      icon: EnvelopeSimple,
      label: "Email",
      valueType: "email",
      values: contactValues(about.email),
    },
    {
      icon: MapPin,
      label: "Address",
      valueType: "address",
      values: contactValues(about.address),
    },
  ]
  const contactGroups = availableContactGroups.filter(
    (group) => group.values.length > 0,
  )
  const socialLinks = about.social_links?.filter((link) => link.url.trim()) ?? []

  if (!contactGroups.length && !socialLinks.length) {
    return null
  }

  return (
    <address className="w-full max-w-sm border-l border-[#e5e7df] pl-5 not-italic md:justify-self-center">
      {contactGroups.length ? (
        <dl className="space-y-3">
          {contactGroups.map(({ icon: Icon, label, valueType, values }) => (
            <div
              className="grid grid-cols-[92px_minmax(0,1fr)] items-start gap-x-3"
              key={valueType}
            >
              <dt className="flex items-center gap-1.5 pt-0.5 text-[10px] font-bold tracking-[0.13em] text-brand-3 uppercase">
                <Icon aria-hidden="true" size={14} weight="bold" />
                {label}
              </dt>
              <dd className="min-w-0 space-y-1 text-xs leading-5 font-medium text-[#59675f]">
                {values.map((value) => {
                  if (valueType === "phone") {
                    return (
                      <a
                        className="block break-words transition-colors hover:text-brand-3"
                        href={`tel:${value.replace(/\s+/g, "")}`}
                        key={value}
                      >
                        {value}
                      </a>
                    )
                  }

                  if (valueType === "email") {
                    return (
                      <a
                        className="block break-all transition-colors hover:text-brand-3"
                        href={`mailto:${value}`}
                        key={value}
                      >
                        {value}
                      </a>
                    )
                  }

                  return <p key={value}>{value}</p>
                })}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      {socialLinks.length ? (
        <div aria-label="Social media links" className="mt-4 flex items-center gap-2">
          {socialLinks.map(({ platform, url }) => {
            const Icon = socialIcons[platform]
            const label = platform[0].toUpperCase() + platform.slice(1)

            return (
              <a
                aria-label={`Visit us on ${label}`}
                className="inline-flex rounded-full p-1.5 text-brand-3 transition-colors hover:bg-[#edf3e9]"
                href={url}
                key={platform}
                rel="noreferrer"
                target="_blank"
              >
                <Icon aria-hidden="true" size={17} weight="bold" />
              </a>
            )
          })}
        </div>
      ) : null}
    </address>
  )
}
