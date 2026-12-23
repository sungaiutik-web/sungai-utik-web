"use client";

import { useRef, useState } from "react";
import type { FieldDef } from "@/lib/admin-config";

type Meta = { title: string; purpose: string; guide: string[]; example: string; anchor: string };
type Obj = Record<string, unknown>;

async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof data.error === "string" ? data.error : "Gagal mengunggah gambar.");
  return data.url as string;
}

function UploadButton({ onDone, label = "Unggah gambar" }: { onDone: (url: string) => void; label?: string }) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const url = await uploadImage(file);
      onDone(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah gambar.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        hidden
        onChange={(event) => pick(event.target.files?.[0])}
      />
      <button type="button" className="icon-btn" onClick={() => inputRef.current?.click()} disabled={busy}>
        {busy ? "Mengunggah..." : label}
      </button>
      {error ? <span className="save-status err">{error}</span> : null}
    </>
  );
}

function ImagePicker({ id, value, onChange }: { id: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="image-row">
      <input
        id={id}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Contoh: /images/forest.webp"
      />
      <UploadButton onDone={onChange} />
      {value ? (
        <button type="button" className="icon-btn danger" onClick={() => onChange("")}>
          Kosongkan
        </button>
      ) : null}
    </div>
  );
}

function FieldControl({
  def,
  value,
  onChange,
  idPrefix,
}: {
  def: FieldDef;
  value: unknown;
  onChange: (value: unknown) => void;
  idPrefix: string;
}) {
  const id = `${idPrefix}${def.name}`;

  if (def.kind === "text") {
    return (
      <div className="ed-field">
        <label htmlFor={id}>{def.label}</label>
        <input id={id} type="text" value={typeof value === "string" ? value : ""} onChange={(e) => onChange(e.target.value)} placeholder={def.example ? `Contoh: ${def.example}` : undefined} />
        {def.help ? <span className="ed-help">{def.help}</span> : null}
      </div>
    );
  }

  if (def.kind === "textarea") {
    return (
      <div className="ed-field">
        <label htmlFor={id}>{def.label}</label>
        <textarea id={id} rows={def.rows ?? 3} value={typeof value === "string" ? value : ""} onChange={(e) => onChange(e.target.value)} placeholder={def.example ? `Contoh: ${def.example}` : undefined} />
        {def.help ? <span className="ed-help">{def.help}</span> : null}
      </div>
    );
  }

  if (def.kind === "number") {
    return (
      <div className="ed-field">
        <label htmlFor={id}>{def.label}</label>
        <input
          id={id}
          type="number"
          step={def.step ?? 1}
          value={typeof value === "number" && !Number.isNaN(value) ? value : typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
          placeholder={def.example ? `Contoh: ${def.example}` : undefined}
        />
        {def.help ? <span className="ed-help">{def.help}</span> : null}
      </div>
    );
  }

  if (def.kind === "select") {
    return (
      <div className="ed-field">
        <label htmlFor={id}>{def.label}</label>
        <select id={id} value={typeof value === "string" ? value : ""} onChange={(e) => onChange(e.target.value)}>
          {(def.options ?? []).map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {def.help ? <span className="ed-help">{def.help}</span> : null}
      </div>
    );
  }

  if (def.kind === "bool") {
    return (
      <div className="ed-field">
        <label className="ed-check" htmlFor={id}>
          <input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
          {def.label}
        </label>
        {def.help ? <span className="ed-help">{def.help}</span> : null}
      </div>
    );
  }

  if (def.kind === "lines") {
    const text = Array.isArray(value) ? (value as unknown[]).map((line) => String(line ?? "")).join("\n") : "";
    return (
      <div className="ed-field">
        <label htmlFor={id}>{def.label}</label>
        <textarea id={id} rows={def.rows ?? 4} value={text} onChange={(e) => onChange(e.target.value.split("\n"))} placeholder={def.example ? `Contoh:\n${def.example}` : undefined} />
        {def.help ? <span className="ed-help">{def.help}</span> : null}
      </div>
    );
  }

  if (def.kind === "image") {
    const url = typeof value === "string" ? value : "";
    return (
      <div className="ed-field">
        <span className="ed-label">{def.label}</span>
        <div className="image-field">
          {url ? <img className="image-thumb" src={url} alt="" /> : <div className="image-empty">Belum ada gambar</div>}
          <ImagePicker id={id} value={url} onChange={(next) => onChange(next)} />
        </div>
        {def.help ? <span className="ed-help">{def.help}</span> : null}
      </div>
    );
  }

  if (def.kind === "gallery") {
    const shots = Array.isArray(value) ? (value as { src: string; caption: string }[]) : [];
    const update = (index: number, next: { src: string; caption: string }) => {
      const copy = [...shots];
      copy[index] = next;
      onChange(copy);
    };
    return (
      <div className="ed-field">
        <span className="ed-label">{def.label}</span>
        {def.help ? <span className="ed-help">{def.help}</span> : null}
        <div className="ed-list">
          {shots.map((shot, index) => (
            <div className="gallery-item" key={index}>
              <div>{shot.src ? <img className="image-thumb" src={shot.src} alt="" /> : <div className="image-empty">Kosong</div>}</div>
              <div>
                <ImagePicker id={`${id}-${index}`} value={shot.src ?? ""} onChange={(src) => update(index, { ...shot, src })} />
                <input className="cap" type="text" value={shot.caption ?? ""} placeholder="Contoh: Suasana serambi rumah betang" onChange={(e) => update(index, { ...shot, caption: e.target.value })} aria-label="Keterangan foto" />
              </div>
              <button type="button" className="icon-btn danger" onClick={() => onChange(shots.filter((_, j) => j !== index))}>
                Hapus
              </button>
            </div>
          ))}
        </div>
        <div>
          <button type="button" className="icon-btn ed-add" onClick={() => onChange([...shots, { src: "", caption: "" }])}>
            Tambah foto
          </button>
        </div>
      </div>
    );
  }

  if (def.kind === "group") {
    const groupValue = value && typeof value === "object" && !Array.isArray(value) ? (value as Obj) : {};
    return (
      <div className="ed-group">
        <div className="ed-group-title">
          <strong>{def.label}</strong>
        </div>
        {def.help ? <span className="ed-help">{def.help}</span> : null}
        <Fields fields={def.fields ?? []} value={groupValue} onChange={onChange} idPrefix={`${id}-`} />
      </div>
    );
  }

  // list of objects
  const items = Array.isArray(value) ? (value as Obj[]) : [];
  const update = (index: number, next: Obj) => {
    const copy = [...items];
    copy[index] = next;
    onChange(copy);
  };
  const move = (index: number, dir: number) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    onChange(copy);
  };
  const add = () => {
    const base: Obj = def.template ? (JSON.parse(JSON.stringify(def.template)) as Obj) : {};
    if (def.name === "destinations" && !base.id) base.id = `destinasi-${items.length + 1}`;
    onChange([...items, base]);
  };

  return (
    <div className="ed-group">
      <div className="ed-group-title">
        <strong>
          {def.label} ({items.length})
        </strong>
      </div>
      {def.help ? <span className="ed-help">{def.help}</span> : null}
      {def.example ? <span className="ed-help">Contoh: {def.example}</span> : null}
      <div className="ed-list">
        {items.map((item, index) => {
          const labelValue = def.labelField ? item[def.labelField] : "";
          const heading = typeof labelValue === "string" && labelValue.trim() ? labelValue.trim().slice(0, 48) : `Butir ${index + 1}`;
          return (
            <div className="ed-item" key={index}>
              <div className="ed-item-head">
                <strong>{heading}</strong>
                <div className="ed-item-tools">
                  <button type="button" className="icon-btn" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Naikkan urutan">
                    Naik
                  </button>
                  <button type="button" className="icon-btn" onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label="Turunkan urutan">
                    Turun
                  </button>
                  <button type="button" className="icon-btn danger" onClick={() => onChange(items.filter((_, j) => j !== index))}>
                    Hapus
                  </button>
                </div>
              </div>
              <Fields fields={def.fields ?? []} value={item} onChange={(next) => update(index, next)} idPrefix={`${id}-${index}-`} />
            </div>
          );
        })}
      </div>
      <div>
        <button type="button" className="icon-btn ed-add" onClick={add}>
          Tambah {def.label.toLowerCase()}
        </button>
      </div>
    </div>
  );
}

function Fields({
  fields,
  value,
  onChange,
  idPrefix,
}: {
  fields: FieldDef[];
  value: Obj;
  onChange: (value: Obj) => void;
  idPrefix: string;
}) {
  return (
    <>
      {fields.map((def) => (
        <FieldControl
          key={def.name}
          def={def}
          value={value[def.name]}
          onChange={(next) => onChange({ ...value, [def.name]: next })}
          idPrefix={idPrefix}
        />
      ))}
    </>
  );
}

export default function SectionEditor({
  section,
  meta,
  schema,
  initial,
}: {
  section: string;
  meta: Meta;
  schema: FieldDef[];
  initial: Obj;
}) {
  const [value, setValue] = useState<Obj>(() => JSON.parse(JSON.stringify(initial)) as Obj);
  const [state, setState] = useState<"idle" | "saving" | "ok" | "err">("idle");
  const [message, setMessage] = useState("");

  async function save() {
    setState("saving");
    setMessage("Menyimpan...");
    try {
      const res = await fetch(`/api/content/${section}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(value),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setState("err");
        setMessage(typeof data.error === "string" ? data.error : "Gagal menyimpan perubahan.");
        return;
      }
      setState("ok");
      setMessage("Perubahan tersimpan dan sudah tampil di halaman.");
    } catch {
      setState("err");
      setMessage("Gagal menyimpan. Periksa koneksi lalu coba lagi.");
    }
  }

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>{meta.title}</h1>
          <p className="purpose">{meta.purpose}</p>
        </div>
        <div className="admin-actions">
          <a className="icon-btn" href={meta.anchor} target="_blank" rel="noreferrer">
            Lihat di halaman
          </a>
          <button type="button" className="btn btn-primary btn-sm" onClick={save} disabled={state === "saving"}>
            {state === "saving" ? "Menyimpan..." : "Simpan perubahan"}
          </button>
        </div>
      </div>

      <div className="guide">
        <h2>Cara mengisi</h2>
        <ol>
          {meta.guide.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
        <p className="example">
          <strong>Contoh: </strong>
          {meta.example}
        </p>
      </div>

      {state !== "idle" ? (
        <p className={`save-status ${state === "ok" ? "ok" : state === "err" ? "err" : ""}`} role="status" style={{ marginBottom: 12 }}>
          {message}
        </p>
      ) : null}

      <div className="card">
        <Fields
          fields={schema}
          value={value}
          onChange={(next) => {
            setValue(next);
            if (state === "ok") {
              setState("idle");
              setMessage("");
            }
          }}
          idPrefix={`${section}-`}
        />
        <div className="admin-savebar">
          <button type="button" className="btn btn-primary btn-sm" onClick={save} disabled={state === "saving"}>
            {state === "saving" ? "Menyimpan..." : "Simpan perubahan"}
          </button>
          <span className="save-status">Perubahan tampil di halaman setelah disimpan.</span>
        </div>
      </div>
    </>
  );
}
