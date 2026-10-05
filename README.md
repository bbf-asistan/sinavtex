# İTÜ LaTeX Sınav Stüdyosu (ITU LaTeX Exam Studio)

İstanbul Teknik Üniversitesi (İTÜ) sınav formatına %100 uyumlu, zengin ve modern web tabanlı bir Sınav Oluşturucu Stüdyosu ve Python LaTeX üretim motoru.

🌐 **Canlı Web Uygulaması**: [https://bbf-asistan.github.io/sinavtex/](https://bbf-asistan.github.io/sinavtex/)  
📦 **GitHub Deposu**: [https://github.com/bbf-asistan/sinavtex](https://github.com/bbf-asistan/sinavtex)

---

## 🌟 Özellikler

- **İTÜ Resmi Sınav Şablonu**:
  - İTÜ logosu / amblemi, Ders Kodu & Adı, Kitapçık Kodu (`[ A ]`, `[ B ]`), Sınav Türü, Dönem, Süre ve Öğretim Üyesi alanları.
  - Öğrenci Bilgi & İmza Kutusu (`Name:`, `ID:`, `Signature:`).
  - Soru sayısına ve puanlarına göre anlık güncellenen dinamik **Puanlama Tablosu** (`\begin{tabular}{|c|c|...}`).
  - Sayfa 2 ve sonrasında kopan sayfaların kaybolmaması için otomatik tekrarlayan öğrenci kimlik çubuğu ve altbilgi (`YZV 201E Data Structures / 2025-2026 Fall / Final Exam - 1/2`).
- **8 Farklı Soru Tipi Desteği**:
  1. **Çerçeveli Kutu (Box)**: PDF şablonundaki gibi istenen yükseklikte (cm) çerçeveli el yazısı cevap alanı.
  2. **Çizgili Alan (Lines)**: Defter çizgili cevap satırları.
  3. **Noktalı Alan (Dotted)**: Noktalı satırlar.
  4. **Kareli Alan (Grid)**: Grafik ve koordinat çizimleri için milimetrik kareli alan.
  5. **Çoktan Seçmeli (MCQ)**: 1 veya 2 sütunlu, otomatik harflendirilen test şıkları.
  6. **Doğru / Yanlış (True/False)**: Önerme tablosu.
  7. **Alt Sorulu (Multipart)**: `(a)`, `(b)`, `(c)` alt soruları ve bağımsız puan/kutu yükseklikleri.
  8. **Kod / Snippet**: Sözdizimi vurgulamalı kod blokları ve çıktı analiz kutusu.
- **Canlı KaTeX Matematik Desteği**:
  - Soru metinlerinde `$E=mc^2$`, `$$\int_0^1 f(x)dx$$`, matrisler ve semboller anında render edilir.
- **Tek Tıkla A/B Kitapçık Üretimi (Randomizer)**:
  - Soruları ve şıkları karıştırarak birden fazla kitapçık versiyonu ve bunların öğretmen çözüm anahtarlarını üretir.
- **Çözüm Anahtarı Modu**:
  - Öğrenci sınav kağıdı ile çözümlü öğretmen cevap anahtarı arasında tek tıkla geçiş.
- **Yazdır / PDF Desteği**:
  - `window.print()` ile doğrudan A4 ebatında piksel piksel kusursuz sınav kağıdı çıktısı / PDF kaydetme.
- **LaTeX (.tex) Dışa Aktarma**:
  - Tek tıkla panoya kopyalama veya Overleaf / TeX Live uyumlu `.tex` dosyası indirme.

---

## 🚀 Hızlı Başlangıç

### 1. Web Stüdyosunu Başlatma

Sunucuyu çalıştırmak için:

```bash
python serve.py
```

Tarayıcınızda açın:
👉 **[http://localhost:8000](http://localhost:8000)**

---

### 2. Komut Satırı (CLI) ile LaTeX Derleme

JSON formatındaki bir sınavı tek komutla compilable `.tex` dosyasına dönüştürün:

```bash
# Öğrenci Sınav Kağıdı Üretme
python -m exam_latex.cli build examples/itu_data_structures.json -o exam.tex

# Çözüm Anahtarlı LaTeX Üretme
python -m exam_latex.cli build examples/itu_data_structures.json -o exam_solutions.tex -s
```

---

### 3. Otomatik A/B Kitapçığı ve Çözüm Anahtarı Üretme

```bash
python -m exam_latex.cli randomize examples/itu_data_structures.json -v "A,B,C,D" -d dist/
```

Bu komut `dist/` klasöründe şu dosyaları oluşturur:
- `itu_data_structures_Version_A.tex` & `..._Version_A_Solutions.tex`
- `itu_data_structures_Version_B.tex` & `..._Version_B_Solutions.tex`
- `itu_data_structures_Version_C.tex` & `..._Version_C_Solutions.tex`
- `itu_data_structures_Version_D.tex` & `..._Version_D_Solutions.tex`

---

## 🧪 Birim Testleri Çalıştırma

```bash
python3 -m unittest discover -s tests
```

---

## 📂 Proje Yapısı

```
├── exam_latex/
│   ├── __init__.py
│   ├── models.py        # Veri modelleri (Exam, Question, Metadata)
│   ├── generator.py     # İTÜ şablonlu LaTeX kod üretim motoru
│   ├── randomizer.py    # Kitapçık varyasyonları & karıştırıcı
│   ├── cli.py           # Komut satırı arayüzü (build, randomize)
│   └── server.py        # REST API & HTTP sunucusu
├── web/
│   ├── index.html       # 3 sütunlu interaktif stüdyo
│   ├── css/style.css    # Modern UI & A4 print CSS kuralları
│   ├── js/
│   │   ├── app.js             # Reaktif arayüz ve KaTeX render mantığı
│   │   ├── latex-generator.js # İstemci tarafı anlık LaTeX üretici
│   │   └── presets.js         # İTÜ hazır örnek ders şablonları
│   └── assets/itu_logo.svg    # İTÜ amblemi
├── examples/
│   ├── itu_data_structures.json
│   └── itu_data_structures.tex
├── tests/
│   ├── test_models.py
│   └── test_generator.py
├── serve.py             # Kolay başlatıcı script
└── README.md
```
