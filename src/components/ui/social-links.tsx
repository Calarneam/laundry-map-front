import {
  ExternalLink,
  Facebook,
  Globe,
  Instagram,
  Linkedin,
  X as XIcon,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { SocialLink } from "@/types/laundry";

const SOCIAL_ICON_BY_CODE: Record<string, LucideIcon> = {
  website: Globe,
  facebook: Facebook,
  instagram: Instagram,
  x: XIcon,
  linkedin: Linkedin,
};

export function getSocialLinkIcon(type: string): LucideIcon {
  return SOCIAL_ICON_BY_CODE[type] ?? ExternalLink;
}

export function SocialLinks({
  links,
  className,
  ariaLabel = "Social links",
  getLinkAriaLabel = (label) => `Open ${label}`,
}: {
  links?: SocialLink[];
  className?: string;
  ariaLabel?: string;
  getLinkAriaLabel?: (label: string) => string;
}) {
  const visibleLinks = (links ?? []).filter((link) => link.url.trim());

  if (visibleLinks.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label={ariaLabel}
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {visibleLinks.map((link) => {
        const Icon = getSocialLinkIcon(link.type);
        const label = link.label ?? link.type;

        return (
          <a
            key={`${link.type}-${link.url}`}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={getLinkAriaLabel(label)}
            title={label}
            className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-primary/50 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:size-9"
          >
            <Icon className="size-4" aria-hidden />
            <span className="sr-only">{label}</span>
          </a>
        );
      })}
    </nav>
  );
}
