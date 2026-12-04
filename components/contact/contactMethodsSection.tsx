"use client"

import {
  EnvelopeSimple,
  FacebookLogo,
  InstagramLogo,
  MapPin,
  Phone,
  ShareNetwork,
  TiktokLogo,
  YoutubeLogo,
} from "@phosphor-icons/react/dist/ssr"

import { useAboutUs } from "@/hooks/useAboutUs"
import { contactPageMock } from "@/mock/contactPageMock"

const socialIcons = { facebook: FacebookLogo, instagram: InstagramLogo, tiktok: TiktokLogo, youtube: YoutubeLogo }

const methodToneClass = {
  sage: "bg-[#e8f0e3] text-[#3c6950]",
  peach: "bg-[#f9e8df] text-[#a65e46]",
  lavender: "bg-[#eee9f5] text-[#705b89]",
  butter: "bg-[#f6f0d8] text-[#8a7440]",
}

export function ContactMethodsSection() {
  const { methodsIntro } = contactPageMock
  const { about } = useAboutUs("public")
  const methods = [
    { id: "email", title: "Email", description: "Write whenever it suits you.", value: about?.email?.[0], href: about?.email?.[0] ? `mailto:${about.email[0]}` : undefined, icon: EnvelopeSimple, tone: "sage" as const },
    { id: "phone", title: "Phone", description: "Call us during business hours.", value: about?.phone?.[0], href: about?.phone?.[0] ? `tel:${about.phone[0]}` : undefined, icon: Phone, tone: "peach" as const },
    { id: "address", title: "Visit", description: "Find us here.", value: about?.address?.[0], icon: MapPin, tone: "lavender" as const },
  ].filter((method) => method.value)

  return (
    <div className="mx-auto max-w-[520px] space-y-6 lg:mx-0" data-aos="fade-up">
      <div>
      
        <h1 className="mt-1.5 font-serif text-[30px] leading-tight tracking-[-0.04em] text-brand sm:text-[38px]">
          {methodsIntro.title}
        </h1>
        <p className="mt-3 max-w-[480px] text-[12px] leading-6 text-brand-light sm:mt-4 sm:text-[13px]">
          {methodsIntro.note}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1" data-aos="fade-up" data-aos-delay="100">
        {methods.map((method) => {
          const Icon = method.icon
          const tone = methodToneClass[method.tone]

          return (
            <article
              className="group rounded-[20px] border border-[#e1e8df] bg-white/80 p-4 shadow-[0_8px_24px_-22px_rgba(27,65,56,0.5)] transition duration-200 hover:-translate-y-0.5 hover:border-[#c7d8c7] hover:bg-white hover:shadow-[0_14px_30px_-22px_rgba(27,65,56,0.45)] sm:p-5"
              key={method.id}
            >
              <div className="flex items-start gap-3.5">
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-[13px] ${tone}`}
                >
                  <Icon aria-hidden="true" size={18} weight="duotone" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-[13px] font-semibold text-[#263d34]">
                    {method.title}
                  </h2>
                  <p className="mt-1 text-[11px] leading-5 text-brand-lighter">
                    {method.description}
                  </p>
                  {method.href ? (
                    <a
                      className="mt-2 inline-block break-words text-[12px] font-semibold text-brand-3 underline decoration-transparent underline-offset-4 transition-colors hover:text-brand-orange hover:decoration-current focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-2"
                      href={method.href}
                      rel={method.href.startsWith("https:") ? "noreferrer" : undefined}
                    >
                      {method.value}
                    </a>
                  ) : (
                    <p className="mt-2 break-words text-[12px] font-semibold text-brand-3">
                      {method.value}
                    </p>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </div>
      {(about?.social_links?.length ?? 0) > 0 ? (
        <article className="rounded-[20px] border border-[#e1e8df] bg-white/80 p-4 shadow-[0_8px_24px_-22px_rgba(27,65,56,0.5)] sm:p-5">
          <div className="flex items-start gap-3.5"><span className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-[#f6f0d8] text-[#8a7440]"><ShareNetwork size={18} weight="duotone" /></span><div><h2 className="text-[13px] font-semibold text-[#263d34]">Follow along</h2><p className="mt-1 text-[11px] leading-5 text-brand-lighter">Small updates, good finds, less waste.</p><div className="mt-3 flex gap-2">{about?.social_links?.map((link) => { const Icon = socialIcons[link.platform]; return <a aria-label={link.platform} className="rounded-full p-1.5 text-brand-3 hover:bg-[#edf3e9]" href={link.url} key={link.platform} rel="noreferrer" target="_blank"><Icon size={19} weight="fill" /></a> })}</div></div></div>
        </article>
      ) : null}
    </div>
  )
}
