# 01 — Business process (As-Is / To-Be)

Journal Field Notes คือเว็บอ่านอย่างเดียว (Next.js) แสดงบันทึกตัวอย่าง 5 รายการจากไฟล์ MDX ใน `content/journal` มีหน้าแรก หน้ารวมพร้อมตัวกรอง mood และหน้าแต่ละรายการ พร้อม `/api/mcp` แบบอ่านอย่างเดียวบนข้อมูลชุดเดียวกัน ไม่มีการเขียนหรือเก็บข้อมูลจากเบราว์เซอร์

Last reviewed: 2026-11-28 · commit `42588bb`

## As-Is (จากโค้ดวันนี้)

```mermaid
flowchart TD
  EDIT["Owner edits content/journal/*.mdx in Git"] --> CI["GitHub Actions CI on push/PR (no deploy)"]
  EDIT -.->|"push to main"| GIT["Vercel Git link builds main, production updates when the build succeeds (verified 2026-11-28), not gated by CI"]
  GIT --> BUILD["Next.js build on Vercel"]
  BUILD --> STATIC["entry pages prerendered via generateStaticParams"]
  V["Visitor"] --> HOME["/ : newest entry card + up to 5 more (slice 1..6, newest not repeated), mood register"]
  V --> ARCH["/journal?mood=: archive newest first"]
  V --> ENTRY["/journal/slug"]
  HOME --> READ["lib/mdx.ts reads content/journal on server"]
  ARCH --> READ
  ENTRY --> READ
  READ --> PARSE["parseEntry: front matter title, date, mood, tags"]
  PARSE -->|"list: missing or invalid date or mood"| SKIP["entry skipped, console.warn"]
  READ -->|"list: folder missing (ENOENT)"| EMPTY["no entries yet state"]
  ARCH -->|"unknown mood"| ALL["shows all entries"]
  ENTRY --> MD["lib/markdown.tsx renders text escaped, no raw HTML"]
  ENTRY -->|"by slug: unknown, unsafe, file missing or invalid metadata -> null"| NF["HTTP 404 notFound"]
  AGENT["MCP client POST /api/mcp"] --> JSON{"JSON parses, method known?"}
  JSON -->|"bad JSON -32700; unknown method -32601"| ERR["JSON-RPC error, no tool run"]
  JSON -->|yes| TOOLS["get_entries, get_entry_by_slug, get_entries_by_date, get_moods, search_entries (read-only)"]
  TOOLS --> READ
  TOOLS -->|"unknown tool, unknown slug or bad arg: -32602"| ERR
  V -.->|"runtime error"| SENTRY["Sentry: errors only; scrub drops request, user, breadcrumbs, extra, strips URL queries; off when DSN unset"]
```

Sources: `content/journal/*.mdx`, `lib/mdx.ts`, `lib/journal.ts`, `lib/markdown.tsx`, `app/page.tsx`, `app/journal/page.tsx`, `app/journal/[slug]/page.tsx`, `app/api/mcp/route.ts`, `lib/sentry.ts`, `lib/sentry-node.ts`, `README.md`, `PRODUCT.md`

ข้อเท็จจริงสำคัญจากโค้ด:

- ไม่มีที่เก็บข้อมูลและไม่มีการเขียน: เนื้อหาเปลี่ยนได้เฉพาะการแก้ไฟล์ใน Git (ข้อมูลไม่ถูกส่งออก ยกเว้นรายงานข้อผิดพลาดไป Sentry ตามที่ scrub อนุญาต)
- `/more-projects` ตอบ 308 ไป `https://bookchaowalit.com/` (`next.config.ts`)
- การ deploy: Vercel Git link ของโปรเจกต์ `bookchaowalit-journal-frontend` ชี้ repo นี้ branch production `main` (ตรวจผ่าน Vercel API 2026-11-28) push ไป `main` จึง deploy (ไม่ผ่าน CI gate); production = `42588bb` ส่วน main HEAD `b0bf699` ล้ำหน้าเฉพาะ commit ใน `docs/`

## To-Be (ไม่มีแหล่งที่เขียนไว้)

ไม่มี To-Be ที่เขียนไว้

## Gap

| ID | As-Is → To-Be | Status | Owner | Evidence |
|---|---|---|---|---|
| G1 | Vercel Git ผูกกับ repo เก่า ผลิตจริงถูก deploy ด้วย CLI เท่านั้น (push main ไม่ deploy) → Vercel Git ผูกกับ repo นี้ เพื่อให้ push main = deploy | done | owner | `PRODUCT.md` §Live URL and deploy state (owner action D9); Vercel API 2026-11-28: project `bookchaowalit-journal-frontend` Git link → `bookchaowalit-website/productivity-journal-web`, production branch `main` |
| G2 | ไม่มี To-Be ของกระบวนการเขียนไว้ → owner กำหนดเป้าหมาย (ฟีเจอร์/ขอบเขตถัดไป) หรือยืนยันว่า As-Is คือเป้าหมายสุดท้าย | decide | owner | ไม่มีใน `PRODUCT.md` / `README.md` / `specs/` |
