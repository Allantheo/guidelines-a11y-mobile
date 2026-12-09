import { useEffect, useId, useState } from 'react'

/**
 * Rendu générique des sections d'une fiche JSON.
 * Chaque section est un <section> titré par un <h2> ; les sous-blocs utilisent <h3>.
 */
export function Section({ section, ficheSlug, index }) {
  const id = section.id ?? `section-${index + 1}`
  const Component = RENDERERS[section.type]
  if (!Component) return null
  return (
    <section className="mt-12 first:mt-0">
      <h2 id={id} className="scroll-mt-24 text-2xl font-bold text-slate-900">
        {section.title}
      </h2>
      <div className="mt-4">
        <Component section={section} ficheSlug={ficheSlug} sectionId={id} />
      </div>
    </section>
  )
}

/* Texte riche minimal : **gras** et `code` */
export function RichText({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>
    if (p.startsWith('`') && p.endsWith('`'))
      return (
        <code key={i} className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.9em] text-slate-900">
          {p.slice(1, -1)}
        </code>
      )
    return p
  })
}

function TextSection({ section }) {
  return (
    <div className="max-w-prose space-y-4 text-base leading-relaxed text-slate-800">
      {section.paragraphs?.map((p, i) => (
        <p key={i}>
          <RichText text={p} />
        </p>
      ))}
      {section.list && (
        <ul className="list-disc space-y-2 pl-6">
          {section.list.map((item, i) => (
            <li key={i}>
              <RichText text={item} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function TableSection({ section, sectionId }) {
  const captionId = `${sectionId}-legende`
  return (
    // Zone défilante sur petits écrans : focusable et nommée (WCAG 2.1.1 / 4.1.2)
    <div
      role="region"
      aria-labelledby={captionId}
      tabIndex={0}
      className="overflow-x-auto rounded-lg border border-slate-400"
    >
      <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
        <caption id={captionId} className="bg-slate-50 px-4 py-3 text-left font-semibold text-slate-800">
          {section.caption}
        </caption>
        <thead className="bg-slate-100">
          <tr>
            {section.columns.map((col) => (
              <th key={col} scope="col" className="border-b border-slate-400 px-4 py-3 font-bold text-slate-900">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {section.rows.map((row, r) => (
            <tr key={r} className="border-b border-slate-200 last:border-b-0 align-top">
              {row.map((cell, c) =>
                c === 0 ? (
                  <th key={c} scope="row" className="bg-slate-50 px-4 py-3 font-semibold text-slate-900">
                    <RichText text={cell} />
                  </th>
                ) : (
                  <td key={c} className="whitespace-pre-line px-4 py-3 text-slate-800">
                    <RichText text={cell} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const CheckIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-0.5 size-5 shrink-0 fill-current">
    <path d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" />
  </svg>
)
const CrossIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-0.5 size-5 shrink-0 fill-current">
    <path d="M5.3 5.3a1 1 0 0 1 1.4 0L10 8.6l3.3-3.3a1 1 0 1 1 1.4 1.4L11.4 10l3.3 3.3a1 1 0 0 1-1.4 1.4L10 11.4l-3.3 3.3a1 1 0 0 1-1.4-1.4L8.6 10 5.3 6.7a1 1 0 0 1 0-1.4Z" />
  </svg>
)

function DosDontsSection({ section }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-lg border-2 border-green-700 bg-green-50 p-5">
        <h3 className="flex items-center gap-2 text-lg font-bold text-green-900">
          <CheckIcon />
          À faire (Do)
        </h3>
        <ul className="mt-3 space-y-3">
          {section.do.map((item, i) => (
            <li key={i} className="flex gap-2 text-slate-900">
              <span className="text-green-800">
                <CheckIcon />
              </span>
              <span>
                <RichText text={item} />
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-lg border-2 border-red-700 bg-red-50 p-5">
        <h3 className="flex items-center gap-2 text-lg font-bold text-red-900">
          <CrossIcon />
          À éviter (Don't)
        </h3>
        <ul className="mt-3 space-y-3">
          {section.dont.map((item, i) => (
            <li key={i} className="flex gap-2 text-slate-900">
              <span className="text-red-800">
                <CrossIcon />
              </span>
              <span>
                <RichText text={item} />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function ChecklistSection({ section, ficheSlug, sectionId }) {
  const storageKey = `checklist:${ficheSlug}:${sectionId}`
  const uid = useId()
  const [checked, setChecked] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) ?? []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(checked))
  }, [storageKey, checked])

  const toggle = (i) =>
    setChecked((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]))

  const total = section.items.length
  const done = checked.length

  return (
    <div className="max-w-prose">
      {section.intro && (
        <p className="mb-4 text-slate-800">
          <RichText text={section.intro} />
        </p>
      )}
      <fieldset className="rounded-lg border border-slate-400 p-5">
        <legend className="px-1 font-semibold text-slate-900">{section.legend ?? section.title}</legend>
        <ul className="space-y-1">
          {section.items.map((item, i) => (
            <li key={i}>
              <label
                htmlFor={`${uid}-${i}`}
                className="flex min-h-11 cursor-pointer items-start gap-3 rounded-md px-2 py-2 hover:bg-slate-50"
              >
                <input
                  id={`${uid}-${i}`}
                  type="checkbox"
                  checked={checked.includes(i)}
                  onChange={() => toggle(i)}
                  className="mt-0.5 size-5 shrink-0"
                />
                <span className="text-slate-800">
                  <RichText text={item} />
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <output className="font-semibold text-slate-800" aria-live="polite">
          {done} / {total} points validés
        </output>
        <button
          type="button"
          onClick={() => setChecked([])}
          disabled={done === 0}
          className="min-h-11 rounded-md border-2 border-slate-700 bg-white px-4 font-semibold text-slate-900 hover:bg-slate-100 disabled:cursor-not-allowed disabled:border-slate-400 disabled:text-slate-600"
        >
          Réinitialiser la checklist
        </button>
      </div>
    </div>
  )
}

function ReferencesSection({ section }) {
  return (
    <ul className="max-w-prose list-disc space-y-2 pl-6 text-slate-800">
      {section.links.map((l) => (
        <li key={l.url}>
          <a href={l.url} className="text-blue-700 underline hover:text-blue-900" lang={l.lang}>
            {l.label}
          </a>
          {l.note && <span className="text-slate-700"> — {l.note}</span>}
        </li>
      ))}
    </ul>
  )
}

const RENDERERS = {
  text: TextSection,
  table: TableSection,
  dosdonts: DosDontsSection,
  checklist: ChecklistSection,
  references: ReferencesSection,
}
