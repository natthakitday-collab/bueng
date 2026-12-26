// ไฟดวงเล็กรอบเมาส์ มีเฉพาะตอนฟ้ามืด (โหมดกลางคืน และกลางคืนของโหมดเวลาจริง) จอสัมผัสไม่มีเมาส์จึงไม่มีไฟ
const glow = Object.assign(document.createElement('div'), { id: 'glow', popover: 'manual' }); // popover จึงส่องได้แม้มีกล่องเปิดอยู่ และไม่บังการกด
glow.setAttribute('aria-hidden', 'true');
document.body.append(glow);
{
  const want = { x: 0, y: 0 }, at = { x: 0, y: 0 };
  let going = 0, seen = false, above;
  const place = () => { glow.style.transform = `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px)`; };
  const follow = t => { // ตามหลังเมาส์นิดหนึ่ง เหมือนถือโคม
    const k = calm.matches ? 1 : 1 - Math.exp(-Math.min(50, t - going || 16) / 42);
    at.x += (want.x - at.x) * k; at.y += (want.y - at.y) * k;
    const near = Math.abs(want.x - at.x) + Math.abs(want.y - at.y) < .4;
    if (near) Object.assign(at, want);
    place();
    going = near ? 0 : t;
    if (!near) requestAnimationFrame(follow);
  };
  const hide = () => { seen = false; glow.classList.remove('on'); };
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return hide();
    want.x = e.clientX; want.y = e.clientY;
    if (document.documentElement.classList.contains('bright')) { Object.assign(at, want); place(); }
    const sheetNow = topSheet();
    if (!glow.matches(':popover-open') || (sheetNow && sheetNow !== above)) { try { if (glow.matches(':popover-open')) glow.hidePopover(); glow.showPopover(); } catch { return; } } // กล่องเพิ่งเปิดทับ ยกไฟขึ้นมาใหม่
    above = sheetNow;
    if (!seen) { seen = true; Object.assign(at, want); place(); glow.classList.add('on'); }
    else if (!going) { going = performance.now(); requestAnimationFrame(follow); }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', hide);
}
