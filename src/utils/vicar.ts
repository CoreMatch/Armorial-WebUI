const ticket = /^#(?:(?:telegram|discord)\.)?(?:whisper\.)?[A-Za-z0-9_-]{32}$/;

export function loginDestination(hash: string) {
  if (hash.startsWith('#samuel.')) return '/desktop' + hash;
  if (hash === '#telegram.' || hash === '#discord.' || ticket.test(hash)) {
    return '/vicar' + hash;
  }
  return '/dash';
}
