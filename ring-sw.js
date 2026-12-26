// รับแจ้งเตือนตอนปิดเว็บไว้ (ดู ring.js) ไม่เก็บหน้าเว็บหรือข้อมูลใด
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('push', e => {
  let x = {};
  try { x = e.data.json(); } catch { /* ไม่มีข้อความมาด้วย */ }
  const w = { ...x.notification, ...x.data };
  e.waitUntil(self.registration.showNotification(w.title || 'บึงอ่านหนังสือ', { body: w.text || w.body || 'มีประกาศใหม่ เปิดเว็บเพื่ออ่าน', icon: 'icon-192.png', lang: 'th', ...(w.id && { tag: w.id, renotify: true }) }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(all => {
    const old = all.find(c => c.url.startsWith(self.registration.scope));
    return old ? old.focus() : self.clients.openWindow(self.registration.scope);
  }));
});
