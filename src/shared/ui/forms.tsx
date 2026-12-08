import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'

interface FieldProps {
  label: string
  error?: string
  hint?: ReactNode
  className?: string
}

/** Envoltorio de campo: label asociado, ayuda y error accesibles (aria-describedby). */
function Field({ label, error, hint, className, children }: FieldProps & { children: (props: { id: string; describedBy?: string }) => ReactNode }) {
  const id = useId()
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className={`field ${className ?? ''}`}>
      <label htmlFor={id}>{label}</label>
      {children({ id, describedBy })}
      {hint && !error && <small id={`${id}-hint`} className="hint">{hint}</small>}
      {error && <small id={`${id}-error`} className="error">{error}</small>}
    </div>
  )
}

export function TextField({ label, error, hint, className, ...input }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      {({ id, describedBy }) => <input id={id} className="input" aria-invalid={!!error} aria-describedby={describedBy} {...input} />}
    </Field>
  )
}

export function MoneyField({ label, error, hint, className, ...input }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      {({ id, describedBy }) => (
        <div className="money">
          <span aria-hidden>$</span>
          <input id={id} className="input" inputMode="numeric" aria-invalid={!!error} aria-describedby={describedBy} {...input} />
        </div>
      )}
    </Field>
  )
}

export function TextAreaField({ label, error, hint, className, ...input }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      {({ id, describedBy }) => <textarea id={id} className="input" aria-invalid={!!error} aria-describedby={describedBy} {...input} />}
    </Field>
  )
}

export function SelectField({ label, error, hint, className, children, ...select }: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      {({ id, describedBy }) => (
        <select id={id} className="input" aria-invalid={!!error} aria-describedby={describedBy} {...select}>
          {children}
        </select>
      )}
    </Field>
  )
}

export function CheckField({ label, description, ...input }: { label: string; description?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="check">
      <input type="checkbox" {...input} />
      <span>
        <strong>{label}</strong>
        {description && <small>{description}</small>}
      </span>
    </label>
  )
}
