/** Wrap the textarea's selection in Markdown markers (e.g. ** for bold), keeping it selected. */
export function insertMarkdown(textarea: HTMLTextAreaElement, before: string, after: string = '') {
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selected = textarea.value.substring(start, end)
  const replacement = `${before}${selected || 'text'}${after}`

  // Use native setter to work with React controlled/uncontrolled inputs
  const nativeSetter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set
  if (nativeSetter) {
    nativeSetter.call(textarea, textarea.value.substring(0, start) + replacement + textarea.value.substring(end))
    textarea.dispatchEvent(new Event('input', { bubbles: true }))
  }

  textarea.focus()
  textarea.selectionStart = start + before.length
  textarea.selectionEnd = start + before.length + (selected || 'text').length
}
