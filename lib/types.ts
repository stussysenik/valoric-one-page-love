// ============================================================
// Valoric Type System — Matt Pocock patterns
// Branded types, discriminated unions, closed sets, exhaustive matching
// ============================================================

// === Branded IDs — cannot be mixed up at compile time ===
declare const AppIdBrand: unique symbol
declare const BriefHashBrand: unique symbol
declare const IrHashBrand: unique symbol
declare const HtmlHashBrand: unique symbol
declare const SignatureBrand: unique symbol

export type AppId = string & { readonly [AppIdBrand]: typeof AppIdBrand }
export type BriefHash = string & { readonly [BriefHashBrand]: typeof BriefHashBrand }
export type IrHash = string & { readonly [IrHashBrand]: typeof IrHashBrand }
export type HtmlHash = string & { readonly [HtmlHashBrand]: typeof HtmlHashBrand }
export type Signature = string & { readonly [SignatureBrand]: typeof SignatureBrand }

// === Constructors (the ONLY way to create these) ===
export const AppId = (s: string): AppId => s as AppId
export const BriefHash = (s: string): BriefHash => s as BriefHash
export const IrHash = (s: string): IrHash => s as IrHash
export const HtmlHash = (s: string): HtmlHash => s as HtmlHash
export const Signature = (s: string): Signature => s as Signature

// === Closed token set — no literals outside this ===
export const TOKENS = {
  color: {
    bg: '#0E0E10',
    surface: '#17171C',
    surface2: '#1F1F26',
    border: '#2C2C35',
    borderStrong: '#3A3A45',
    text: '#EDEDF0',
    textDim: '#9A9AA6',
    textFaint: '#63636E',
    accent: '#5C7CFF',
    accentHover: '#7192FF',
    accentPressed: '#4665E0',
    danger: '#FF5C5C',
  },
  type: {
    display: 28,
    title: 20,
    heading: 15,
    body: 13,
    label: 12,
    caption: 11,
  },
  spacing: {
    s2: 2,
    s4: 4,
    s8: 8,
    s12: 12,
    s16: 16,
    s24: 24,
    s32: 32,
    s48: 48,
    s64: 64,
  },
  radius: {
    control: 2,
    card: 4,
    panel: 6,
    dialog: 8,
    pill: 999,
  },
  motion: {
    instant: 0,
    fast: 90,
    base: 150,
    slow: 240,
    deliberate: 360,
  },
} as const

export type ColorToken = keyof typeof TOKENS.color
export type TypeToken = keyof typeof TOKENS.type
export type SpaceToken = keyof typeof TOKENS.spacing
export type RadiusToken = keyof typeof TOKENS.radius
export type MotionToken = keyof typeof TOKENS.motion

// All valid hex values (for gate checking)
export const VALID_HEX_VALUES: readonly string[] = Object.values(TOKENS.color)

// All valid spacing values (for gate checking)
export const VALID_SPACING_VALUES: readonly number[] = Object.values(TOKENS.spacing)

// All valid type values (for gate checking)
export const VALID_TYPE_VALUES: readonly number[] = Object.values(TOKENS.type)

// === The IR — the fossil fuel, formalized ===
export type Role = 'head' | 'sub' | 'body' | 'note' | 'nav' | 'item' | 'media' | 'val' | 'none'
export type SpaceRank = 'micro' | 'inline' | 'within' | 'groupPad' | 'between' | 'sections' | 'page'
export type Dir = 'h' | 'v'

export type Node =
  | { readonly kind: 'stack'; readonly dir: Dir; readonly gap: SpaceRank; readonly children: readonly Node[] }
  | { readonly kind: 'grid'; readonly cols: 2 | 3 | 4 | 6; readonly gap: SpaceRank; readonly children: readonly Node[] }
  | { readonly kind: 'text'; readonly role: Role; readonly slot: 'text' | 'label'; readonly content: string }
  | { readonly kind: 'button'; readonly role: Role; readonly label: string }
  | { readonly kind: 'img'; readonly alt: string }
  | { readonly kind: 'screen'; readonly at: number; readonly children: readonly Node[] }

export type IR = {
  readonly version: 0
  readonly root: Node
  readonly role: 'hero' | 'features' | 'social' | 'pricing' | 'cta' | 'footer'
}

// === Generation outcome — discriminated union, no broken states ===
export type GenerationOutcome =
  | { readonly status: 'passed'; readonly ir: IR; readonly html: string; readonly signature: Signature }
  | { readonly status: 'failed'; readonly rule: string; readonly path: string; readonly msg: string }

// === The signed document — the primitive you sell ===
export type SignedDocument = {
  readonly ir: IR
  readonly html: string
  readonly signature: Signature
  readonly publicKey: string
  readonly generatedAt: number
}

// === Registry entry ===
export type AppRecord = {
  readonly appId: AppId
  readonly briefHash: BriefHash
  readonly irHash: IrHash
  readonly htmlHash: HtmlHash
  readonly signature: Signature
  readonly url: string
  readonly createdAt: number
  readonly outcome: GenerationOutcome
}

// === Exhaustive matching helper — never forget a case ===
export function matchGeneration<T>(
  outcome: GenerationOutcome,
  handlers: {
    passed: (o: Extract<GenerationOutcome, { status: 'passed' }>) => T
    failed: (o: Extract<GenerationOutcome, { status: 'failed' }>) => T
  }
): T {
  if (outcome.status === 'passed') return handlers.passed(outcome)
  return handlers.failed(outcome)
}
