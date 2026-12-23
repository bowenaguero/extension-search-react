/** Resolves to whether the text reached the clipboard. */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Could not copy to the clipboard:', error);
    return false;
  }
}
