import type { AppData } from "./types";

/**
 * Persistência: Supabase (nuvem) + IndexedDB (cache local / offline).
 *
 * - Ao abrir, busca os dados no Supabase. Se o cache local for mais novo
 *   (ex.: editou offline), envia o local pra nuvem.
 * - Ao salvar, grava local na hora e envia pra nuvem com debounce.
 * - Sem as variáveis NEXT_PUBLIC_SUPABASE_* configuradas, funciona só local.
 */
const DB_NAME = "flash-english";
const STORE = "kv";
const KEY = "data";
const TS_KEY = "savedAt";
const LS_KEY = "flash-english:data";
const LS_TS_KEY = "flash-english:savedAt";

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const ROW_ID = process.env.NEXT_PUBLIC_SUPABASE_ROW_ID || "main";
const cloudEnabled = Boolean(SB_URL && SB_KEY);

/* ---------------- local (IndexedDB com fallback em localStorage) ---------------- */

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet<T>(key: string): Promise<T | undefined> {
  const db = await openDb();
  return new Promise<T | undefined>((resolve, reject) => {
    const req = db.transaction(STORE, "readonly").objectStore(STORE).get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

async function idbPutMany(entries: [string, unknown][]): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    for (const [k, v] of entries) tx.objectStore(STORE).put(v, k);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function loadLocal(): Promise<{ data: AppData | null; ts: number }> {
  try {
    const data = await idbGet<AppData>(KEY);
    if (data) return { data, ts: (await idbGet<number>(TS_KEY)) ?? 0 };
  } catch {
    /* segue para o fallback */
  }
  try {
    const raw = localStorage.getItem(LS_KEY);
    return { data: raw ? (JSON.parse(raw) as AppData) : null, ts: Number(localStorage.getItem(LS_TS_KEY)) || 0 };
  } catch {
    return { data: null, ts: 0 };
  }
}

async function saveLocal(data: AppData, ts: number): Promise<void> {
  try {
    await idbPutMany([
      [KEY, data],
      [TS_KEY, ts],
    ]);
    return;
  } catch {
    /* fallback */
  }
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(data));
    localStorage.setItem(LS_TS_KEY, String(ts));
  } catch {
    console.warn("Não foi possível salvar os dados localmente.");
  }
}

/* ---------------- nuvem (Supabase REST) ---------------- */

function sbHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const h: Record<string, string> = { apikey: SB_KEY!, "Content-Type": "application/json", ...extra };
  // chaves antigas (anon JWT) também vão no Authorization; as novas sb_publishable_ não
  if (SB_KEY!.startsWith("eyJ")) h.Authorization = `Bearer ${SB_KEY}`;
  return h;
}

/** null = ainda não existe linha; lança erro se a nuvem estiver inacessível. */
async function fetchRemote(): Promise<{ data: AppData; ts: number } | null> {
  const res = await fetch(`${SB_URL}/rest/v1/app_data?id=eq.${encodeURIComponent(ROW_ID)}&select=data,updated_ms`, {
    headers: sbHeaders(),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}`);
  const rows = (await res.json()) as { data: AppData; updated_ms: number }[];
  return rows[0] ? { data: rows[0].data, ts: Number(rows[0].updated_ms) || 0 } : null;
}

async function pushRemote(data: AppData, ts: number, keepalive = false): Promise<void> {
  const res = await fetch(`${SB_URL}/rest/v1/app_data?on_conflict=id`, {
    method: "POST",
    headers: sbHeaders({ Prefer: "resolution=merge-duplicates,return=minimal" }),
    body: JSON.stringify({ id: ROW_ID, data, updated_ms: ts }),
    keepalive,
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
}

let pending: { data: AppData; ts: number } | null = null;
let pushTimer: ReturnType<typeof setTimeout> | null = null;

function flush(keepalive = false) {
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = null;
  const job = pending;
  pending = null;
  if (!job) return;
  pushRemote(job.data, job.ts, keepalive).catch((err) => {
    console.warn("Falha ao sincronizar com o Supabase (fica salvo localmente).", err);
  });
}

if (typeof window !== "undefined" && cloudEnabled) {
  // envia o que estiver pendente ao fechar/trocar de aba
  window.addEventListener("pagehide", () => flush(true));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush(true);
  });
}

/* ---------------- API usada pelo store ---------------- */

export async function loadData(): Promise<AppData | null> {
  const local = await loadLocal();
  if (!cloudEnabled) return local.data;

  let remote: { data: AppData; ts: number } | null;
  try {
    remote = await fetchRemote();
  } catch (err) {
    console.warn("Supabase indisponível, usando cópia local.", err);
    return local.data;
  }

  // nuvem vazia (primeiro uso) ou local mais novo (editou offline): sobe o local
  if (!remote || (local.data && local.ts > remote.ts)) {
    if (local.data) {
      const ts = local.ts || Date.now();
      pushRemote(local.data, ts).catch((err) => console.warn("Falha ao enviar dados locais ao Supabase.", err));
    }
    return local.data;
  }

  await saveLocal(remote.data, remote.ts);
  return remote.data;
}

export async function saveData(data: AppData): Promise<void> {
  const ts = Date.now();
  await saveLocal(data, ts);
  if (!cloudEnabled) return;
  pending = { data, ts };
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => flush(), 1500);
}

export function downloadJson(data: AppData) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `flash-english-backup-${date}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Lê uma imagem e reduz para no máx. 800px (JPEG), mantendo o backup leve. */
export function fileToDataUrl(file: File, max = 800): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Imagem inválida"));
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(String(reader.result));
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
