export const copyWithClipboardEvent = (text: string) => {
  let suppliedText = false;
  const handleCopy = (event: ClipboardEvent) => {
    if (!event.clipboardData) return;
    event.clipboardData.setData('text/plain', text);
    event.preventDefault();
    suppliedText = true;
  };

  // Keep the fallback scoped to this command so ordinary copies keep their selection.
  document.addEventListener('copy', handleCopy);
  try {
    document.execCommand('copy');
    // WebKit can dispatch and handle the copy event even when the command returns false.
    return suppliedText;
  } catch {
    return false;
  } finally {
    document.removeEventListener('copy', handleCopy);
  }
};
