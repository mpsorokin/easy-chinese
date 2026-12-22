// The browser reads the file after the click; phones may first ask where to save it.
const KEEP_MS = 5 * 60_000;

// Saves a file made in the browser (a PDF, a calendar, a progress backup) as a download.
export function downloadFile(content: BlobPart, type: string, name: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), KEEP_MS);
}
