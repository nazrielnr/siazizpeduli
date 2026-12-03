/* Merekam aplikasi nyata (Playwright + CDP screencast) lengkap dengan overlay, lalu menyimpan jadwal suara. */
const { chromium } = require('playwright')
const { spawn } = require('child_process')
const fs = require('fs'), path = require('path')

const W = path.join(__dirname, 'work'); fs.mkdirSync(W, { recursive: true })
const APP = process.env.APP || 'http://127.0.0.1:5173/'
const text = JSON.parse(fs.readFileSync(path.join(__dirname, 'narration.json'), 'utf8'))
const dur = JSON.parse(fs.readFileSync(path.join(W, 'durations.json'), 'utf8'))
const only = process.env.ONLY ? process.env.ONLY.split(',') : null   // untuk uji sebagian
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const PASS = 'lazis123'
const ROLE = {
  admin: { email: 'admin@lazis-kudus.id', label: '🛠️ ADMIN', color: '#d6336c' },
  petugas: { email: 'petugas@lazis-kudus.id', label: '📝 PETUGAS', color: '#e8590c' },
  pimpinan: { email: 'pimpinan@lazis-kudus.id', label: '👔 PIMPINAN', color: '#7048e8' },
}

;(async () => {
  const browser = await chromium.launch({ args: ['--hide-scrollbars'] })
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, locale: 'id-ID' })
  const page = await ctx.newPage()
  page.setDefaultTimeout(20000)
  await page.addInitScript(fs.readFileSync(path.join(__dirname, 'overlay.js'), 'utf8'))
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 120)))

  /* Tulis ke database dipalsukan: rekaman demo tidak boleh mengubah data sungguhan di Supabase. */
  let serverRev = 0
  await page.route('**/rest/v1/**', async (route) => {
    const r = route.request()
    const url = r.url()
    if (r.method() !== 'GET') {
      if (/siaz_state/.test(url) && r.method() === 'PATCH') {
        try { serverRev = JSON.parse(r.postData()).rev } catch {}
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{ rev: serverRev }]) })
      }
      return route.fulfill({ status: 204, body: '' })
    }
    if (/siaz_state/.test(url)) {
      const resp = await route.fetch()
      if (/select=rev$/.test(url) && serverRev) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ rev: serverRev }) })
      try { const j = await resp.json(); if (j && j.rev != null && !serverRev) serverRev = j.rev; return route.fulfill({ response: resp, json: j }) } catch { return route.fulfill({ response: resp }) }
    }
    return route.continue()
  })

  /* ---- perekam video: screencast -> ffmpeg (30 fps tetap) ---- */
  const outMp4 = path.join(W, 'screen.mp4')
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=1280:720', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', outMp4], { stdio: ['pipe', 'inherit', 'inherit'] })
  const cdp = await ctx.newCDPSession(page)
  let last = null, startMs = 0, written = 0
  cdp.on('Page.screencastFrame', (f) => {
    last = Buffer.from(f.data, 'base64'); if (!startMs) startMs = Date.now()
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {})
  })
  const pump = setInterval(() => {
    if (!startMs || !last) return
    const target = Math.floor(((Date.now() - startMs) / 1000) * 30)
    while (written < target) { ff.stdin.write(last); written++ }
  }, 8)

  await page.goto(APP)
  await page.waitForSelector('#email')
  await sleep(600)
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: 1280, maxHeight: 720, everyNthFrame: 1 })
  while (!startMs) await sleep(20)

  const T = (fn, ...a) => page.evaluate(([f, a]) => window.__T[f](...a), [fn, a])
  const timeline = []
  const say = async (id, action) => {
    if (only && !only.includes(id)) { return action && 0 }
    const d = dur[id]; const t = Date.now()
    timeline.push({ id, at: (t - startMs) / 1000, dur: d })
    console.log(`[${((t - startMs) / 1000).toFixed(1)}s] ${id}`)
    await T('say', text[id], d)
    const act = action ? action().catch(async (e) => { console.log('ACTION ERROR', id, e.message.split('\n')[0]); await page.screenshot({ path: path.join(W, `err-${id}.png`) }) }) : Promise.resolve()
    await Promise.all([act, sleep(d * 1000 + 450)])
  }

  /* ---- helper aksi ---- */
  const center = async (loc) => { await loc.scrollIntoViewIfNeeded(); const b = await loc.boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, b } }
  const move = async (loc, ms = 850) => { const c = await center(loc); await T('cursorTo', c.x, c.y); await sleep(ms); return c }
  const click = async (loc) => { const c = await move(loc); await T('click', c.x, c.y); await sleep(140); await loc.click(); await sleep(300) }
  const type = async (loc, val, delay = 55) => { await click(loc); await loc.pressSequentially(val, { delay }); await sleep(250) }
  const spot = async (loc, label, ring, pad) => { const b = await loc.boundingBox(); await T('spot', b ? { x: b.x, y: b.y, w: b.width, h: b.height } : loc, label, ring, pad) }
  const spotR = (x, y, w, h, label, ring, pad) => T('spot', { x, y, w, h }, label, ring, pad)
  const unspot = () => T('unspot')
  const nav = page.locator('nav[aria-label="Menu utama"]')
  const group = (n) => nav.getByRole('button', { name: n, exact: true })
  const link = (n) => nav.getByRole('link', { name: n, exact: true })
  const ensureOpen = async (n) => { if ((await group(n).getAttribute('aria-expanded')) !== 'true') await click(group(n)) }
  const goMenu = async (g, item) => { await ensureOpen(g); await click(link(item)); await sleep(700) }
  const ready = () => page.waitForSelector('nav[aria-label="Menu utama"]', { timeout: 30000 })
  const login = async (who) => {
    const r = ROLE[who]
    await type(page.locator('#email'), r.email, 45)
    await type(page.locator('#password'), PASS, 70)
    await click(page.getByRole('button', { name: 'Masuk', exact: true }))
    await ready(); await sleep(900)
    if (!/dashboard$/.test(page.url())) { await click(link('Dashboard')); await sleep(500) }
    await sleep(600)
    await T('role', r.label, r.color); await T('confetti', 26)
  }
  const logout = async () => { await T('unstep'); await click(page.getByRole('button', { name: 'Keluar', exact: true })); await page.waitForSelector('#email'); await T('unrole'); await T('cursorHide'); await sleep(700) }
  const secCard = (o) => T('card', 'sec', o)
  const wait = sleep

  /* ================= PEMBUKA ================= */
  await T('mini', false)
  await T('card', 'intro')
  await say('intro')
  await T('card', 'proj'); await say('proj1'); await say('proj2')
  await T('card', 'accounts'); await say('acc1'); await say('acc2')
  await T('hideCard'); await sleep(900)

  /* ================= HALAMAN LOGIN ================= */
  await say('login', async () => {
    await sleep(500); await spot(page.locator('#email'), '1 · Isi email', false, 8); await sleep(2200)
    await spot(page.locator('#password'), '2 · Isi password', false, 8); await sleep(2200)
    await spot(page.getByRole('button', { name: 'Masuk', exact: true }), '3 · Klik Masuk', false, 6); await sleep(2200)
    await unspot()
  })

  /* ================= ADMIN ================= */
  await say('a_sec', async () => {
    await secCard({ n: 'Akun pertama', t: 'Administrator', s: 'Akses ke semua menu', e: '🛠️', tag: 'ADMIN', c: '#c2255c', c2: '#ff7aa6' })
    await sleep(2900); await T('hideCard'); await sleep(900)
    await login('admin')
  })
  await say('a_dash', async () => {
    await page.waitForSelector('text=Ringkasan dana'); await sleep(900)
    await spot(nav, '✅ Semua menu terbuka', false, 4); await sleep(4200)
    await spotR(288, 160, 960, 90, '⚡ Menu cepat', false, 4); await sleep(3000)
    await spotR(288, 266, 960, 172, '📊 Ringkasan dana', false, 4); await sleep(3800)
    await spotR(288, 455, 960, 265, '📈 Grafik harian', false, 4); await sleep(3200)
    await unspot()
  })
  await say('a_menu', async () => {
    for (const g of ['Operasional', 'Pembukuan', 'Laporan', 'Sistem']) {
      await click(group(g)); const n = await group(g).locator('xpath=..').boundingBox()
      await spotR(n.x - 4, n.y, n.width + 8, n.height, g, true, 4); await sleep(950); await unspot(); await click(group(g))
    }
  })
  await say('a_t0', async () => {
    await T('step', 1, 4, 'Buka Operasional → Penerimaan')
    await click(group('Operasional')); await spot(link('Penerimaan'), null, true, 4); await sleep(600); await unspot()
    await click(link('Penerimaan')); await sleep(900)
  })
  await say('a_t1', async () => {
    await T('step', 2, 4, 'Klik “Catat penerimaan”')
    const b = page.getByRole('button', { name: 'Catat penerimaan' }); await spot(b, '👆 Klik di sini', true, 6); await sleep(1100); await click(b); await unspot()
    await page.waitForSelector('#tgl'); await sleep(500)
  })
  await say('a_t2', async () => {
    await T('step', 3, 4, 'Isi formulir penerimaan')
    await page.locator('#tgl').fill('2026-09-28')
    await type(page.locator('#mz'), 'H. Ahmad Fauzi', 50); await page.keyboard.press('Tab')
    await type(page.locator('#jml'), '5000000', 70)
    await type(page.locator('#bukti'), 'BSZ-004', 60)
    await sleep(400)
    const pv = page.locator('[aria-live=polite]', { hasText: 'Bagian amil' }); if (await pv.count()) { await pv.scrollIntoViewIfNeeded(); await spot(pv, '🪄 Bagian amil otomatis', true, 6); await sleep(2200); await unspot() }
  })
  await say('a_t3', async () => {
    await T('step', 4, 4, 'Klik “Simpan transaksi”')
    await click(page.getByRole('button', { name: 'Simpan transaksi' })); await sleep(900)
    await T('pop', 'Tersimpan! 🎉', 2600)
    const row = page.locator('tr', { hasText: 'BSZ-004' }).first()
    if (await row.count()) { await row.scrollIntoViewIfNeeded(); await sleep(500); await spot(row, '✨ Data baru', true, 3); await sleep(2800); await unspot() }
  })
  await T('unstep')
  await say('a_sys', async () => {
    await goMenu('Sistem', 'Pengguna Sistem'); await sleep(500)
    await spotR(288, 180, 960, 215, '👥 Daftar akun & peran', false, 4); await sleep(3800); await unspot()
  })
  await say('a_set', async () => {
    await T('subTop', true)
    await click(link('Pengaturan')); await sleep(900)
    await spotR(288, 160, 770, 350, '⚙️ Identitas · periode · persen amil', false, 4); await sleep(4600); await unspot()
    await spot(page.getByRole('button', { name: 'Reset data contoh' }), '⚠️ Reset data', true, 6); await sleep(3200); await unspot()
    await T('subTop', false)
  })
  await say('a_rep', async () => {
    await goMenu('Pembukuan', 'Jurnal Umum'); await spotR(288, 90, 960, 600, '📒 Jurnal Umum', false, 0); await sleep(2200); await unspot()
    await goMenu('Laporan', 'Posisi Keuangan'); await spotR(288, 90, 960, 600, '📊 Posisi Keuangan', false, 0); await sleep(2200); await unspot()
  })
  await say('a_out', async () => { await logout() })

  /* ================= PETUGAS ================= */
  await say('p_sec', async () => {
    await secCard({ n: 'Akun kedua', t: 'Petugas', s: 'Input & ubah data operasional', e: '📝', tag: 'PETUGAS', c: '#d9480f', c2: '#ffa94d' })
    await sleep(2900); await T('hideCard'); await sleep(900)
    await login('petugas')
  })
  await say('p_dash', async () => {
    await page.waitForSelector('text=Ringkasan dana'); await sleep(700)
    await click(group('Operasional')); const n = await group('Operasional').locator('xpath=..').boundingBox()
    await spotR(n.x - 4, n.y, n.width + 8, n.height, '✍️ Boleh input & ubah', true, 4); await sleep(6500); await unspot(); await click(group('Operasional'))
  })
  await say('p_limit', async () => {
    for (const g of ['Pembukuan', 'Laporan']) { await click(group(g)); const n = await group(g).locator('xpath=..').boundingBox(); await spotR(n.x - 4, n.y, n.width + 8, n.height, '👀 Hanya dilihat', true, 4); await sleep(1500); await unspot(); await click(group(g)) }
    await click(group('Sistem')); const n = await group('Sistem').locator('xpath=..').boundingBox()
    await spotR(n.x - 4, n.y, n.width + 8, n.height, '🚫 Tanpa Pengguna & Pengaturan', true, 4); await sleep(2600); await unspot(); await click(group('Sistem'))
  })
  await say('p_t0', async () => {
    await T('step', 1, 4, 'Buka Operasional → Data Mustahik')
    await click(group('Operasional')); await click(link('Data Mustahik')); await sleep(900)
  })
  await say('p_t1', async () => {
    await T('step', 2, 4, 'Klik “Daftarkan mustahik”')
    const b = page.getByRole('button', { name: 'Daftarkan mustahik' }); await spot(b, '👆 Klik di sini', true, 6); await sleep(900); await click(b); await unspot()
    await page.waitForSelector('#mh-nama'); await sleep(400)
  })
  await say('p_t2', async () => {
    await T('step', 3, 4, 'Isi data mustahik')
    await type(page.locator('#mh-nama'), 'Bu Aminah', 55)
    await type(page.locator('#mh-alamat'), 'Dawe, Kudus', 50)
    await page.locator('#mh-peng').fill('700000'); await page.locator('#mh-keb').fill('2400000'); await page.locator('#mh-tang').fill('3')
    await move(page.locator('#mh-keb'), 500); await sleep(500)
  })
  await say('p_t3', async () => {
    await T('step', 4, 4, 'Klik “Simpan”')
    await click(page.getByRole('dialog').getByRole('button', { name: 'Simpan', exact: true })); await sleep(900)
    await T('pop', 'Mustahik baru! 🎉', 2600)
    const row = page.locator('tr', { hasText: 'Bu Aminah' }).first()
    if (await row.count()) { await row.scrollIntoViewIfNeeded(); await sleep(400); await spot(row, '✨ Data baru', true, 3); await sleep(2400); await unspot() }
  })
  await T('unstep')
  await say('p_view', async () => {
    await goMenu('Pembukuan', 'Jurnal Umum'); await spotR(288, 90, 960, 600, '👀 Hanya lihat · tanpa tombol ubah', false, 0); await sleep(3200); await unspot()
  })
  await say('p_out', async () => { await logout() })

  /* ================= PIMPINAN ================= */
  await say('m_sec', async () => {
    await secCard({ n: 'Akun ketiga', t: 'Pimpinan', s: 'Memantau, tanpa mengubah', e: '👔', tag: 'PIMPINAN', c: '#5f3dc4', c2: '#b197fc' })
    await sleep(2900); await T('hideCard'); await sleep(900)
    await login('pimpinan')
  })
  await say('m_dash', async () => {
    await page.waitForSelector('text=Ringkasan dana'); await sleep(700)
    await spotR(1160, 10, 100, 36, '👀 Mode lihat saja', true, 4); await sleep(3600); await unspot()
    await spot(nav, '📂 Dashboard · data · pembukuan · laporan', false, 4); await sleep(3800); await unspot()
  })
  await say('m_t0', async () => { await T('step', 1, 2, 'Pilih menu → lihat data'); await goMenu('Operasional', 'Penerimaan') })
  await say('m_hide', async () => {
    await spotR(1020, 98, 232, 52, '🚫 Tombol input hilang', true, 2); await sleep(3500); await unspot()
    await spotR(1130, 260, 125, 440, '🚫 Edit & Hapus hilang', true, 2); await sleep(3500); await unspot()
    await T('pop', 'Data aman 🔒', 2800)
  })
  await T('unstep')
  await say('m_rep', async () => {
    await T('step', 2, 2, 'Laporan → Posisi Keuangan → Cetak')
    await goMenu('Laporan', 'Posisi Keuangan')
    const b = page.getByRole('button', { name: 'Cetak' }); await spot(b, '🖨️ Cetak laporan', true, 6); await move(b, 900); await sleep(2000); await unspot()
  })
  await T('unstep')

  /* ================= PENUTUP ================= */
  await T('card', 'outro'); await T('cursorHide')
  await say('outro'); await T('happy', true); await sleep(3500)

  await cdp.send('Page.stopScreencast').catch(() => {})
  clearInterval(pump); ff.stdin.end(); await new Promise((r) => ff.on('close', r))
  fs.writeFileSync(path.join(W, 'timeline.json'), JSON.stringify(timeline, null, 1))
  console.log('selesai; video', ((Date.now() - startMs) / 1000).toFixed(1), 's')
  await browser.close()
})().catch((e) => { console.error(e); process.exit(1) })
