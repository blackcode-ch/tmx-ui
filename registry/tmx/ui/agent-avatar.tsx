"use client"

import * as React from "react"
import { createAvatar } from "@dicebear/core"
import { notionists } from "@dicebear/collection"

import { cn } from "@/lib/utils"

type AgentAvatarProps = Omit<React.ComponentProps<"span">, "color"> & {
  /** Seed. The same name always gives the same face. */
  name: string
  /** Diameter in px. */
  size?: number
  /**
   * Circle colour. Defaults to the theme accent (follows --tmx-accent live).
   * Pass any CSS colour to override, e.g. "#A78BFA".
   */
  color?: string
}

/**
 * Agent avatar: a DiceBear "notionists" face on a solid colour circle.
 * Style: notionists by Zoish (https://www.zoish.com), licensed CC0 1.0. Generation by @dicebear/core (MIT).
 */
function AgentAvatar({ name, size = 32, color, className, style, ...props }: AgentAvatarProps) {
  const uri = React.useMemo(
    () => createAvatar(notionists, { seed: name }).toDataUri(),
    [name]
  )
  return (
    <span
      data-slot="agent-avatar"
      role="img"
      aria-label={name}
      className={cn("inline-block shrink-0 overflow-hidden rounded-full", className)}
      style={{
        width: size,
        height: size,
        backgroundColor: color ?? "var(--tmx-accent)",
        backgroundImage: `url("${uri}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        ...style,
      }}
      {...props}
    />
  )
}

export { AgentAvatar }
export type { AgentAvatarProps }
