import type { ComponentProps, ReactNode } from 'react'

export const APP_SHELL =
  'mx-auto flex min-h-dvh max-w-136 flex-col gap-5 px-5 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(1.25rem+env(safe-area-inset-bottom))]'
export const LABEL = 'text-[0.9375rem] font-semibold text-muted'
export const MUTED = 'text-[0.9375rem] text-muted'
export const SECTION = 'grid gap-3'
export const FIELD = 'grid gap-1.5 text-[0.9375rem] text-muted'
export const FIELD_CONTROL = 'min-h-13 w-full rounded-ui border border-line bg-surface p-3 text-ink'
export const BUTTON_PAIR = 'grid grid-cols-2 gap-3'
const MESSAGE_BOX = 'rounded-ui border bg-surface px-4 py-3 text-[0.9375rem]'
export const ALERT = `${MESSAGE_BOX} border-danger text-danger`
export const NOTICE = `${MESSAGE_BOX} border-line text-ink`

type ButtonVariant = 'default' | 'primary' | 'danger' | 'quiet'

const BUTTON_BASE =
  'min-h-13 cursor-pointer rounded-ui border font-semibold disabled:cursor-not-allowed disabled:opacity-45'

const BUTTON_VARIANTS: Readonly<Record<ButtonVariant, string>> = {
  default: 'border-line bg-surface px-5 text-ink',
  primary: 'border-accent bg-accent px-5 text-accent-ink',
  danger: 'border-danger bg-surface px-5 text-danger',
  quiet: 'border-transparent bg-transparent px-2 text-muted',
}

type ButtonProps = ComponentProps<'button'> & { variant?: ButtonVariant }

export const Button = ({ variant = 'default', ...props }: ButtonProps) => (
  <button type="button" className={`${BUTTON_BASE} ${BUTTON_VARIANTS[variant]}`} {...props} />
)

export const Screen = ({ children }: { children: ReactNode }) => (
  <main className="flex flex-1 flex-col gap-7.5">{children}</main>
)

export const Bar = ({ children }: { children: ReactNode }) => (
  <header className="flex min-h-13 items-center justify-between">{children}</header>
)

/** Bottom action area, kept within thumb reach on a phone. */
export const Actions = ({ children }: { children: ReactNode }) => (
  <div className="sticky bottom-[calc(1.25rem+env(safe-area-inset-bottom))] mt-auto grid gap-3">
    {children}
  </div>
)

type AnswerListProps = ComponentProps<'ol'> & { lines: readonly string[] }

export const AnswerList = ({ lines, className = '', ...props }: AnswerListProps) => (
  <ol
    className={`grid list-decimal gap-2.5 pl-5 marker:text-muted marker:tabular-nums motion-safe:animate-reveal ${className}`}
    {...props}
  >
    {lines.map((line) => (
      <li key={line}>{line}</li>
    ))}
  </ol>
)

const RING_SIZE = 56
const RING_STROKE = 4
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

type CountdownRingProps = { remaining: number; total: number; isTimedOut: boolean }

/** Circular countdown. Decorative: the text next to it carries the same value. */
export const CountdownRing = ({ remaining, total, isTimedOut }: CountdownRingProps) => (
  <div className="relative size-14 shrink-0" aria-hidden="true">
    <svg viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`} className="size-full -rotate-90" fill="none">
      <circle
        cx={RING_SIZE / 2}
        cy={RING_SIZE / 2}
        r={RING_RADIUS}
        strokeWidth={RING_STROKE}
        className="stroke-line"
      />
      <circle
        cx={RING_SIZE / 2}
        cy={RING_SIZE / 2}
        r={RING_RADIUS}
        strokeWidth={RING_STROKE}
        strokeLinecap="round"
        strokeDasharray={RING_CIRCUMFERENCE}
        strokeDashoffset={RING_CIRCUMFERENCE * (1 - remaining / total)}
        className="stroke-accent motion-safe:transition-[stroke-dashoffset] motion-safe:duration-250 motion-safe:ease-linear"
      />
    </svg>
    <span
      className={`absolute inset-0 grid place-items-center text-base font-semibold tabular-nums ${isTimedOut ? 'text-danger' : 'text-ink'}`}
    >
      {remaining}
    </span>
  </div>
)
