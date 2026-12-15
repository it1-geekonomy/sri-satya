import Image from "next/image";
import { Typography } from "@/lib/Typography";
import {
  CONTACT_CONTENT,
  CONTACT_DETAILS,
  CONTACT_SOCIAL_LINKS,
} from "@/domains/contacus/constants/contact";

export default function ContactInfo() {
  return (
    <div className="flex flex-col">
      {/* Label */}
      <div className="flex items-center justify-center gap-2 sm:justify-start">
        <span
          aria-hidden="true"
          className="block size-[clamp(10px,0.85vw,16px)] shrink-0 bg-[#6B1720]"
        />
        <Typography
          as="p"
          variant="body"
          className="font-55-roman uppercase leading-none tracking-[0.3em] text-black"
        >
          {CONTACT_CONTENT.label}
        </Typography>
      </div>

      <Typography
        as="h2"
        variant="heading-1"
        className="mx-auto mt-[clamp(32px,3.2vw,61px)] max-w-[650px] text-center font-55-roman leading-[1.05] text-[#202020] sm:mx-0 sm:text-left"
      >
        {CONTACT_CONTENT.heading}
      </Typography>

      <Typography
        as="p"
        variant="body-3"
        className="mx-auto mt-[clamp(24px,2.2vw,42px)] max-w-[580px] text-center font-45-light tracking-normal text-[#626260] sm:mx-0 sm:text-left"
      >
        {CONTACT_CONTENT.description}
      </Typography>

      <dl className="mt-[clamp(28px,2.5vw,47px)] flex flex-col gap-[clamp(28px,2.7vw,51px)]">
        {CONTACT_DETAILS.map(({ label, value, href }) => (
          <div key={label} className="flex flex-col gap-[clamp(8px,0.8vw,15px)]">
            <Typography as="dt" variant="body" className="font-55-roman leading-6 text-[#202020]">
              {label}
            </Typography>
            <dd>
              <Typography
                as="a"
                variant="body-2"
                href={href}
                className="break-words font-55-roman leading-7 text-[#202020] transition-opacity hover:opacity-70"
              >
                {value}
              </Typography>
            </dd>
          </div>
        ))}
      </dl>

      <ul className="mt-[clamp(24px,2vw,39px)] flex items-center gap-[18px]">
        {CONTACT_SOCIAL_LINKS.map(({ name, href, icon }) => (
          <li key={name}>
            <a
              href={href}
              aria-label={name}
              target="_blank"
              rel="noopener noreferrer"
              className="block transition-opacity hover:opacity-70"
            >
              <Image
                src={icon}
                alt=""
                width={26}
                height={26}
                className="size-[clamp(20px,1.36vw,26px)]"
              />
            </a>
          </li>
        ))}
      </ul>

      <hr className="mt-[clamp(32px,3.45vw,66px)] border-0 border-t border-[#C9C9C5]" />
    </div>
  );
}