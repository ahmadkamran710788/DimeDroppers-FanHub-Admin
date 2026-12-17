---
name: web-best-practices
description: >
  Defines the coding standards and best practices for this project's frontend.
  Use this skill whenever you are writing any new code — components, forms,
  pages, utilities, or anything else. Trigger on requests like "add a form",
  "create a component", "build a page", "add a field", "write a feature", or
  any coding task. This skill is the source of truth for how code should be
  written and must be consulted before writing any component, form, or utility.
---

# Coding Best Practices

These practices must be followed in all new frontend code written for this project.

---

## 1. Tailwind CSS — Always Use It for Styling

All visual styling is done with Tailwind utility classes. Never use inline `style={{}}` for anything that Tailwind can handle, and never write custom CSS unless it is a genuinely one-off animation or something Tailwind cannot express.

**The `cn` utility is always used to compose class names** — never concatenate class strings manually. Import it from `@/utils/cn`:

```typescript
import { cn } from '@/utils/cn';

// Good — conditional classes composed safely
<div className={cn('base-class', isActive && 'active-class', className)} />

// Bad — string concatenation
<div className={'base-class ' + (isActive ? 'active-class' : '')} />
```

**`cn` is implemented with `clsx` + `tailwind-merge`** so conflicting utilities resolve correctly (e.g. `px-4` later overrides `px-2`).

### Tailwind patterns

The **patterns** below are canonical (mobile-first responsive prefixes, state variants, flex layout, error → `border-red-500`). The **specific values** — exact hex colors, radii, font sizes/weights — are illustrative from one project; substitute this project's own design tokens (defined in `globals.css` `@theme`).

```typescript
// Responsive prefixes — pattern: mobile-first, then a breakpoint
'py-3 md:py-4 px-4 md:px-6'       // illustrative spacing; use your scale

// State variants
'hover:bg-neutral-700'            // illustrative color
'disabled:opacity-30 disabled:cursor-not-allowed'
'focus:outline-none'

// Flexbox layout
'flex items-center justify-center gap-2'
'flex flex-col space-y-5'

// Positioning
'absolute left-4 top-1/2 -translate-y-1/2'
'relative w-full'

// Typography — values illustrative; prefer named tokens over arbitrary values where they exist
'text-[14px] font-[500] text-black'
'placeholder:font-[400] placeholder:text-[#C1C1C1]'   // #C1C1C1 is one project's placeholder color

// Borders & radius
'border border-muted rounded-[8px]'   // `border-muted` requires a --color-muted theme token; if undefined it renders no color — define it or use a concrete utility
'border-red-500'                       // error state — canonical

// Transitions
'transition-colors duration-200'
```

---

## 2. Yup — Always Use It for Form Validation

Every form has a corresponding `schema.ts` file in the same feature folder. Schemas are defined with `yup.object()` and imported by the component.

### Schema file pattern (`schema.ts`)

```typescript
import * as yup from 'yup';

// Simple field
export const signInSchema = yup.object({
  email: yup
    .string()
    .required('Email is required')
    .email('Enter a valid email address'),
  password: yup
    .string()
    .required('Password is required')
    .min(6, 'Password must be at least 6 characters'),
});

// With custom test (cross-field or regex)
export const slotSchema = yup.object({
  startTime: yup
    .string()
    .required('Start time is required')
    .matches(/^\d{2}:\d{2}$/, 'Start time must be in HH:MM format (e.g. 10:00)'),
  endTime: yup
    .string()
    .required('End time is required')
    .test('is-after-start', 'End time must be after start time', function (endTime) {
      const { startTime } = this.parent;
      if (!startTime || !endTime) return true;
      return endTime > startTime;
    }),
});
```

### Validation helper — `validateAndSetErrors`

Never call `schema.validate()` directly in components. Use the helper from `@/utils/validation`:

```typescript
import { validateAndSetErrors } from '@/utils/validation';
import { mySchema } from '../schema';

const [errors, setErrors] = useState<Record<string, string>>({});

const handleSubmit = async () => {
  // Returns false and populates errors if invalid, returns true if valid
  if (!(await validateAndSetErrors(mySchema, { email, password }, setErrors))) return;

  // Proceed with API call...
};
```

### Clearing field errors on change

When the user edits a field, clear its specific error immediately — do not wait for re-submission:

```typescript
<Input
  value={email}
  onChange={(e) => {
    setEmail(e.target.value);
    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
  }}
  error={errors.email}
/>
```

---

## 3. Common Components — Extract Anything Used More Than Once

If a UI element appears in more than one place, it must be a shared component living in `components/common/`. Never duplicate markup.

### Standard common components (create on first need)

These are the conventional shared primitives this stack relies on. **They may not exist yet in a fresh project** — when you first need one, create it in `components/common/` to the contract below, then import it everywhere. Once it exists, never re-implement it inline.

| Component | Location | Purpose |
|-----------|----------|---------|
| `Button` | `common/button` | All buttons, icon-only ones included — variants, sizes and props in §5 |
| `Input` | `common/input` | Text inputs — supports `error`, `startIcon`, `search` props |
| `Select` | `common/select` | Every dropdown field — draws its own chevron and opens its options in the shared navy panel (`common/floating-panel`, the same one as `FilterChipMenu` / `RowActionsMenu`); supports `error`, `icon`, `placeholder`, `variant` (`"dark"` on dark cards) |
| `SearchInput` | `common/search-input` | Debounced search with live API calls |
| `GenericTable` | `common/generic-table` | Typed, paginated, sortable table |
| `Loader` | `common/loader` | Animated dot loader |
| `Card` | `common/card` | Content card wrapper |
| `BackArrow` | `common/back-arrow` | Navigation back button |
| `FormDialog` | `common/form-dialog` | Modal dialog for forms and confirmations |

> Before importing any of these, confirm the folder exists. If it doesn't, create it first (following the contract in §4) rather than assuming it's already there.

### Adding a new common component

When you need a UI element that will be used in 2+ places:

1. Create `components/common/my-component/index.tsx`
2. Define a typed props interface that extends the relevant HTML element attributes
3. Accept `className` and spread `...props` through to the underlying element
4. Use `cn()` to merge base styles with incoming `className`

The structure below is the pattern to follow; the literal class values (`rounded-[8px]`, `#C1C1C1`, `border-muted`) are illustrative — swap in this project's design tokens.

```typescript
// Pattern for a new common form field component
import { cn } from '@/utils/cn';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
  label?: string;
}

function Textarea({ error, label, className = '', ...props }: TextareaProps) {
  const baseStyles =
    'py-3 px-4 placeholder:font-[400] placeholder:text-[#C1C1C1] text-black border-muted border border-[1px] focus:outline-none rounded-[8px] w-full resize-none';

  return (
    <div className="w-full">
      {label && <label className="text-black font-[400] text-[14px] mb-1 block">{label}</label>}
      <textarea
        className={cn(baseStyles, error ? 'border-red-500' : '', className)}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

export default Textarea;
```

---

## 4. Form Field Components — Always Componentise Inputs

Every reusable form control (input, textarea, select, checkbox, radio, file upload) must be a standalone component in `common/`. Never write bare `<input>`, `<textarea>` or `<select>` tags inside feature components — always reach for the common component.

A native `<select>` opens the operating system's option list (grey, unstyleable) and its arrow sits against the field border, so it never matches the app. Every dropdown uses `Select` from `common/select`; on a dark card pass `variant="dark"` so the chevron and placeholder stay visible. A menu of actions (not a form value) uses `FilterChipMenu` / `RowActionsMenu`, which open in the same panel.

### The standard form field contract

Every form field component must support:

- **`error?: string`** — renders a red error message below the field when set
- **`className?: string`** — merged via `cn()` so callers can override spacing etc.
- **`...props`** — spreads all native HTML attributes through (value, onChange, disabled, placeholder, etc.)
- **Responsive sizing** — apply a mobile-first responsive padding pattern (e.g. `py-3 md:py-4 px-4 md:px-6`); use this project's spacing scale rather than these exact values

### Error display pattern

Errors always appear as a `<p>` tag immediately below the field:

```tsx
{error && <p className="mt-1 text-xs text-red-500">{error}</p>}
```

And the field itself gets `border-red-500` when an error is present:

```tsx
className={cn(baseStyles, error ? 'border-red-500' : '', className)}
```

### Form layout pattern

Labels go above inputs, grouped in a `div` with `space-y-2`:

```tsx
<div className="space-y-2 text-left">
  <label className="text-black font-[400] text-[14px]" htmlFor="fieldId">
    Field Label
  </label>
  <Input
    id="fieldId"
    placeholder="Enter value"
    value={value}
    onChange={...}
    error={errors.fieldName}
  />
</div>
```

Multiple form fields are grouped in `<div className="space-y-5">`.

---

## 5. Button Component — Always Use It

Never write raw `<button>` tags in feature components (only in `common/` internals). Always use `<Button>` from `common/button` — including small toolbar pills, text links and icon-only buttons. Code review flags every raw `<button>`.

### The `Button` API

| Prop | Values | Notes |
|---|---|---|
| `label` | string | The text. Required unless the button is icon-only |
| `variant` | `cta` (gradient), `primary`, `ghost` (default), `glass`, `secondary`, `danger`, `outline`, `text`, `link` | `ghost` at `md`/`compact` is the redesign's dark "Button / Secondary" (translucent, 1px border, radius 10); `glass` is Figma's 25% light "Secondary Button" (Filters, a popover's or footer's Cancel, the dropzone's Choose File at `sm`); `secondary` is the white button for light popups; `text` = bare label/icon, no background; `link` = white semibold icon + label with no box (e.g. "Download CSV Template") |
| `size` | `md` (default, 48px), `compact` (40px, the redesign's "Secondary small", e.g. a card's Edit), `sm` (32px pill), `icon` (40px round, icon only) | Resize an icon button with `className` (e.g. `size-9`) |
| `icon`, `iconPosition` | ReactNode, `start` (default) / `end` | Always a `lucide-react` icon |
| `children` | ReactNode | Extra content after the label, e.g. an unread badge |
| `ref` | `Ref<HTMLButtonElement>` | E.g. to anchor a popover under the button |
| `disabled`, `type`, `fullWidth`, `className`, `onClick` | | `className` is merged with `cn()` and wins |
| any native attribute | `aria-*`, `title`, … | Passed through to the `<button>` |

An icon-only button has no `label`, so TypeScript requires `icon` and `aria-label` for it.

```tsx
import Button from '@/components/common/button';

<Button variant="cta" label="Save" onClick={handleSubmit} disabled={saving} />
<Button variant="danger" label="Delete" onClick={handleDelete} />
<Button variant="secondary" label="Cancel" onClick={close} fullWidth />

// Compact pill and text link
<Button size="sm" label="Load older messages" onClick={loadOlder} />
<Button variant="text" size="sm" label="Select" onClick={startSelecting} />
<Button variant="text" size="sm" label="Open" icon={<ChevronRight className="size-4" />} iconPosition="end" onClick={open} />

// Icon-only, with a badge and a ref
<Button
  ref={anchorRef}
  size="icon"
  icon={<MessagesSquare className="size-6" />}
  aria-label="Messages"
  onClick={toggle}
  className="relative bg-transparent hover:bg-white/10"
>
  {unread > 0 && <span className="absolute -top-1 -right-1 …">{unread}</span>}
</Button>
```

### When `Button` doesn't fit

Don't fall back to a raw `<button>`. Extend `Button` instead: add an **optional** prop or a new `variant` / `size` whose default leaves every existing button exactly as it was (same class string for `md`), then use it. Check a few existing buttons in the browser afterwards (e.g. a `cta` and a `secondary` one) to confirm nothing else changed.

The one accepted exception is a **whole clickable card or list row** (avatar, several lines of text, badges — e.g. a chat in a conversation list, a team in a picker). It may stay a native `<button type="button">`; add a one-line comment saying it's a clickable row, not an action button, so a reviewer sees it was deliberate.

---

## 6. TypeScript — Always Type Everything

- All component props are defined as `interface`, not `type` (unless union/intersection is needed)
- API response shapes are always typed with an `interface` defined in the same file
- Extend native HTML element attributes when wrapping form fields: `React.InputHTMLAttributes<HTMLInputElement>`, `React.ButtonHTMLAttributes<HTMLButtonElement>`, etc.
- Never use `any` — use `unknown` or a specific interface

---

## 7. General Patterns

- **`'use client'`** at the top of any component that uses `useState`, `useEffect`, event handlers, or browser APIs
- **Server Components** (no directive) for data-fetching pages; they call `apiRequest` from `@/utils/api-request`
- **Client Components** for interactive UI; they call `apiCall` from `@/utils/api-call`
- **Icons** always come from `lucide-react` — not emoji, not custom SVG, not other icon libraries
- **Loading states** always use `<Loader />` from `common/loader` — never custom spinners (create `common/loader` if it doesn't exist yet)
- **Path alias** — always use `@/` not relative imports that climb more than one directory
- **Shared client state** — when several places need the same live data (e.g. the header and a page), put it in a React context under `context/<name>/index.tsx` (`XProvider` + `useX()`), mounted once in the layout that covers both. The project has no store library (Redux, Zustand); don't add one for this — `context/auth`, `context/setup`, `context/team-shop` and `context/org-chat` follow the same pattern. A context also stops two components from polling the same endpoint twice.
