import { EMPTY_ASSESSMENT } from './constants.js'

// Local-only persistence: assessments never leave the device except via
// explicit export. Stored in IndexedDB (plenty of headroom for the ink PNGs,
// unlike localStorage) and auto-purged 30h after creation.
const DB_NAME = 'sunrise-assessment'
const DB_VERSION = 1
const STORE_NAME = 'assessments'

export const RETENTION_MS = 30 * 60 * 60 * 1000

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function withStore(mode, run) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, mode)
    const store = tx.objectStore(STORE_NAME)
    const result = run(store)
    tx.oncomplete = () => resolve(result)
    tx.onerror = () => reject(tx.error)
  })
}

export async function saveAssessment(values) {
  const record = {
    ...values,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  }
  await withStore('readwrite', (store) => store.add(record))
  return record
}

export async function getAllAssessments() {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const request = tx.objectStore(STORE_NAME).getAll()
    request.onsuccess = () => {
      resolve(request.result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)))
    }
    request.onerror = () => reject(request.error)
  })
}

export async function updateAssessment(id, values) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const getRequest = store.get(id)
    let updated
    getRequest.onsuccess = () => {
      const existing = getRequest.result
      if (!existing) return
      updated = { ...existing, ...values, id: existing.id, created_at: existing.created_at }
      store.put(updated)
    }
    tx.oncomplete = () => resolve(updated)
    tx.onerror = () => reject(tx.error)
  })
}

// Reshapes a raw JSON object (from a previous export, possibly from an older
// app version) onto the current field set, so imported data can't carry
// unknown keys or miss fields the UI expects. Keeps the original id/
// created_at when present (importing the same record again just updates it
// in place, and its 30h countdown reflects when it was actually created)
// and mints fresh ones when absent or malformed.
function normalizeImportedRecord(raw) {
  const record = { ...EMPTY_ASSESSMENT }
  Object.keys(record).forEach((key) => {
    if (key in raw) record[key] = raw[key]
  })
  const createdAt = new Date(raw.created_at)
  record.id = typeof raw.id === 'string' && raw.id ? raw.id : crypto.randomUUID()
  record.created_at = Number.isNaN(createdAt.getTime()) ? new Date().toISOString() : raw.created_at
  return record
}

export async function importAssessments(rawRecords) {
  const records = rawRecords.map(normalizeImportedRecord)
  await withStore('readwrite', (store) => {
    records.forEach((record) => store.put(record))
  })
  return records
}

export async function deleteAssessment(id) {
  await withStore('readwrite', (store) => store.delete(id))
}

export async function purgeExpired() {
  const all = await getAllAssessments()
  const cutoff = Date.now() - RETENTION_MS
  const expired = all.filter((r) => new Date(r.created_at).getTime() < cutoff)
  if (expired.length === 0) return
  await withStore('readwrite', (store) => {
    expired.forEach((r) => store.delete(r.id))
  })
}
