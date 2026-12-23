"use client";

import { useState } from "react";
import type { Message } from "@/lib/types";

export default function MessagesManager({ messages }: { messages: Message[] }) {
  const [items, setItems] = useState<Message[]>(messages);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function remove(message: Message) {
    if (!window.confirm(`Hapus pesan dari "${message.name}"?`)) return;
    const next = items.filter((item) => item.id !== message.id);
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch("/api/content/messages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (!res.ok) throw new Error();
      setItems(next);
      setStatus("Pesan dihapus.");
    } catch {
      setStatus("Gagal menghapus pesan. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Pesan masuk</h1>
          <p className="purpose">
            Daftar pesan yang dikirim tamu lewat formulir di bagian Kontak. Pesan disimpan di situs, tidak dikirim ke email. Tanggapi
            tamu melalui kontak yang mereka tulis, lalu hapus pesan bila sudah selesai.
          </p>
        </div>
      </div>

      <div className="guide">
        <h2>Cara memakai</h2>
        <ol>
          <li>Baca nama, kontak, dan isi pesan tamu.</li>
          <li>Hubungi tamu lewat kontak yang tercantum di luar situs.</li>
          <li>Tekan Hapus setelah pesan ditangani agar daftar tetap rapi.</li>
        </ol>
        <p className="example">
          <strong>Contoh pesan: </strong>
          Rencana kunjungan 12 orang pada 10 Maret, dua malam, ingin ikut kegiatan budaya.
        </p>
      </div>

      {status ? (
        <p className={`save-status ${/gagal/i.test(status) ? "err" : "ok"}`} role="status" style={{ marginBottom: 12 }}>
          {status}
        </p>
      ) : null}

      <div className="card">
        {items.length === 0 ? (
          <p className="empty">Belum ada pesan masuk.</p>
        ) : (
          items.map((message) => (
            <div className="msg-row" key={message.id}>
              <div className="msg-head">
                <strong>{message.name}</strong>
                <span>
                  {message.contact} · {new Date(message.createdAt).toLocaleString("id-ID")}
                </span>
              </div>
              <p>{message.body}</p>
              <div style={{ marginTop: 10 }}>
                <button type="button" className="icon-btn danger" onClick={() => remove(message)} disabled={busy}>
                  Hapus
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
