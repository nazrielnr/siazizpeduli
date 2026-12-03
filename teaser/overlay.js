/* Overlay animasi teaser: maskot guru berhijab, subtitle, kursor, sorotan, kartu. Disisipkan ke halaman via addInitScript. */
(() => {
  if (window.__T) return
  const css = `
  #tz{position:fixed;inset:0;pointer-events:none;z-index:2147483000;font-family:'Geist Variable','Segoe UI',system-ui,sans-serif}
  #tz *{box-sizing:border-box}
  #tz .abs{position:absolute}
  /* maskot kecil */
  #tz .mini{right:10px;bottom:6px;width:150px;height:180px;transition:transform .5s cubic-bezier(.3,1.6,.5,1),opacity .3s}
  #tz .mini.off{transform:translateY(220px);opacity:0}
  /* subtitle */
  #tz .sub{left:272px;right:176px;bottom:22px;display:flex;justify-content:center;transition:opacity .25s,transform .25s}
  #tz .sub.top{bottom:auto;top:64px}
  #tz .sub.off{opacity:0;transform:translateY(14px)}
  #tz .sub .b{position:relative;background:rgba(48,16,32,.9);color:#fff;border:2px solid #ffb3cb;border-radius:22px;padding:12px 22px;font-size:22px;line-height:1.3;font-weight:650;text-align:center;box-shadow:0 8px 28px rgba(0,0,0,.28);max-width:100%;text-wrap:balance}
  #tz .sub .b:after{content:"";position:absolute;right:-13px;bottom:18px;border:9px solid transparent;border-left:15px solid #ffb3cb;border-right:0}
  #tz .sub b{color:#ffd166}
  /* mascot anim */
  .mz{width:100%;height:100%;overflow:visible}
  .mz .bob{animation:bob 2.4s ease-in-out infinite;transform-origin:100px 230px}
  .mz .head{animation:tilt 3.6s ease-in-out infinite;transform-origin:100px 150px}
  .mz .eye{animation:blink 4.2s infinite;transform-box:fill-box;transform-origin:center}
  .mz .eyeH{display:none}
  .mz.happy .eye,.mz.happy .hl{display:none}.mz.happy .eyeH{display:block}
  .mz .mo{display:none;transform-box:fill-box;transform-origin:center}
  .mz.talk .sm{display:none}.mz.talk .mo{display:block;animation:talk .26s ease-in-out infinite}
  .mz .armR{transform-box:fill-box;transform-origin:14% 12%;animation:armidle 3s ease-in-out infinite}
  .mz.wave .armR{animation:wave .55s ease-in-out infinite}
  .mz .armL{transform-box:fill-box;transform-origin:86% 12%}
  .mz.talk .armL{animation:point 1.1s ease-in-out infinite}
  .mz .star{animation:tw 1.8s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
  @keyframes bob{50%{transform:translateY(-6px) scaleY(1.015)}}
  @keyframes tilt{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}
  @keyframes blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.08)}}
  @keyframes talk{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1.15)}}
  @keyframes wave{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(26deg)}}
  @keyframes armidle{50%{transform:rotate(6deg)}}
  @keyframes point{50%{transform:rotate(-12deg)}}
  @keyframes tw{50%{transform:scale(1.35) rotate(18deg);opacity:.7}}
  /* kursor */
  #tz .cur{left:0;top:0;width:34px;height:34px;transition:transform .85s cubic-bezier(.45,.05,.2,1);filter:drop-shadow(0 3px 4px rgba(0,0,0,.35));z-index:5;opacity:0}
  #tz .rip{width:14px;height:14px;border-radius:50%;border:4px solid #e0457b;background:rgba(224,69,123,.25);transform:translate(-50%,-50%) scale(.3);opacity:0;z-index:4}
  #tz .rip.go{animation:rip .6s ease-out}
  @keyframes rip{0%{opacity:1;transform:translate(-50%,-50%) scale(.4)}100%{opacity:0;transform:translate(-50%,-50%) scale(4.2)}}
  /* sorotan */
  #tz .spot{border:4px solid #ffcf33;border-radius:14px;box-shadow:0 0 0 9999px rgba(40,10,25,.34),0 0 22px 6px rgba(255,207,51,.75);opacity:0;transition:all .45s cubic-bezier(.3,1.3,.5,1)}
  #tz .spot.on{opacity:1;animation:pulse 1.2s ease-in-out infinite}
  #tz .spot.ring{box-shadow:0 0 22px 6px rgba(255,207,51,.8)}
  @keyframes pulse{50%{border-color:#ff7a59}}
  #tz .lbl{background:#ffcf33;color:#4a2300;font-weight:800;font-size:17px;padding:6px 14px;border-radius:999px;box-shadow:0 4px 12px rgba(0,0,0,.3);white-space:nowrap;opacity:0;transform:scale(.6);transition:all .35s cubic-bezier(.3,1.8,.5,1);z-index:3}
  #tz .lbl.on{opacity:1;transform:scale(1)}
  /* lencana */
  #tz .step{left:480px;top:8px;background:linear-gradient(135deg,#ff7aa6,#d6336c);color:#fff;font-weight:800;font-size:17px;padding:8px 18px;border-radius:999px;box-shadow:0 5px 16px rgba(214,51,108,.45);transform:translateY(-70px);transition:transform .45s cubic-bezier(.3,1.7,.5,1);white-space:nowrap;max-width:560px;overflow:hidden;text-overflow:ellipsis}
  #tz .step.on{transform:translateY(0)}
  #tz .step i{font-style:normal;background:#fff;color:#d6336c;border-radius:999px;padding:1px 10px;margin-right:9px}
  #tz .role{right:108px;top:10px;color:#fff;font-weight:800;font-size:14px;padding:6px 14px;border-radius:999px;transform:translateY(-70px);transition:transform .45s cubic-bezier(.3,1.7,.5,1);box-shadow:0 4px 12px rgba(0,0,0,.25)}
  #tz .role.on{transform:translateY(0)}
  /* pop */
  #tz .pop{right:150px;bottom:150px;background:#fff;color:#c2255c;font-weight:800;font-size:22px;padding:10px 20px;border-radius:24px;border:3px solid #ff7aa6;box-shadow:0 8px 20px rgba(0,0,0,.25);transform:scale(0) rotate(-8deg);transition:transform .45s cubic-bezier(.3,1.9,.5,1);transform-origin:90% 100%}
  #tz .pop.on{transform:scale(1) rotate(-3deg)}
  /* kartu penuh */
  #tz .card{inset:0;opacity:0;transition:opacity .5s;overflow:hidden;background:radial-gradient(circle at 20% 15%,#fff4f8 0,#ffd9e6 45%,#ffbdd3 100%)}
  #tz .card.on{opacity:1}
  #tz .card .mas{position:absolute;right:50px;bottom:-6px;width:330px;height:396px}
  #tz .card .title{position:absolute;left:70px;top:150px;width:700px}
  #tz .card h1{margin:0;font-size:78px;line-height:1.02;font-weight:900;color:#a3204f;letter-spacing:-1px}
  #tz .card h2{margin:14px 0 0;font-size:30px;font-weight:700;color:#7b3350}
  #tz .card .tag{display:inline-block;margin-top:26px;background:#fff;border:4px solid #e0457b;color:#c2255c;font-weight:900;font-size:36px;padding:8px 28px;border-radius:999px;box-shadow:0 8px 0 #e0457b}
  #tz .card .in{opacity:0;transform:translateY(30px) scale(.9);transition:all .6s cubic-bezier(.3,1.6,.5,1)}
  #tz .card.on .in{opacity:1;transform:none}
  #tz .card .d1{transition-delay:.25s}#tz .card .d2{transition-delay:.55s}#tz .card .d3{transition-delay:.9s}#tz .card .d4{transition-delay:1.3s}
  #tz .fl{position:absolute;font-size:34px;animation:fl 5s ease-in-out infinite;opacity:.85}
  @keyframes fl{50%{transform:translateY(-22px) rotate(14deg)}}
  #tz .flow{position:absolute;left:60px;right:60px;top:300px;display:flex;align-items:center;justify-content:center;gap:14px}
  #tz .stp{width:230px;background:#fff;border:4px solid #ff9bbc;border-radius:26px;padding:18px 10px;text-align:center;box-shadow:0 8px 0 #ff9bbc}
  #tz .stp .e{font-size:58px}#tz .stp b{display:block;font-size:24px;color:#a3204f;margin-top:4px}#tz .stp s{display:block;text-decoration:none;font-size:15px;color:#7b3350;margin-top:2px}
  #tz .arr{font-size:38px;color:#d6336c;font-weight:900}
  #tz .acc{position:absolute;left:30px;right:190px;top:250px;display:flex;gap:20px;justify-content:center}
  #tz .ac{width:318px;background:#fff;border-radius:28px;padding:22px 20px;text-align:center;border:5px solid var(--c);box-shadow:0 10px 0 var(--c)}
  #tz .ac .e{font-size:64px}#tz .ac h3{margin:4px 0 10px;font-size:34px;font-weight:900;color:var(--c)}
  #tz .ac p{margin:4px 0;font-size:16px;font-weight:700;color:#3a2230;background:#fdf0f5;border-radius:12px;padding:6px 8px}
  #tz .ac p small{display:block;font-size:12px;color:#8a6475;font-weight:600}
  #tz .sec{background:radial-gradient(circle at 70% 30%,var(--c2),var(--c))}
  #tz .sec h1{color:#fff;font-size:92px}#tz .sec h2{color:#fff;opacity:.92}
  #tz .sec .tag{border-color:#fff;color:var(--c);box-shadow:0 8px 0 rgba(255,255,255,.55)}
  #tz .cf{position:absolute;top:-30px;font-size:30px;animation:cf linear forwards}
  @keyframes cf{to{transform:translateY(800px) rotate(540deg);opacity:.9}}
  `
  const MZ = (cls = '') => `
  <svg class="mz ${cls}" viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg">
   <ellipse cx="100" cy="240" rx="62" ry="8" fill="rgba(0,0,0,.14)"/>
   <g class="bob">
    <!-- gamis -->
    <path d="M52 238 C48 190 56 160 78 146 L122 146 C144 160 152 190 148 238 Z" fill="#b5365f"/>
    <path d="M78 146 L122 146 L116 238 L84 238 Z" fill="#c9487a" opacity=".65"/>
    <path d="M100 166 l6 12 13 2 -10 9 3 13 -12 -7 -12 7 3 -13 -10 -9 13 -2z" fill="#ffe08a" opacity=".9" class="star"/>
    <!-- lengan kiri + penunjuk -->
    <g class="armL">
      <path d="M62 152 C40 160 34 184 40 204 L56 202 C54 188 60 176 74 168Z" fill="#a02e55"/>
      <circle cx="46" cy="206" r="9" fill="#ffdcc2"/>
      <rect x="22" y="150" width="5" height="76" rx="2.5" fill="#c68642" transform="rotate(-12 24 190)"/>
      <circle cx="15" cy="148" r="6" fill="#ff5d8f" transform="rotate(-12 24 190)"/>
    </g>
    <!-- lengan kanan -->
    <g class="armR">
      <path d="M138 152 C160 160 166 184 160 204 L144 202 C146 188 140 176 126 168Z" fill="#a02e55"/>
      <circle cx="154" cy="206" r="9" fill="#ffdcc2"/>
    </g>
    <g class="head">
     <!-- hijab belakang + bahu -->
     <path d="M100 30 C52 30 36 70 40 110 C42 135 34 150 40 170 C60 186 140 186 160 170 C166 150 158 135 160 110 C164 70 148 30 100 30Z" fill="#f48fb1"/>
     <path d="M52 160 C70 176 130 176 148 160 C150 172 140 182 100 184 C60 182 50 172 52 160Z" fill="#e0709a"/>
     <!-- wajah -->
     <ellipse cx="100" cy="104" rx="43" ry="46" fill="#ffdcc2"/>
     <path d="M57 98 C57 62 80 52 100 52 C120 52 143 62 143 98 C132 74 118 66 100 66 C82 66 68 74 57 98Z" fill="#f48fb1"/>
     <path d="M60 96 C62 66 82 56 100 56 C118 56 138 66 140 96" fill="none" stroke="#e0709a" stroke-width="3" stroke-linecap="round"/>
     <!-- pipi -->
     <ellipse cx="73" cy="120" rx="9" ry="6" fill="#ff8fa3" opacity=".55"/>
     <ellipse cx="127" cy="120" rx="9" ry="6" fill="#ff8fa3" opacity=".55"/>
     <!-- mata -->
     <ellipse class="eye" cx="82" cy="106" rx="6" ry="8" fill="#2a1620"/><circle class="hl" cx="84" cy="102.5" r="2.4" fill="#fff"/>
     <ellipse class="eye" cx="118" cy="106" rx="6" ry="8" fill="#2a1620"/><circle class="hl" cx="120" cy="102.5" r="2.4" fill="#fff"/>
     <path class="eyeH" d="M74 108 Q82 98 90 108" stroke="#2a1620" stroke-width="4" fill="none" stroke-linecap="round"/>
     <path class="eyeH" d="M110 108 Q118 98 126 108" stroke="#2a1620" stroke-width="4" fill="none" stroke-linecap="round"/>
     <!-- kacamata -->
     <circle cx="82" cy="106" r="15" fill="rgba(255,255,255,.18)" stroke="#6b3a4f" stroke-width="3"/>
     <circle cx="118" cy="106" r="15" fill="rgba(255,255,255,.18)" stroke="#6b3a4f" stroke-width="3"/>
     <path d="M97 106 L103 106" stroke="#6b3a4f" stroke-width="3"/>
     <!-- mulut -->
     <path class="sm" d="M91 124 Q100 134 109 124" stroke="#b5365f" stroke-width="4" fill="none" stroke-linecap="round"/>
     <ellipse class="mo" cx="100" cy="127" rx="8" ry="7" fill="#b5365f"/>
     <!-- bros bunga -->
     <g transform="translate(138 150)"><circle r="9" fill="#fff"/><circle r="4" fill="#ffcf33"/></g>
    </g>
   </g>
  </svg>`
  const root = document.createElement('div')
  root.id = 'tz'
  const style = document.createElement('style')
  style.textContent = css
  root.innerHTML = `
   <div class="abs cards" style="inset:0"></div>
   <div class="abs spot"></div><div class="abs lbl"></div>
   <div class="abs rip"></div>
   <div class="abs mini off">${MZ('mini-svg')}</div>
   <div class="abs sub off"><div class="b"></div></div>
   <div class="abs step"></div><div class="abs role"></div>
   <div class="abs pop"></div>
   <svg class="abs cur" viewBox="0 0 24 24"><path d="M3 2 L3 19 L8 14.5 L11.5 22 L14.5 20.6 L11 13.2 L18 13 Z" fill="#fff" stroke="#2a1620" stroke-width="1.6" stroke-linejoin="round"/></svg>`
  const mount = () => { document.documentElement.append(style, root) }
  if (document.documentElement) mount(); else document.addEventListener('DOMContentLoaded', mount)
  const $ = (s) => root.querySelector(s)
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  let subTimers = []

  const allMz = () => root.querySelectorAll('.mz')
  const setMz = (cls, on) => allMz().forEach((m) => m.classList.toggle(cls, on))

  const T = {
    MZ,
    subTop(on) { $('.sub').classList.toggle('top', !!on) },
    mini(on) { $('.mini').classList.toggle('off', !on) },
    happy(on) { setMz('happy', on) },
    wave(on) { setMz('wave', on) },
    talk(on) { setMz('talk', on) },
    /** tampilkan subtitle per frasa, durasi sebanding panjang teks */
    say(text, dur) {
      subTimers.forEach(clearTimeout); subTimers = []
      const parts = text.match(/[^.!?:]+[.!?:]?\s*/g).map((s) => s.trim()).filter(Boolean)
      const chunks = []
      parts.forEach((p) => {
        if (p.length > 92) { const m = p.split(/,\s*/); let cur = ''; m.forEach((w) => { if ((cur + w).length > 70 && cur) { chunks.push(cur.trim()); cur = '' } cur += w + ', ' }); if (cur) chunks.push(cur.replace(/,\s*$/, '')) } else chunks.push(p)
      })
      const total = chunks.reduce((s, c) => s + c.length + 6, 0)
      let t = 0
      T.talk(true)
      chunks.forEach((c) => {
        const d = (dur * 1000 * (c.length + 6)) / total
        subTimers.push(setTimeout(() => { $('.sub .b').textContent = c; $('.sub').classList.remove('off') }, t))
        t += d
      })
      subTimers.push(setTimeout(() => { T.talk(false); $('.sub').classList.add('off') }, dur * 1000 + 250))
    },
    step(n, tot, text) {
      const e = $('.step'); e.innerHTML = `<i>Langkah ${n}/${tot}</i>${text}`; e.classList.add('on')
    },
    unstep() { $('.step').classList.remove('on') },
    role(text, color) { const e = $('.role'); e.textContent = text; e.style.background = color; e.classList.add('on') },
    unrole() { $('.role').classList.remove('on') },
    pop(text, ms = 2200) { const e = $('.pop'); e.textContent = text; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), ms) },
    spot(r, label, ring, pad = 6) {
      const s = $('.spot'); s.style.cssText = `left:${r.x - pad}px;top:${r.y - pad}px;width:${r.w + pad * 2}px;height:${r.h + pad * 2}px`
      s.classList.toggle('ring', !!ring); s.classList.add('on')
      const l = $('.lbl')
      if (label) {
        l.textContent = label
        const below = r.y < 90
        l.style.left = Math.max(10, Math.min(1000, r.x)) + 'px'
        l.style.top = (below ? r.y + r.h + pad + 10 : r.y - pad - 44) + 'px'
        l.classList.add('on')
      } else l.classList.remove('on')
    },
    unspot() { $('.spot').classList.remove('on'); $('.lbl').classList.remove('on') },
    cursorTo(x, y) { const c = $('.cur'); c.style.opacity = 1; c.style.transform = `translate(${x}px,${y}px)` },
    cursorHide() { $('.cur').style.opacity = 0 },
    click(x, y) {
      const r = $('.rip'); r.style.left = x + 'px'; r.style.top = y + 'px'; r.classList.remove('go'); void r.offsetWidth; r.classList.add('go')
    },
    confetti(n = 60) {
      const cards = $('.cards'); const em = ['🎉', '✨', '⭐', '💖', '🌙', '🌸', '🎊']
      for (let i = 0; i < n; i++) {
        const e = document.createElement('div'); e.className = 'cf'; e.textContent = em[i % em.length]
        e.style.left = Math.random() * 100 + '%'; e.style.animationDuration = 2.2 + Math.random() * 2.4 + 's'; e.style.animationDelay = Math.random() * 0.8 + 's'
        e.style.fontSize = 22 + Math.random() * 24 + 'px'
        $('.cards').append(e); setTimeout(() => e.remove(), 6000)
      }
    },
    /** kartu layar penuh */
    card(kind, opt = {}) {
      T.hideCard(true); T.unspot(); T.unstep()
      const c = document.createElement('div'); c.className = 'abs card'; c.dataset.k = kind
      const fl = ['🌙', '⭐', '✨', '🌸', '💖', '📚', '🕌'].map((e, i) => `<div class="fl" style="left:${(i * 14 + 6) % 95}%;top:${(i * 23 + 8) % 80}%;animation-delay:${i * .5}s">${e}</div>`).join('')
      if (kind === 'intro' || kind === 'outro') {
        c.innerHTML = `${fl}<div class="title"><div class="in d1"><h2>${kind === 'intro' ? 'Perkenalan Proyek' : 'Terima kasih sudah menonton!'}</h2></div>
        <div class="in d2"><h1>${kind === 'intro' ? 'SI AZIS<br>Peduli' : 'Sampai jumpa!'}</h1></div>
        <div class="in d3"><h2>Sistem Informasi Akuntansi Zakat · Lazismu Kudus</h2></div>
        <div class="in d4"><span class="tag">👩‍🏫 Kelompok 7</span></div></div><div class="mas">${MZ('happy wave')}</div>`
      } else if (kind === 'proj') {
        c.innerHTML = `${fl}<div class="abs" style="left:60px;top:60px;right:60px"><div class="in d1"><h2 style="margin:0;font-size:28px">Apa yang kami buat?</h2></div>
        <div class="in d2"><h1 style="font-size:60px">SI AZIS Peduli</h1></div><div class="in d3"><h2>Aplikasi web untuk <b>Zakat Center Lazismu</b> · Kudus 🕌</h2></div></div>
        <div class="flow">
         <div class="stp in d3"><div class="e">🤲</div><b>Penerimaan</b><s>zakat, infak, sedekah</s></div><div class="arr in d3">➜</div>
         <div class="stp in d4" style="transition-delay:1.5s"><div class="e">💝</div><b>Penyaluran</b><s>ke mustahik & UMKM</s></div><div class="arr in d4" style="transition-delay:1.6s">➜</div>
         <div class="stp in d4" style="transition-delay:2.2s"><div class="e">📒</div><b>Pembukuan</b><s>jurnal & buku besar</s></div><div class="arr in d4" style="transition-delay:2.3s">➜</div>
         <div class="stp in d4" style="transition-delay:2.9s"><div class="e">📊</div><b>Laporan</b><s>otomatis, sesuai PSAK 109</s></div></div>
        <div class="mas" style="width:200px;height:240px;right:24px">${MZ('happy')}</div>`
      } else if (kind === 'accounts') {
        const A = (e, n, em, c, d) => `<div class="ac in ${d}" style="--c:${c}"><div class="e">${e}</div><h3>${n}</h3><p><small>Email</small>${em}</p><p><small>Password</small>lazis123</p></div>`
        c.innerHTML = `${fl}<div class="abs" style="left:0;right:150px;top:70px;text-align:center"><div class="in d1"><h1 style="font-size:58px">3 Akun, 3 Peran 🔑</h1></div></div>
        <div class="acc">${A('🛠️', 'Admin', 'admin@lazis-kudus.id', '#d6336c', 'd2')}${A('📝', 'Petugas', 'petugas@lazis-kudus.id', '#e8590c', 'd3')}${A('👔', 'Pimpinan', 'pimpinan@lazis-kudus.id', '#7048e8', 'd4')}</div>
        <div class="mas" style="width:200px;height:240px;right:24px">${MZ('happy')}</div>`
      } else if (kind === 'sec') {
        const o = opt
        c.classList.add('sec'); c.style.setProperty('--c', o.c); c.style.setProperty('--c2', o.c2)
        c.innerHTML = `${fl}<div class="title"><div class="in d1"><h2>${o.n}</h2></div><div class="in d2"><h1>${o.t}</h1></div><div class="in d3"><h2>${o.s}</h2></div><div class="in d4"><span class="tag">${o.e} ${o.tag}</span></div></div><div class="mas">${MZ('happy wave')}</div>`
      }
      $('.cards').append(c); void c.offsetWidth; c.classList.add('on')
      T.mini(false)
      if (kind === 'outro') T.confetti(90)
      return true
    },
    hideCard(instant) {
      root.querySelectorAll('.card').forEach((c) => { c.classList.remove('on'); setTimeout(() => c.remove(), instant ? 0 : 600) })
      T.mini(true)
    },
    marker() {},
  }
  window.__T = T
  window.__rect = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } }
})()
