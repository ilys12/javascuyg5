
const hazirSorular = [
  {soru:"Sayfaya davranış kazandıran dil hangisidir?",siklar:["HTML","CSS","JavaScript","SQL"],dogru:"JavaScript"},
  {soru:"Sayfanın yapısını oluşturan dil hangisidir?",siklar:["CSS","JavaScript","jQuery","HTML"],dogru:"HTML"},
  {soru:"Renk ve tasarımı belirleyen dil hangisidir?",siklar:["HTML","CSS","JavaScript","SQL"],dogru:"CSS"},
  {soru:"Mobil uyumluluk için hangi meta etiketi kullanılır?",siklar:["title","link","viewport","script"],dogru:"viewport"},
  {soru:"Bootstrap'te 768 piksel için hangi önek kullanılır?",siklar:["sm","md","lg","xl"],dogru:"md"},
  {soru:"CSS'te minimum ekran genişliği nasıl belirtilir?",siklar:["max-width","min-width","screen","width"],dogru:"min-width"},
  {soru:"jQuery'de id seçmek için hangi işaret kullanılır?",siklar:[".","#","@","!"],dogru:"#"},
  {soru:"jQuery'de metin değiştirme metodu hangisidir?",siklar:["size()","move()","paint()","text()"],dogru:"text()"},
  {soru:"jQuery'de olay bağlamak için hangi metot kullanılır?",siklar:["at()","on()","go()","run()"],dogru:"on()"},
  {soru:"Sonradan eklenen elemanlarda olay için ne kullanılır?",siklar:["Döngü","Olay delegasyonu","Yorum","Zincirleme"],dogru:"Olay delegasyonu"}
];

let sorular = hazirSorular;
let quizAdi = "Hazır Yarışma";
let sira = 0;
let puan = 0;
let secimYapildi = false;
let timer = null;
let kalan = 0;
let sure = 0;
let karistir = false;
let sonDosyaMetni = "";

const $ = id => document.getElementById(id);

function karistirDizi(dizi) {
  let a = [...dizi];

  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }

  return a;
}

// TXT DOSYASI OKUMA

function quizMetniniCoz(metin) {
  const bloklar = metin.replace(/\r/g, "")
    .split(/\n\s*\n/)
    .map(x => x.trim())
    .filter(Boolean);

  let sonuc = [];

  bloklar.forEach((blok, i) => {
    const satirlar = blok.split("\n")
      .map(x => x.trim())
      .filter(Boolean);

    const soruSatiri = satirlar.find(x =>
      /^(soru|question)\s*:/i.test(x)
    );

    if (!soruSatiri) {
      throw Error((i + 1) + ". soruda soru metni bulunamadı.");
    }

    const soru = soruSatiri
      .replace(/^(soru|question)\s*:/i, "")
      .trim();

    let siklar = [];
    let dogruSatiri = "";

    satirlar.forEach(satir => {
      let secenek = satir.match(
        /^([A-Z])\s*[\)\.\-:]\s*(.+)$/i
      );

      if (secenek) {
        siklar.push({
          harf: secenek[1].toUpperCase(),
          metin: secenek[2].trim()
        });
      }

      let cevap = satir.match(
        /^(doğru|dogru|cevap|answer)\s*:\s*(.+)$/i
      );

      if (cevap) {
        dogruSatiri = cevap[2].trim();
      }
    });

    if (!soru) {
      throw Error((i + 1) + ". soru boş.");
    }

    if (siklar.length < 2) {
      throw Error((i + 1) + ". soruda en az 2 şık olmalı.");
    }

    if (!dogruSatiri) {
      throw Error((i + 1) + ". sorunun doğru cevabı eksik.");
    }

    let harf = dogruSatiri.match(
      /^([A-Z])(?:\s*[\)\.\-:]|$)/i
    );

    let dogru = harf
      ? siklar.find(x => x.harf === harf[1].toUpperCase())
      : siklar.find(x =>
          x.metin.toLocaleLowerCase("tr") ===
          dogruSatiri.toLocaleLowerCase("tr")
        );

    if (!dogru) {
      throw Error((i + 1) + ". sorunun doğru cevabı bulunamadı.");
    }

    sonuc.push({
      soru,
      siklar: siklar.map(x => x.metin),
      dogru: dogru.metin
    });
  });

  if (!sonuc.length) {
    throw Error("Dosyada soru bulunamadı.");
  }

  return sonuc;
}

// ÖRNEK TXT İNDİRME

function ornekIndir() {
  const metin = `Soru: Türkiye'nin başkenti neresidir?
A) İstanbul
B) Ankara
C) İzmir
D) Bursa
Doğru: B

Soru: 2 + 2 kaç eder?
A) 3
B) 4
C) 5
D) 6
Doğru: B`;

  const blob = new Blob(
    ["\uFEFF" + metin],
    { type: "text/plain;charset=utf-8" }
  );

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = "quiz-sablonu.txt";
  a.click();

  URL.revokeObjectURL(url);
}

$("ornekIndir").onclick = ornekIndir;

// DOSYA SEÇME

$("quizDosya").onchange = function () {
  const dosya = this.files[0];

  sonDosyaMetni = "";
  $("quizYukle").disabled = true;
  $("quizBilgi").textContent = "";

  if (!dosya) return;

  if (!dosya.name.toLowerCase().endsWith(".txt")) {
    $("dosyaDurum").textContent = "Lütfen TXT dosyası seç.";
    return;
  }

  if (dosya.size > 1024 * 1024) {
    $("dosyaDurum").textContent = "Dosya en fazla 1 MB olabilir.";
    return;
  }

  const okuyucu = new FileReader();

  okuyucu.onload = function () {
    sonDosyaMetni = String(okuyucu.result || "");

    try {
      const sorular = quizMetniniCoz(sonDosyaMetni);

      $("dosyaDurum").textContent =
        sorular.length + " soru bulundu. Dosya hazır!";

      $("quizYukle").disabled = false;

    } catch (hata) {
      $("dosyaDurum").textContent = hata.message;
    }
  };

  okuyucu.onerror = function () {
    $("dosyaDurum").textContent = "Dosya okunamadı.";
  };

  okuyucu.readAsText(dosya, "UTF-8");
};

// QUIZ OLUŞTURMA

$("quizYukle").onclick = function () {
  try {
    sorular = quizMetniniCoz(sonDosyaMetni);

    quizAdi = $("quizDosya").files[0].name
      .replace(/\.txt$/i, "");

    localStorage.setItem("kullaniciQuizi", JSON.stringify({
      ad: quizAdi,
      sorular
    }));

    $("quizBilgi").textContent =
      "✓ " + quizAdi + " başarıyla oluşturuldu! " +
      sorular.length + " soru hazır.";

    $("basla").textContent = "Kendi Quizimi Başlat";
    $("hazirQuiz").hidden = false;

  } catch (hata) {
    $("quizBilgi").textContent = hata.message;
  }
};

// HAZIR QUIZ'E DÖN

$("hazirQuiz").onclick = function () {
  sorular = hazirSorular;
  quizAdi = "Hazır Yarışma";

  $("basla").textContent = "Hazır Yarışmayı Başlat";
  $("hazirQuiz").hidden = true;
};

// OYUNU BAŞLAT

function oyunuBaslat() {
  sira = 0;
  puan = 0;

  karistir = $("karistir").checked;
  sure = Number($("sureSecim").value);

  $("ayar").style.display = "none";
  $("quizOlustur").style.display = "none";
  $("sonuc").style.display = "none";
  $("oyun").style.display = "block";

  $("quizBaslik").textContent = quizAdi;

  soruGoster();
}

// SORU GÖSTER

function soruGoster() {
  clearInterval(timer);
  secimYapildi = false;

  const s = sorular[sira];

  $("soruNo").textContent =
    "Soru " + (sira + 1) + " / " + sorular.length;

  $("soru").textContent = s.soru;
  $("puan").textContent = "Puan: " + puan;
  $("siklar").innerHTML = "";
  $("sonraki").hidden = true;

  $("cubuk").style.width =
    (sira / sorular.length * 100) + "%";

  let secenekler = karistir
    ? karistirDizi(s.siklar)
    : [...s.siklar];

  secenekler.forEach(metin => {
    let btn = document.createElement("button");

    btn.className = "sik";
    btn.textContent = metin;

    btn.onclick = () => cevapla(metin);

    $("siklar").appendChild(btn);
  });

  if (sure > 0) {
    kalan = sure;

    $("sureKutu").textContent = "Süre: " + kalan;

    timer = setInterval(() => {
      kalan--;

      $("sureKutu").textContent = "Süre: " + kalan;

      if (kalan <= 0) {
        cevapla(null);
      }
    }, 1000);

  } else {
    $("sureKutu").textContent = "";
  }
}

// CEVAP KONTROL

function cevapla(secilen) {
  if (secimYapildi) return;

  secimYapildi = true;
  clearInterval(timer);

  const dogru = sorular[sira].dogru;

  document.querySelectorAll(".sik").forEach(btn => {
    btn.disabled = true;

    if (btn.textContent === dogru) {
      btn.classList.add("dogru");
    } else if (btn.textContent === secilen) {
      btn.classList.add("yanlis");
    }
  });

  if (secilen === dogru) {
    puan++;
  }

  $("puan").textContent = "Puan: " + puan;

  $("cubuk").style.width =
    ((sira + 1) / sorular.length * 100) + "%";

  $("sonraki").textContent =
    sira === sorular.length - 1
      ? "Sonucu Gör"
      : "Sonraki Soru";

  $("sonraki").hidden = false;
}

// SONRAKİ SORU

$("sonraki").onclick = function () {
  if (sira < sorular.length - 1) {
    sira++;
    soruGoster();
  } else {
    bitir();
  }
};

// YARIŞMAYI BİTİR

function bitir() {
  clearInterval(timer);

  $("oyun").style.display = "none";
  $("sonuc").style.display = "block";

  let mesaj = puan + "/" + sorular.length + " doğru cevap!";

  if (puan / sorular.length >= 0.8) {
    mesaj += " Harika!";
  } else if (puan / sorular.length >= 0.5) {
    mesaj += " Güzel iş!";
  } else {
    mesaj += " Biraz daha pratik yapabilirsin.";
  }

  if ($("kaydet").checked) {
    let eski = JSON.parse(
      localStorage.getItem("enYuksek") || "null"
    );

    if (
      !eski ||
      puan / sorular.length > eski.puan / eski.toplam
    ) {
      localStorage.setItem("enYuksek", JSON.stringify({
        puan,
        toplam: sorular.length
      }));

      mesaj += " Yeni rekor!";
    }
  }

  $("sonucYazi").textContent = mesaj;

  rekorYaz();
}

// REKOR GÖSTER

function rekorYaz() {
  try {
    const r = JSON.parse(
      localStorage.getItem("enYuksek") || "null"
    );

    $("rekor").textContent = r
      ? "En yüksek puan: " + r.puan + "/" + r.toplam
      : "";

  } catch (e) {}
}

// BUTONLAR

$("basla").onclick = oyunuBaslat;
$("tekrar").onclick = oyunuBaslat;

$("yeniden").onclick = function () {
  clearInterval(timer);

  $("oyun").style.display = "none";
  $("sonuc").style.display = "none";
  $("ayar").style.display = "block";
  $("quizOlustur").style.display = "block";
};

// KAYITLI QUIZİ GERİ YÜKLE

try {
  const kayit = JSON.parse(
    localStorage.getItem("kullaniciQuizi") || "null"
  );

  if (
    kayit &&
    Array.isArray(kayit.sorular) &&
    kayit.sorular.length
  ) {
    sorular = kayit.sorular;
    quizAdi = kayit.ad || "Kendi Quizim";

    $("basla").textContent = "Kendi Quizimi Başlat";
    $("hazirQuiz").hidden = false;

    $("quizBilgi").textContent =
      "Kayıtlı quizin: " + quizAdi +
      " (" + sorular.length + " soru)";
  }

} catch (e) {}

rekorYaz();
