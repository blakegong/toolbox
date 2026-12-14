export function preferences(slug) {
  const key = 'toolbox.' + slug;
  return {
    read() {
      try {
        return JSON.parse(localStorage.getItem(key));
      } catch {
        return null;
      }
    },
    write(value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Keep the tool usable when storage is blocked or full.
      }
    },
  };
}
