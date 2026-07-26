/**
 * Shared design tokens for the ASHA AI revamp.
 *
 * Base aesthetic (from the landing reference): soft #f0f0ee canvas, #EDEDED pills,
 * white rounded cards with hairline borders, gray text, pill buttons, arrow
 * micro-interactions.
 *
 * Each user role carries its own accent so the "vibe" matches who is using it:
 *  - beneficiary  -> rose   (rural women & adolescent girls, menstrual/maternal health)
 *  - asha_worker  -> emerald (frontline community health worker — growth, care)
 *  - partner      -> indigo  (NGO / hospital / government — institutional, trusted)
 */

export type Role = 'beneficiary' | 'asha_worker' | 'partner';

export interface RoleTheme {
  /** Tailwind color family name, e.g. "rose" */
  name: string;
  /** Solid accent button bg */
  solid: string;
  /** Accent text */
  text: string;
  /** Soft tinted surface (chips, icon wells) */
  soft: string;
  /** Soft surface text */
  softText: string;
  /** Ring / border accent */
  ring: string;
  /** Gradient (for hero strips, loaders) */
  gradient: string;
  /** Literal blob bg class (kept whole so Tailwind JIT keeps it) */
  blob: string;
  /** Hex used for inline styles / charts */
  hex: string;
  /** Emoji-free human label */
  label: string;
}

export const ROLE_THEME: Record<Role, RoleTheme> = {
  beneficiary: {
    name: 'rose',
    solid: 'bg-rose-500 hover:bg-rose-600 text-white',
    text: 'text-rose-500',
    soft: 'bg-rose-50',
    softText: 'text-rose-600',
    ring: 'border-rose-200',
    gradient: 'from-rose-400 to-pink-500',
    blob: 'bg-rose-200',
    hex: '#f43f5e',
    label: 'Beneficiary',
  },
  asha_worker: {
    name: 'emerald',
    solid: 'bg-emerald-500 hover:bg-emerald-600 text-white',
    text: 'text-emerald-600',
    soft: 'bg-emerald-50',
    softText: 'text-emerald-700',
    ring: 'border-emerald-200',
    gradient: 'from-emerald-400 to-teal-500',
    blob: 'bg-emerald-200',
    hex: '#10b981',
    label: 'ASHA Worker',
  },
  partner: {
    name: 'indigo',
    solid: 'bg-indigo-500 hover:bg-indigo-600 text-white',
    text: 'text-indigo-600',
    soft: 'bg-indigo-50',
    softText: 'text-indigo-700',
    ring: 'border-indigo-200',
    gradient: 'from-indigo-400 to-violet-500',
    blob: 'bg-indigo-200',
    hex: '#6366f1',
    label: 'Partner',
  },
};

export const getTheme = (role: Role): RoleTheme => ROLE_THEME[role];

/** Shared surface classes — the reference card look. */
export const surface = {
  page: 'bg-[#f0f0ee]',
  pill: 'bg-[#EDEDED]',
  card: 'bg-white border border-black/5 rounded-3xl shadow-sm',
  cardHover: 'transition-shadow duration-300 hover:shadow-lg',
};
