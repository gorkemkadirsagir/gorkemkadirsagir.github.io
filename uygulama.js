const sec = (s) => document.querySelector(s);
const ekle = (ana, etiket, metin, sinif) => {
  const e = document.createElement(etiket);
  if (metin != null) e.textContent = metin;
  if (sinif) e.className = sinif;
  ana.append(e);
  return e;
};

// Kurallar ve hata metinleri EtkinlikApi/Models/Katilimci.cs ile aynıdır.
function dogrula(k) {
  const h = {};
  const bos = (v) => v == null || !v.trim();
  const epostaMi = (v) => {
    const i = v.indexOf('@');
    return i > 0 && i < v.length - 1 && i === v.lastIndexOf('@');
  };
  const koy = (alan, mesaj) => (h[alan] ??= []).push(mesaj);

  if (bos(k.adSoyad)) koy('AdSoyad', 'Ad soyad zorunludur.');
  else {
    if (k.adSoyad.length < 3 || k.adSoyad.length > 60) koy('AdSoyad', 'Ad soyad 3-60 karakter arasında olmalıdır.');
    if (!/^[a-zA-ZçÇğĞıİöÖşŞüÜ\s.]+$/.test(k.adSoyad)) koy('AdSoyad', 'Ad soyad yalnızca harf içerebilir.');
  }
  if (bos(k.eposta)) koy('Eposta', 'E-posta zorunludur.');
  else if (!epostaMi(k.eposta)) koy('Eposta', 'E-posta geçerli bir e-posta adresi olmalıdır.');
  if (bos(k.epostaTekrar)) koy('EpostaTekrar', 'E-posta (tekrar) zorunludur.');
  else if (k.epostaTekrar !== k.eposta) koy('EpostaTekrar', 'E-posta adresleri eşleşmiyor.');
  if (k.telefon != null) {
    if (!/\d/.test(k.telefon) || !/^[\d\s.()+-]*$/.test(k.telefon)) koy('Telefon', 'Telefon geçerli bir telefon numarası olmalıdır.');
    if (k.telefon && !/^05\d{9}$/.test(k.telefon)) koy('Telefon', 'Telefon 05XXXXXXXXX biçiminde olmalıdır.');
  }
  if (!(k.yas >= 16 && k.yas <= 99)) koy('Yas', 'Yaş 16 ile 99 arasında olmalıdır.');
  return h;
}

const form = sec('#kayit');
const alanlar = { AdSoyad: 'adSoyad', Eposta: 'eposta', EpostaTekrar: 'epostaTekrar', Telefon: 'telefon', Yas: 'yas' };
function yanitla() {
  const v = Object.fromEntries(new FormData(form));
  const k = { ...v, telefon: v.telefon || null, yas: parseInt(v.yas, 10) || 0 };
  const errors = dogrula(k);
  const hatali = Object.keys(errors).length > 0;
  for (const [a, ad] of Object.entries(alanlar)) form.elements[ad].setAttribute('aria-invalid', a in errors);
  sec('#kod').textContent = hatali ? 400 : 201;
  sec('#kod').className = hatali ? 'k400' : 'k201';
  sec('#kodmetin').textContent = hatali ? 'İstek geri çevrildi' : 'Kayıt oluşturuldu';
  sec('#json').textContent = JSON.stringify(hatali
    ? { title: 'Gönderilen veriler doğrulamadan geçemedi.', status: 400, errors }
    : { adSoyad: k.adSoyad, eposta: k.eposta, telefon: k.telefon, yas: k.yas }, null, 2);
}
const doldur = (d) => {
  for (const [a, v] of Object.entries(d)) form.elements[a].value = v;
  yanitla();
};
form.oninput = yanitla;
form.onsubmit = (e) => { e.preventDefault(); yanitla(); };
sec('#gecerli').onclick = () => doldur({ adSoyad: 'Deneme Kişi', eposta: 'deneme@ornek.com', epostaTekrar: 'deneme@ornek.com', telefon: '05000000000', yas: 20 });
sec('#hatali').onclick = () => doldur({ adSoyad: 'A1', eposta: 'ornek', epostaTekrar: 'baska@ornek.com', telefon: '123', yas: 12 });
yanitla();

const urunler = [['Kupa', 4.2, 310], ['Masa lambası', 5, 1], ['Defter', 4.8, 86], ['Sırt çantası', 3.9, 1200], ['Saksı', 4.6, 42], ['Kulaklık', 4.8, 940]]
  .map(([ad, avg, count]) => ({ ad, avg, count }));
const ul = sec('#urunler');
for (const u of urunler) {
  u.li = ekle(ul, 'li');
  ekle(u.li, 'b', u.ad);
  ekle(u.li, 'span', null, 'cubuk').style.setProperty('--p', `${u.avg * 20}%`);
  ekle(u.li, 'span', `★ ${u.avg.toFixed(1)}`);
  ekle(u.li, 'span', `${u.count.toLocaleString('tr')} yorum`, 'sayi');
}
let sirali = false;
function sirala() {
  const enaz = Math.max(0, parseInt(sec('#enaz').value, 10) || 0);
  const gecer = (u) => u.count >= enaz;
  const yeni = sirali
    ? [...urunler].sort((a, b) => (gecer(a) !== gecer(b) ? (gecer(a) ? -1 : 1) : b.avg - a.avg || b.count - a.count))
    : urunler;
  const once = new Map(urunler.map((u) => [u, u.li.getBoundingClientRect()]));
  for (const u of yeni) {
    ul.append(u.li);
    u.li.classList.toggle('az', sirali && !gecer(u));
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const u of urunler) {
      const a = once.get(u), b = u.li.getBoundingClientRect();
      if (a.left === b.left && a.top === b.top) continue;
      u.li.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
    }
  }
  sec('#sirala').textContent = sirali ? 'Sıralamayı kapat' : 'Yıldıza göre sırala';
  sec('#siralama-durum').textContent = sirali
    ? `${urunler.length} ürün sıralandı, ${urunler.filter(gecer).length} tanesi en az ${enaz} yorumlu.`
    : 'Sıralama kapalı.';
}
sec('#sirala').onclick = () => { sirali = !sirali; sirala(); };
sec('#enaz').oninput = () => { if (sirali) sirala(); };

const ilkKisiler = [['Ayşe Örnek', '05000000001', 'Aile'], ['Mehmet Örnek', '05000000002', 'Arkadaşlar'], ['Zeynep Örnek', '05000000003', 'İş']];
let kisiler = [...ilkKisiler];
let onay = null;
const admin = () => sec('[name=rol]:checked').value === 'Admin';
const durum = (m, s = '') => {
  sec('#rol-durum').textContent = m;
  sec('#rol-durum').className = s;
};
const dugme = (ana, metin, is, sinif) => {
  const b = ekle(ana, 'button', metin, sinif);
  b.type = 'button';
  b.onclick = is;
  return b;
};
function rehber() {
  const liste = sec('#kisiler');
  liste.replaceChildren();
  for (const k of kisiler) {
    const li = ekle(liste, 'li');
    ekle(li, 'b', k[0]);
    ekle(li, 'span', k[1]);
    ekle(li, 'span', k[2]);
    const d = ekle(li, 'div');
    if (!admin()) continue;
    if (onay === k) {
      dugme(d, 'Silmeyi onayla', () => {
        kisiler = kisiler.filter((x) => x !== k);
        onay = null;
        rehber();
        durum(`${k[0]} silindi.`, 'ok');
      }, 'sil').focus();
      dugme(d, 'Vazgeç', () => { onay = null; rehber(); durum('Silinmedi.'); });
    } else {
      dugme(d, 'Sil', () => { onay = k; rehber(); durum(`${k[0]} silinsin mi?`); }, 'sil').setAttribute('aria-label', `${k[0]} kaydını sil`);
    }
  }
  if (!kisiler.length) {
    const li = ekle(liste, 'li');
    ekle(li, 'span', 'Rehber boş.');
    dugme(ekle(li, 'div'), 'Örnekleri geri getir', () => { kisiler = [...ilkKisiler]; rehber(); durum(''); });
  }
}
const rolDegis = () => {
  onay = null;
  rehber();
  durum(admin() ? 'Admin kayıtları değiştirebilir.' : 'User yalnızca görüntüler.');
};
document.querySelectorAll('[name=rol]').forEach((r) => { r.onchange = rolDegis; });
sec('#dogrudan').onclick = () => (admin()
  ? durum('/Contacts/Create açıldı: kayıt formu gelir.', 'ok')
  : durum('/Contacts/Create geri çevrildi: erişim reddedildi.', 'red'));
rolDegis();

const hedefler = [
  ['Etkinlik Kayıt API', 'C#, .NET 10, Minimal API', '#etkinlik'],
  ['Adım Adım', 'Java, Android, JavaScript, Firebase', '#adim'],
  ['PhoneBookApp', 'C#, ASP.NET Core MVC, EF Core, SQL Server', '#rehber'],
  ['Yıldız Sıralayıcı', 'JavaScript, Chrome Manifest V3', '#yildiz'],
  ['Lokma', 'PHP, Laravel, SQLite', '#lokma'],
  ['Hava Durumu MVC', 'C#, ASP.NET Core MVC', '#hava'],
  ['Flask Blog', 'Python, Flask, Jinja2', '#blog'],
  ['Hakkımda', 'Okul, teknolojiler', '#hakkimda'],
  ['GitHub profilim', 'github.com', 'https://github.com/gorkemkadirsagir'],
];
const ara = sec('#ara');
const kutu = sec('#ara-kutu');
const sade = (m) => m.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
function listele() {
  const liste = sec('#ara-liste');
  const bulunan = hedefler.filter(([ad, tek]) => sade(ad + ' ' + tek).includes(sade(kutu.value.trim())));
  liste.replaceChildren();
  bulunan.forEach(([ad, tek, url], i) => {
    const a = ekle(ekle(liste, 'li'), 'a', null, i ? '' : 'secili');
    a.href = url;
    a.onclick = () => ara.close();
    ekle(a, 'b', ad);
    ekle(a, 'span', tek);
  });
  if (!bulunan.length) ekle(liste, 'li', 'Eşleşen proje yok.', 'bos');
}
function araAc() {
  kutu.value = '';
  listele();
  ara.showModal();
}
sec('#ara-ac').onclick = araAc;
kutu.oninput = listele;
ara.onclick = (e) => { if (e.target === ara) ara.close(); };
ara.onkeydown = (e) => {
  const baglar = [...ara.querySelectorAll('a')];
  const i = baglar.indexOf(document.activeElement);
  if (e.key === 'Enter' && e.target === kutu) baglar[0]?.click();
  else if (e.key === 'ArrowDown') (baglar[i + 1] ?? baglar[0])?.focus();
  else if (e.key === 'ArrowUp') (baglar[i - 1] ?? kutu).focus();
  else return;
  e.preventDefault();
};
document.addEventListener('keydown', (e) => {
  if (e.key !== '/' || ara.open || e.target.closest('input')) return;
  e.preventDefault();
  araAc();
});

// Menü aşağı inerken çekilir, yukarı çıkarken geri gelir.
const ust = sec('.ust');
let sonY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY;
  if (Math.abs(y - sonY) < 6) return;
  ust.classList.toggle('cekili', y > sonY && y > 120 && !ust.contains(document.activeElement));
  ust.classList.toggle('dolu', y > 40);
  sonY = y;
}, { passive: true });
