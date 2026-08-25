// Reads one or more previously-exported JSON files (single-assessment or
// "Alle als JSON" bulk exports both work) and flattens them into a list of
// raw record objects. Files that aren't valid JSON, or don't contain
// object-shaped entries, are counted as failures rather than throwing.
export async function parseImportFiles(files) {
  const records = []
  let failedFiles = 0

  for (const file of files) {
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      const entries = Array.isArray(data) ? data : [data]
      const valid = entries.filter((entry) => entry && typeof entry === 'object' && !Array.isArray(entry))
      if (valid.length === 0) {
        failedFiles += 1
      } else {
        records.push(...valid)
      }
    } catch {
      failedFiles += 1
    }
  }

  return { records, failedFiles }
}
