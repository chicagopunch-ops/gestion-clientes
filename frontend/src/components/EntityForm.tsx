import { FormEvent, ReactNode } from "react";

interface Field {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "number" | "date" | "textarea" | "select";
  required?: boolean;
  options?: { value: string; label: string }[];
  placeholder?: string;
}

interface Props {
  fields: Field[];
  values: Record<string, string>;
  onChange: (name: string, value: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  submitLabel?: string;
  extra?: ReactNode;
}

export function EntityForm({
  fields,
  values,
  onChange,
  onSubmit,
  onCancel,
  submitLabel = "Guardar",
  extra,
}: Props) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="entity-form">
      {fields.map((f) => (
        <label key={f.name} className="field">
          <span>
            {f.label}
            {f.required && " *"}
          </span>
          {f.type === "textarea" ? (
            <textarea
              value={values[f.name] ?? ""}
              onChange={(e) => onChange(f.name, e.target.value)}
              rows={3}
              placeholder={f.placeholder}
            />
          ) : f.type === "select" ? (
            <select
              value={values[f.name] ?? ""}
              onChange={(e) => onChange(f.name, e.target.value)}
              required={f.required}
            >
              {f.options?.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={f.type ?? "text"}
              value={values[f.name] ?? ""}
              onChange={(e) => onChange(f.name, e.target.value)}
              required={f.required}
              placeholder={f.placeholder}
            />
          )}
        </label>
      ))}
      {extra}
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
