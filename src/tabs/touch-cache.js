// Coalesce typing writes. Flush before tab/page exit; storage failure stays optional.
export function createTouchCache(storage, delay = 200) {
  let pending, timer;
  const flush = () => {
    clearTimeout(timer); timer = undefined;
    if (pending === undefined) return;
    try { storage?.setItem('saerock.touch', JSON.stringify(pending)); pending = undefined; } catch { /* Keep the in-memory draft usable. */ }
  };
  return { schedule(value) { pending = value; clearTimeout(timer); timer = setTimeout(flush, delay); }, flush };
}
