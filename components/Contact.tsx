"use client";

import { useState, type FormEvent } from "react";
import type { ContactContent } from "@/lib/types";

export default function Contact({ contact }: { contact: ContactContent }) {
  const [name, setName] = useState("");
  const [channel, setChannel] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, contact: channel, body }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("err");
        setError(typeof data.error === "string" ? data.error : "Pesan belum terkirim. Coba lagi.");
        return;
      }
      setStatus("ok");
      setName("");
      setChannel("");
      setBody("");
    } catch {
      setStatus("err");
      setError("Pesan belum terkirim. Periksa koneksi lalu coba lagi.");
    }
  }

  return (
    <div className="contact-grid">
          <div className="contact-info" data-reveal="left">
            <div className="contact-block">
              <h3>Alamat</h3>
              <p>{contact.address}</p>
            </div>
            <div className="contact-block">
              <h3>Waktu kunjungan</h3>
              <p>{contact.hours}</p>
            </div>
            {contact.channels.length > 0 ? (
              <div className="contact-block">
                <h3>Kanal resmi</h3>
                <ul className="channels">
                  {contact.channels.map((item, i) => (
                    <li key={i}>
                      {item.href ? (
                        <a href={item.href} target="_blank" rel="noreferrer">
                          {item.label}: {item.value}
                        </a>
                      ) : (
                        <span>
                          {item.label}: {item.value}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <form className="contact-form" onSubmit={submit} data-reveal="right">
            <div className="field">
              <label htmlFor="contact-name">Nama atau instansi</label>
              <input
                id="contact-name"
                name="name"
                required
                maxLength={120}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Contoh: Rombongan Fakultas Teknik Untan"
              />
            </div>
            <div className="field">
              <label htmlFor="contact-channel">Email atau WhatsApp</label>
              <input
                id="contact-channel"
                name="contact"
                required
                maxLength={160}
                value={channel}
                onChange={(event) => setChannel(event.target.value)}
                placeholder="Contoh: nama@kampus.ac.id atau 0812xxxx"
              />
            </div>
            <div className="field">
              <label htmlFor="contact-body">Rencana kunjungan atau pesan</label>
              <textarea
                id="contact-body"
                name="body"
                required
                maxLength={2000}
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder="Contoh: Rencana kunjungan 12 orang pada 10 Maret, dua malam, ingin ikut kegiatan budaya."
              />
            </div>

            {status === "ok" ? <p className="form-ok">Pesan tersimpan. Pengelola akan menanggapi melalui kontak yang Anda tulis.</p> : null}
            {status === "err" ? <p className="form-err">{error}</p> : null}

            <div>
              <button type="submit" className="btn btn-dark" disabled={status === "sending"}>
                {status === "sending" ? "Mengirim..." : "Kirim pesan"}
              </button>
            </div>
          </form>
    </div>
  );
}
