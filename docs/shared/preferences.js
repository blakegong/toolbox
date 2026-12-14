// Derive the project prefix from this module so local and Pages paths both work.
export function preferences(slug) {
  const key = 'toolbox.' + slug + '.v1=';
  const path = new URL('../' + slug + '/', import.meta.url).pathname;
  return {
    read(storage = document) {
      try {
        const entry = storage.cookie.split(/;\s*/).find(item => item.startsWith(key));
        return entry ? JSON.parse(decodeURIComponent(entry.slice(key.length))) : null;
      } catch {
        return null;
      }
    },
    write(value, storage = document) {
      try {
        const data = encodeURIComponent(JSON.stringify(value));
        storage.cookie = key + data + '; Path=' + path + '; Max-Age=31536000; SameSite=Lax; Secure';
      } catch {
        // Tools work in memory even when cookies are blocked.
      }
    },
  };
}
