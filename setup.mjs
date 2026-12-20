import {neon} from '@neondatabase/serverless'
if(!process.env.DATABASE_URL)throw Error('Connect Neon and set DATABASE_URL before deploying Mavo.')
const sql=neon(process.env.DATABASE_URL)
await sql`CREATE TABLE IF NOT EXISTS mavo_bookings (slot TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, created TEXT NOT NULL)`
await sql`CREATE TABLE IF NOT EXISTS mavo_messages (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, message TEXT NOT NULL, created TEXT NOT NULL)`
await sql`CREATE TABLE IF NOT EXISTS mavo_chats (id TEXT PRIMARY KEY, thread TEXT NOT NULL, sender TEXT NOT NULL, body TEXT NOT NULL, email TEXT NOT NULL, filename TEXT NOT NULL, created TEXT NOT NULL)`
await sql`CREATE INDEX IF NOT EXISTS mavo_chats_thread ON mavo_chats(thread,created)`
await sql`CREATE TABLE IF NOT EXISTS mavo_chat_files (id TEXT PRIMARY KEY, content TEXT NOT NULL)`
