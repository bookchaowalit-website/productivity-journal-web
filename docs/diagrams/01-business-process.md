# 01 — Business process (As-Is / To-Be)

Journal Field Notes คือเว็บอ่านอย่างเดียว (Next.js) แสดงบันทึกตัวอย่าง 5 รายการจากไฟล์ MDX ใน `content/journal` มีหน้าแรก หน้ารวมพร้อมตัวกรอง mood และหน้าแต่ละรายการ พร้อม `/api/mcp` แบบอ่านอย่างเดียวบนข้อมูลชุดเดียวกัน ไม่มีการเขียนหรือเก็บข้อมูลจากเบราว์เซอร์

Last reviewed: 2026-11-28 · commit `42588bb`

## As-Is (จากโค้ดวันนี้)

```mermaid
flowchart TD
  EDIT["Owner edits content/journal/*.mdx in Git"] --> BUILD["Next.js build on Vercel"]
  BUILD --> STATIC["entry pages prerendered via generateStaticParams"]
  V["Visitor"] --> HOME["/ : newest entry, mood register, 5 latest"]
  V --> ARCH["/journal?mood=: archive newest first"]
  V --> ENTRY["/journal/slug"]
  HOME --> READ["lib/mdx.ts reads content/journal on server"]
  ARCH --> READ
  ENTRY --> READ
  READ --> PARSE["parseEntry: front matter title, date, mood, tags"]
  PARSE -->|"missing or invalid date or mood"| SKIP["entry skipped, console.warn"]
  READ -->|"folder missing (ENOENT)"| EMPTY["no entries yet state"]
  ARCH -->|"unknown mood"| ALL["shows all entries"]
  ENTRY --> MD["lib/markdown.tsx renders text escaped, no raw HTML"]
  ENTRY -->|"unknown or unsafe slug"| NF["HTTP 404"]
  AGENT["MCP client POST /api/mcp"] --> TOOLS["get_entries, get_entry_by_slug, get_entries_by_date, get_moods, search_entries (read-only)"]
  TOOLS --> READ
  TOOLS -->|"unknown tool or slug, bad arg -32602; unknown method -32601; bad JSON -32700"| ERR["JSON-RPC error"]
  V -.->|"runtime error"| SENTRY["Sentry: errors only, personal data stripped; off when DSN unset"]
```

Sources: `content/journal/*.mdx`, `lib/mdx.ts`, `lib/journal.ts`, `lib/markdown.tsx`, `app/page.tsx`, `app/journal/page.tsx`, `app/journal/[slug]/page.tsx`, `app/api/mcp/route.ts`, `lib/sentry.ts`, `lib/sentry-node.ts`, `README.md`, `PRODUCT.md`

ข้อเท็จจริงสำคัญจากโค้ด:

- ไม่มีที่เก็บข้อมูลและไม่มีการเขียน: เนื้อหาเปลี่ยนได้เฉพาะการแก้ไฟล์ใน Git
- `/more-projects` ตอบ 308 ไป `https://bookchaowalit.com/` (`next.config.ts`)
- การ deploy: Vercel CLI ตาม `PRODUCT.md`; push ไป `main` ไม่ deploy ถ้า Git ยังผูก repo เก่า [ต้องยืนยัน]

## To-Be (ไม่มีแหล่งที่เขียนไว้)

ไม่มี To-Be ที่เขียนไว้

## Gap

| ID | As-Is → To-Be | Status | Owner | Evidence |
|---|---|---|---|---|
| G1 | Vercel Git ผูกกับ repo เก่า ผลิตจริงถูก deploy ด้วย CLI เท่านั้น (push main ไม่ deploy) → Vercel Git ผูกกับ repo นี้ เพื่อให้ push main = deploy | decide | owner | `PRODUCT.md` §Live URL and deploy state (owner action D9) [ต้องยืนยัน: สถานะวันนี้ต้องเช็กใน Vercel] |
| G2 | ไม่มี To-Be ของกระบวนการเขียนไว้ → owner กำหนดเป้าหมาย (ฟีเจอร์/ขอบเขตถัดไป) หรือยืนยันว่า As-Is คือเป้าหมายสุดท้าย | decide | owner | ไม่มีใน `PRODUCT.md` / `README.md` / `specs/` |
