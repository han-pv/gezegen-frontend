/** The "?redirect=" target after login/register. Only our own paths are allowed (never another site). */
export function safeRedirect(target) {
  return typeof target === 'string' && target.startsWith('/') && !target.startsWith('//') ? target : { name: 'home' }
}
