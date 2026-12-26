// null = source does not confirm this nutrient. Never substitute zero.
import { extendCatalog } from './labels/index.js';
const base = [
  {
    "id": 1,
    "name": "Protein Sade Süt 1 L",
    "brand": "Pınar",
    "category": "Süt Ürünleri",
    "calories": 43,
    "protein": 5.2,
    "carbs": 4.9,
    "sugar": 4.9,
    "fat": 0.3,
    "serving": "100 ml",
    "packageSize": 1000,
    "image": "/images/products/pinar-protein-sut.webp",
    "accent": "from-emerald-50 to-lime-100",
    "description": "Günlük protein hedefini destekleyen, pratik ve yüksek proteinli süt.",
    "ingredients": [
      "%0,3 yağlı süt",
      "Süt proteini",
      "Laktaz enzimi"
    ],
    "allergenInfo": {
      "contains": [
        "Süt"
      ],
      "mayContain": null,
      "status": "ingredient-derived"
    },
    "ingredientSource": {
      "label": "CarrefourSA ürün etiketi bilgisi",
      "url": "https://www.carrefoursa.com/pinar-protein-sut-1-l-p-30495708",
      "checkedAt": "2026-09-28"
    },
    "nutritionSource": {
      "label": "Üretici / satıcı besin etiketi",
      "url": "https://www.pinarprotein.com/bir-litre-pinar-protein-sade-sut",
      "checkedAt": "2026-11-07"
    },
    "nutritionKind": "drink"
  },
  {
    "id": 2,
    "name": "Yulaf Ezmesi",
    "brand": "Eti Lifalif",
    "category": "Kahvaltılık",
    "calories": 360,
    "protein": 14,
    "carbs": 53,
    "sugar": 1.3,
    "fat": 7.5,
    "serving": "100 g",
    "packageSize": 500,
    "image": "/images/products/eti-lifalif-yulaf-ezmesi.jpg",
    "accent": "from-amber-50 to-orange-100",
    "description": "Lif ve kompleks karbonhidrat içeren yulaf ezmesi. Kahvaltı ve ara öğünlerde kullanıma uygun.",
    "ingredients": [
      "Yulaf ezmesi"
    ],
    "allergenInfo": {
      "contains": [
        "Gluten içeren tahıl (yulaf)"
      ],
      "mayContain": null,
      "status": "listed"
    },
    "ingredientSource": {
      "label": "ETİ Lifalif ürün sayfası",
      "url": "https://www.ozdilekteyim.com/market/eti-lifalif-yulaf-ezmesi-500-g",
      "checkedAt": "2026-09-28"
    },
    "nutritionSource": {
      "label": "Üretici / satıcı besin etiketi",
      "url": "https://www.ozdilekteyim.com/market/eti-lifalif-yulaf-ezmesi-500-g",
      "checkedAt": "2026-11-07"
    }
  },
  {
    "id": 3,
    "name": "Kakaolu Yüksek Protein Bar",
    "brand": "Züber",
    "category": "Atıştırmalık",
    "calories": 358,
    "protein": 33,
    "carbs": 38,
    "sugar": 28,
    "fat": 6.8,
    "serving": "100 g",
    "packageSize": 45,
    "image": "/images/products/zuber-protein-bar.png",
    "accent": "from-rose-50 to-orange-100",
    "description": "Antrenman öncesi veya gün içinde tercih edilebilecek protein ağırlıklı atıştırmalık.",
    "ingredients": [
      "Süt proteini konsantresi",
      "Hurma",
      "Hurma özü",
      "Kakao kitlesi (%14) (kakao tozu, kakao yağı)",
      "Peynir altı suyu proteini konsantresi",
      "Kakao çekirdeği (%2)",
      "Hindiba kökü lifi"
    ],
    "allergenInfo": {
      "contains": [
        "Süt"
      ],
      "mayContain": [
        "Fındık",
        "Badem",
        "Antep fıstığı",
        "Yer fıstığı",
        "Kaju"
      ],
      "status": "listed"
    },
    "ingredientSource": {
      "label": "Tazedirekt ürün etiketi bilgisi",
      "url": "https://www.tazedirekt.com/kakaolu-high-protein-bar-seker-ilavesiz-45-g-p-6ddce9",
      "checkedAt": "2026-09-28"
    },
    "nutritionSource": {
      "label": "Üretici / satıcı besin etiketi",
      "url": "https://www.ozelbeslenme.com/products/zuber-kakaolu-yuksek-protein-bar-45g",
      "checkedAt": "2026-11-07"
    }
  },
  {
    "id": 4,
    "name": "Süzme Yoğurt",
    "brand": "İçim",
    "category": "Süt Ürünleri",
    "calories": 109,
    "protein": 8,
    "carbs": 5.7,
    "sugar": 5.7,
    "fat": 6,
    "serving": "100 g",
    "image": "/images/products/icim-suzme-yogurt.jpg",
    "accent": "from-sky-50 to-blue-100",
    "description": "Kremsi dokulu, protein kaynağı süzme yoğurt. Tatlı ve tuzlu tariflerle uyumludur.",
    "ingredients": [
      "Pastörize inek sütü",
      "Yoğurt kültürü"
    ],
    "allergenInfo": {
      "contains": [
        "Süt"
      ],
      "mayContain": null,
      "status": "ingredient-derived"
    },
    "ingredientSource": {
      "label": "İçim resmi ürün sayfası",
      "url": "https://www.icim.com.tr/urunler/yogurt/suzme-yogurt/",
      "checkedAt": "2026-12-04"
    },
    "nutritionSource": {
      "label": "Üretici / satıcı besin etiketi",
      "url": "https://www.icim.com.tr/urunler/yogurt/suzme-yogurt/",
      "checkedAt": "2026-12-04"
    },
    "saturatedFat": 3.9,
    "salt": 0.3
  },
  {
    "id": 5,
    "name": "Almond Original Badem İçeceği",
    "brand": "Alpro",
    "category": "İçecekler",
    "calories": 25,
    "protein": 0.5,
    "carbs": 3,
    "sugar": 3,
    "fat": 1.1,
    "serving": "100 ml",
    "packageSize": 250,
    "image": "/images/products/alpro-badem-icecegi.png",
    "accent": "from-violet-50 to-purple-100",
    "description": "Bitkisel içecek alternatifi; kahve, smoothie ve kahvaltılarda kullanılabilir.",
    "ingredients": [
      "Su",
      "Şeker",
      "Badem (%2,3)",
      "Trikalsiyum fosfat",
      "Deniz tuzu",
      "Stabilizörler (keçiboynuzu gamı, jellan gam)",
      "Emülgatör (ayçiçeği lesitinleri)",
      "Vitaminler (B2, B12, E, D)"
    ],
    "allergenInfo": {
      "contains": [
        "Badem"
      ],
      "mayContain": [
        "Sert kabuklu yemişler (yer fıstığı hariç)"
      ],
      "status": "listed"
    },
    "ingredientSource": {
      "label": "Alpro Türkiye ürün sayfası",
      "url": "https://www.alpro.com/tr/urunler/icecekler/almond-original-250ml",
      "checkedAt": "2026-12-04"
    },
    "nutritionSource": {
      "label": "Üretici / satıcı besin etiketi",
      "url": "https://www.alpro.com/tr/urunler/icecekler/almond-original-250ml",
      "checkedAt": "2026-12-04"
    },
    "saturatedFat": 0.1,
    "fiber": 0.2,
    "salt": 0.14,
    "nutritionKind": "drink"
  },
  {
    "id": 6,
    "name": "%100 Fıstık Ezmesi",
    "brand": "Fellas",
    "category": "Atıştırmalık",
    "calories": 638,
    "protein": 25.5,
    "carbs": 7.6,
    "sugar": 4,
    "fat": 54.2,
    "serving": "100 g",
    "image": "/images/products/fellas-fistik-ezmesi.jpg",
    "accent": "from-yellow-50 to-amber-100",
    "description": "Yer fıstığından üretilen, protein ve sağlıklı yağ içeren yoğun kıvamlı ezme.",
    "ingredients": [
      "%100 kavrulmuş yer fıstığı"
    ],
    "allergenInfo": {
      "contains": [
        "Yer fıstığı"
      ],
      "mayContain": [
        "Antep fıstığı",
        "Fındık",
        "Ceviz",
        "Badem",
        "Kaju",
        "Gluten",
        "Susam"
      ],
      "status": "label-confirmed"
    },
    "ingredientSource": {
      "label": "Fellas resmi ürün sayfası",
      "url": "https://fellasfoods.com.tr/products/fellas-100-fistik-ezmesi",
      "checkedAt": "2026-11-22"
    },
    "saturatedFat": 7.6,
    "fiber": 8.9,
    "salt": 0,
    "packageSize": 300,
    "nutritionSource": {
      "label": "Fellas resmi 2026 ürün kataloğu · %100 Yer Fıstığı Ezmesi (300 g)",
      "url": "https://cdn.shopify.com/s/files/1/0681/8765/2266/files/Fellas_Urun_Katalogu_2026_web_5f935679-422f-4e76-99ed-27f6b1fb9ce0.pdf?v=1773657737",
      "checkedAt": "2026-11-22"
    }
  },
  {
    "id": 7,
    "name": "Lor Peyniri",
    "brand": "Teksüt",
    "category": "Süt Ürünleri",
    "calories": 81,
    "protein": 15.3,
    "carbs": 2.7,
    "sugar": 1.9,
    "fat": 1,
    "serving": "100 g",
    "packageSize": 500,
    "image": "/images/products/teksut-lor-peyniri.jpg",
    "accent": "from-lime-50 to-green-100",
    "description": "Protein oranı yüksek, hafif yapılı lor peyniri. Kahvaltıda veya tariflerde kullanılabilir.",
    "ingredients": [
      "Pastörize peynir altı suyu",
      "Tuz",
      "Koruyucu (potasyum sorbat)"
    ],
    "allergenInfo": {
      "contains": [
        "Süt (peynir altı suyu)"
      ],
      "mayContain": null,
      "status": "ingredient-derived"
    },
    "ingredientSource": {
      "label": "Teksüt resmi ürün sayfası",
      "url": "https://teksut.com/urunlerimiz/500-g-teksut-yagsiz-lor-peyniri/",
      "checkedAt": "2026-09-28"
    },
    "nutritionSource": {
      "label": "Üretici / satıcı besin etiketi",
      "url": "https://teksut.com/urunlerimiz/500-g-teksut-yagsiz-lor-peyniri/",
      "checkedAt": "2026-11-07"
    }
  },
  {
    "id": 8,
    "name": "4 Tahıllı Granola",
    "brand": "Eti Lifalif",
    "category": "Kahvaltılık",
    "calories": null,
    "protein": 8.6,
    "carbs": 56,
    "sugar": 13,
    "fat": 17,
    "serving": "100 g",
    "packageSize": 200,
    "image": "/images/products/eti-lifalif-granola.png",
    "accent": "from-orange-50 to-yellow-100",
    "description": "Yulaf ve tahıllardan hazırlanan çıtır granola. Yoğurt ve meyveyle servis edilebilir.",
    "ingredients": [
      "Yulaf ezmesi (%30)",
      "Buğday ezmesi (%16)",
      "Bitkisel yağlar (ayçiçek, zeytinyağı)",
      "Elma suyu konsantresi (%10)",
      "Arpa ezmesi (%9)",
      "Çavdar ezmesi (%9)",
      "Hurma pekmezi (%9)",
      "Tam buğday gevreği (%5)",
      "Tereyağı",
      "Tuz"
    ],
    "allergenInfo": {
      "contains": [
        "Gluten içeren tahıllar",
        "Süt"
      ],
      "mayContain": [
        "Badem",
        "Fındık",
        "Yer fıstığı"
      ],
      "status": "listed"
    },
    "ingredientSource": {
      "label": "Macrocenter ürün etiketi bilgisi",
      "url": "https://www.macrocenter.com.tr/eti-lifalif-4-tahilli-granola-200-g-p-4dab33",
      "checkedAt": "2026-09-28"
    },
    "nutritionSource": {
      "label": "Üretici / satıcı besin etiketi",
      "url": "https://www.macrocenter.com.tr/eti-lifalif-4-tahilli-granola-200-g-p-4dab33",
      "checkedAt": "2026-11-07"
    },
    "nutritionNote": "Kaynakta kJ/kcal başlıkları çelişiyor; kalori değeri doğrulanana kadar gösterilmez."
  },
  {
    "id": 9,
    "name": "Zeytinyağlı Ton Balığı",
    "brand": "Dardanel",
    "category": "Protein Kaynakları",
    "calories": 212,
    "protein": 23.5,
    "carbs": 0.1,
    "sugar": 0,
    "fat": 12.4,
    "serving": "100 g",
    "image": "/images/products/dardanel-ton-baligi.png",
    "accent": "from-cyan-50 to-teal-100",
    "description": "Pratik öğünlerde kullanılabilen, protein bakımından zengin ton balığı.",
    "ingredients": [
      "Ton balığı",
      "Zeytinyağı",
      "Tuz"
    ],
    "allergenInfo": {
      "contains": [
        "Balık (ton balığı)"
      ],
      "mayContain": null,
      "status": "ingredient-derived"
    },
    "ingredientSource": {
      "label": "Dardanel resmi ürün sayfası",
      "url": "https://www.dardanel.com.tr/EN/2-lezzetlerimiz/159-ton-baligi/180-zeytinyagli-ton/",
      "checkedAt": "2026-09-28"
    },
    "nutritionSource": {
      "label": "Üretici / satıcı besin etiketi",
      "url": "https://www.dardanel.com.tr/EN/2-lezzetlerimiz/159-ton-baligi/180-zeytinyagli-ton/",
      "checkedAt": "2026-11-07"
    }
  },
  {
    "id": 10,
    "name": "Big Whey Classic Bisküvi Aromalı Protein Tozu",
    "brand": "Bigjoy",
    "category": "Protein Kaynakları",
    "calories": 375.76,
    "protein": 72.73,
    "carbs": 8.79,
    "sugar": 5.76,
    "fat": 5.45,
    "serving": "100 g",
    "packageSize": 990,
    "image": "/images/products/bigjoy-protein-tozu.png",
    "accent": "from-indigo-50 to-blue-100",
    "description": "Protein alımını desteklemek için hazırlanmış toz takviye. Ürün etiketindeki kullanım önerilerini izleyin.",
    "ingredients": [
      "Peynir altı suyu protein konsantresi",
      "Bisküvi aroma vericisi",
      "Tatlandırıcı (sukraloz)",
      "Topaklanmayı önleyici (silikon dioksit)",
      "Enzim karışımı (proteaz, papain)"
    ],
    "allergenInfo": {
      "contains": [
        "Süt"
      ],
      "mayContain": null,
      "status": "ingredient-derived"
    },
    "ingredientSource": {
      "label": "Özel Beslenme ürün etiketi bilgisi",
      "url": "https://www.ozelbeslenme.com/products/bi%CC%87gjoy-bigwhey-whey-protein-classic-biskuvi-990g",
      "checkedAt": "2026-09-28"
    },
    "nutritionSource": {
      "label": "Üretici / satıcı besin etiketi (33 g → 100 g)",
      "url": "https://www.ozelbeslenme.com/products/bi%CC%87gjoy-bigwhey-whey-protein-classic-biskuvi-990g",
      "checkedAt": "2026-11-07"
    }
  },
  {
    "id": 11,
    "name": "Sade Kefir",
    "brand": "Altınkılıç",
    "category": "İçecekler",
    "calories": 63,
    "protein": 3.3,
    "carbs": 5.2,
    "sugar": null,
    "fat": 3.2,
    "serving": "100 g",
    "packageSize": 1000,
    "image": "/images/products/altinkilic-kefir.jpg",
    "accent": "from-pink-50 to-rose-100",
    "description": "Fermente süt içeceği; soğuk olarak tek başına veya öğün yanında tüketilebilir.",
    "ingredients": [
      "Pastörize inek sütü",
      "Kefir mayası",
      "Kefir kültürü"
    ],
    "allergenInfo": {
      "contains": [
        "Süt"
      ],
      "mayContain": null,
      "status": "ingredient-derived"
    },
    "ingredientSource": {
      "label": "Altınkılıç resmi ürün sayfası",
      "url": "https://altinkilic.com/urunler/kefir-sade-1000-ml/",
      "checkedAt": "2026-09-28"
    },
    "nutritionSource": {
      "label": "Üretici / satıcı besin etiketi",
      "url": "https://www.a101.com.tr/kapida/su-icecek/altinkilic-sade-kefir-1-l_p-12000353",
      "checkedAt": "2026-11-07"
    },
    "nutritionKind": "drink"
  },
  {
    "id": 12,
    "name": "Noutos Ege Baharatlı Nohut Cipsi",
    "brand": "Züber",
    "category": "Atıştırmalık",
    "calories": 451,
    "protein": 16,
    "carbs": 53,
    "sugar": 7.9,
    "fat": 18,
    "serving": "100 g",
    "packageSize": 55,
    "image": "/images/products/zuber-nohut-cipsi.jpg",
    "accent": "from-red-50 to-orange-100",
    "description": "Nohut bazlı çıtır atıştırmalık; porsiyon ve besin değerleri için ambalaj bilgisini kontrol edin.",
    "ingredients": [
      "Nohut unu (%59)",
      "Pirinç unu",
      "Pirinç irmiği",
      "Ayçiçek yağı",
      "Ege baharatlı çeşni (%7) (kekik, domates, siyah zeytin, sarımsak, maydanoz)",
      "Zeytinyağı",
      "Tuz"
    ],
    "allergenInfo": {
      "contains": [
        "Nohut (baklagil)"
      ],
      "mayContain": null,
      "status": "ingredient-derived"
    },
    "ingredientSource": {
      "label": "Züber resmi ürün sayfası",
      "url": "https://www.zuber.com/collections/cipsler/products/zuber-noutos-nohut-cipsi-ege-baharatli-55-gr-x-15-adet",
      "checkedAt": "2026-12-04"
    },
    "nutritionSource": {
      "label": "Züber resmî besin tablosu · 100 g satıcı etiketiyle karşılaştırıldı",
      "url": "https://www.zuber.com/collections/cipsler/products/zuber-noutos-nohut-cipsi-ege-baharatli-55-gr-x-15-adet",
      "checkedAt": "2026-12-04"
    },
    "saturatedFat": 2.8,
    "fiber": 7.2,
    "salt": 1.51,
    "processingInfo": {
      "method": "baked",
      "temperatureC": null,
      "source": {
        "label": "Züber üretici sayfası · fırınlama beyanı",
        "url": "https://www.zuber.com/collections/cipsler/products/zuber-noutos-nohut-cipsi-ege-baharatli-55-gr-x-15-adet",
        "checkedAt": "2026-12-04"
      }
    },
    "nutritionNote": "Besin tablosu üretici sayfasından, 100 g referansı Özel Beslenme satıcı etiketiyle karşılaştırıldı. İçerikte üreticinin güncel listesi esas alındı; satıcı listesindeki reçete farklı olabilir. Güncel ambalajı kontrol edin."
  },
  {
    "id": 13,
    "name": "Nacho Peynirli Mısır Cipsi",
    "brand": "Doritos",
    "category": "Atıştırmalık",
    "calories": 503,
    "protein": 7.2,
    "carbs": 57,
    "sugar": 1.8,
    "fat": 26,
    "saturatedFat": 2.3,
    "transFat": 0,
    "fiber": 3.7,
    "salt": 1.1,
    "serving": "100 g",
    "image": "/images/products/doritos-nacho.jpg",
    "imageAlt": "Doritos Nacho ürün ambalajı",
    "accent": "from-orange-50 to-amber-100",
    "description": "Doritos Nacho peynirli çeşidinin etiket bilgileriyle incelenebilen örnek ürün.",
    "ingredients": [
      "Mısır",
      "Kanola yağı",
      "Peynirli çeşni [peyniraltı suyu tozu (süt türevi içerir), buğday unu (gluten içerir), tuz, peynir tozu %0,7 (süt türevi içerir), domates tozu, aroma vericiler (süt türevi içerir), soğan tozu, yayık altı suyu tozu (süt türevi içerir), potasyum klorür, aroma arttırıcı (monosodyum glutamat), sarımsak tozu, süt proteini, dekstroz, asitlik düzenleyiciler (laktik asit, sitrik asit), renklendiriciler (paprika ekstraktı, anatto biksin, sade karamel), baharat, şeker, yağsız süt tozu]",
      "Antioksidanlar (tokoferolce zengin ekstrakt, askorbik asit, biberiye ekstraktları, sitrik asit)"
    ],
    "allergenInfo": {
      "contains": [
        "Süt ve süt ürünleri",
        "Buğday (gluten)"
      ],
      "mayContain": null,
      "status": "manufacturer-label"
    },
    "ingredientSource": {
      "label": "Doritos Türkiye resmî Nacho ürün sayfası",
      "url": "https://www.doritos.com.tr/urunler/nacho",
      "checkedAt": "2026-12-04"
    },
    "nutritionSource": {
      "label": "Doritos Türkiye resmî Nacho ürün sayfası",
      "url": "https://www.doritos.com.tr/urunler/nacho",
      "checkedAt": "2026-12-04"
    },
    "nutritionNote": "Üretici trans yağı 0 g olarak bildiriyor; dipnotu toplam yağın 100 g’ında 1 g’dan az olduğunu belirtiyor. Bu yuvarlanmış beyan mutlak yokluk anlamına gelmez."
  },
  {
    "id": 14,
    "name": "Granola Karışık Meyveli",
    "brand": "Kellogg's",
    "category": "Kahvaltılık",
    "calories": 473,
    "protein": 8.3,
    "carbs": 62,
    "sugar": 25,
    "fat": 20,
    "saturatedFat": 11,
    "fiber": 5.7,
    "salt": 0.7,
    "serving": "100 g",
    "packageSize": 60,
    "image": "/images/products/kelloggs-granola-karisik-meyveli.jpg",
    "accent": "from-amber-50 to-orange-100",
    "description": "Yulaf ve kurutulmuş meyve içeren çıtır kahvaltılık granola.",
    "ingredients": [
      "Yulaf ezmesi (%45)",
      "Kurutulmuş meyve karışımı (%20) (üzüm, hindistan cevizi, muz, turna yemişi, elma)",
      "Şeker",
      "Bitkisel yağ (palm)",
      "Buğday patlağı",
      "Buğday unu",
      "Hindistan cevizi tozu",
      "Pekmez",
      "Tuz",
      "Malt ekstraktı (arpa)",
      "Antioksidanlar (alfa tokoferol, askorbil palmitat)",
      "Tarçın"
    ],
    "allergenInfo": {
      "contains": [
        "Gluten",
        "Soya",
        "Kükürt dioksit"
      ],
      "mayContain": [
        "Yumurta",
        "Badem",
        "Fındık",
        "Süt",
        "Antep fıstığı"
      ],
      "status": "retailer-label"
    },
    "ingredientSource": {
      "label": "Migros ürün etiketi bilgisi",
      "url": "https://www.migros.com.tr/kelloggs-granola-karisik-meyveli-60-g-p-4dcf21",
      "checkedAt": "2026-09-28"
    },
    "nutritionSource": {
      "label": "Migros ürün etiketi bilgisi",
      "url": "https://www.migros.com.tr/kelloggs-granola-karisik-meyveli-60-g-p-4dcf21",
      "checkedAt": "2026-09-28"
    }
  },
  {
    "id": 15,
    "name": "Fit Protein Kakaolu Süt",
    "brand": "İçim",
    "category": "İçecekler",
    "calories": 47,
    "protein": 6.5,
    "carbs": 5,
    "sugar": null,
    "fat": 0.1,
    "serving": "100 ml",
    "image": "/images/products/icim-fit-kakaolu-protein-sut.webp",
    "accent": "from-sky-50 to-blue-100",
    "description": "Kakao aromalı, yüksek proteinli yağsız süt içeceği.",
    "ingredients": [
      "Süt proteini",
      "Yağsız inek sütü",
      "Kakao (%0,9)",
      "Stabilizörler (selüloz, selüloz gamı)",
      "Aroma verici",
      "Laktaz enzimi"
    ],
    "allergenInfo": {
      "contains": [
        "Süt"
      ],
      "mayContain": null,
      "status": "manufacturer-label"
    },
    "ingredientSource": {
      "label": "İçim resmi ürün sayfası",
      "url": "https://www.icim.com.tr/urunler/sut/protein-sutu/",
      "checkedAt": "2026-09-28"
    },
    "nutritionSource": {
      "label": "İçim resmi ürün sayfası",
      "url": "https://www.icim.com.tr/urunler/sut/protein-sutu/",
      "checkedAt": "2026-09-28"
    },
    "nutritionKind": "drink"
  },
  {
    "id": 16,
    "name": "Beef & Whey Çikolata Protein Tozu",
    "brand": "Bigjoy",
    "category": "Protein Kaynakları",
    "calories": 368.75,
    "protein": 75,
    "carbs": 7.8125,
    "sugar": 4.375,
    "fat": 3.4375,
    "serving": "100 g",
    "packageSize": 1088,
    "image": "/images/products/bigjoy-beef-whey.webp",
    "accent": "from-indigo-50 to-blue-100",
    "description": "Peynir altı suyu ve hidrolize sığır proteini içeren çikolata aromalı toz ürün.",
    "ingredients": [
      "Peynir altı suyu protein konsantresi",
      "Hidrolize sığır proteini",
      "Kakao tozu",
      "Çikolata aroma vericisi",
      "Kıvam arttırıcı (guar gam)",
      "Tatlandırıcı (sukraloz)",
      "Topaklanmayı önleyici (silikon dioksit)"
    ],
    "allergenInfo": {
      "contains": [
        "Süt"
      ],
      "mayContain": [
        "Soya",
        "Yumurta",
        "Kereviz",
        "Gluten içeren tahıllar",
        "Hardal"
      ],
      "status": "manufacturer-label"
    },
    "ingredientSource": {
      "label": "Bigjoy resmi ürün sayfası",
      "url": "https://www.bigjoy.com.tr/beef-whey-protein-1088g",
      "checkedAt": "2026-09-28"
    },
    "nutritionSource": {
      "label": "Bigjoy resmi ürün sayfası (32 g etiketi 100 g'a çevrildi)",
      "url": "https://www.bigjoy.com.tr/beef-whey-protein-1088g",
      "checkedAt": "2026-09-28"
    }
  },
  {
    "id": 17,
    "name": "Fındık Ezmeli Hi Protein Bar",
    "brand": "Züber",
    "category": "Atıştırmalık",
    "calories": 407,
    "protein": 34,
    "carbs": 30,
    "sugar": 20,
    "fat": 16,
    "saturatedFat": 2.6,
    "fiber": 7.2,
    "salt": 0.07,
    "serving": "100 g",
    "packageSize": 45,
    "image": "/images/products/zuber-findikli-protein-bar.jpg",
    "accent": "from-amber-50 to-orange-100",
    "description": "Hurma, fındık ve süt proteini içeren fındık ezmeli protein bar.",
    "ingredients": [
      "Fındık (%20)",
      "Hurma",
      "Süt proteini konsantresi",
      "Hurma suyu konsantresi",
      "Peynir altı suyu proteini konsantresi",
      "Hindiba kökü lifi"
    ],
    "allergenInfo": {
      "contains": [
        "Fındık",
        "Süt"
      ],
      "mayContain": null,
      "status": "manufacturer-label"
    },
    "ingredientSource": {
      "label": "Züber resmi ürün sayfası",
      "url": "https://www.zuber.com/products/zuber-findikli-hi-protein-bar-45gr",
      "checkedAt": "2026-09-28"
    },
    "nutritionSource": {
      "label": "Züber resmi ürün sayfası",
      "url": "https://www.zuber.com/products/zuber-findikli-hi-protein-bar-45gr",
      "checkedAt": "2026-09-28"
    }
  },
  {
    "id": 18,
    "name": "Yüksek Protein Bar Hindistan Cevizli ve Kakaolu",
    "brand": "Fellas",
    "category": "Atıştırmalık",
    "calories": 353,
    "protein": 33,
    "carbs": 38,
    "sugar": 22,
    "fat": 6.1,
    "saturatedFat": 3.8,
    "fiber": 6.6,
    "salt": 0.21,
    "serving": "100 g",
    "packageSize": 45,
    "image": "/images/products/fellas-yuksek-protein-bar-hindistan-cevizi-kakao.jpg",
    "accent": "from-rose-50 to-orange-100",
    "description": "Hindistan cevizi ve kakao içeren, süt ve bitkisel proteinli bar.",
    "ingredients": [
      "Hurma",
      "Hurma suyu",
      "Süt proteinleri konsantresi",
      "Kakao kitlesi (%8)",
      "Peynir altı suyu proteini konsantresi",
      "Bitkisel protein tozu (pirinç, bezelye)",
      "Kakao tozu (%3)",
      "Hindistan cevizi rendesi (%2)",
      "Kakao yağı",
      "Hindiba kökü lifi (inülin)",
      "Doğal aroma verici"
    ],
    "allergenInfo": {
      "contains": [
        "Süt"
      ],
      "mayContain": [
        "Fındık",
        "Yer fıstığı",
        "Badem",
        "Antep fıstığı",
        "Diğer kabuklu yemişler"
      ],
      "status": "manufacturer-label"
    },
    "ingredientSource": {
      "label": "Fellas resmi ürün sayfası",
      "url": "https://www.fellasfoods.com.tr/products/yuksek-protein-bar-hindistan-cevizli-ve-kakaolu-45g-x-12-adet",
      "checkedAt": "2026-09-28"
    },
    "nutritionSource": {
      "label": "Fellas resmi ürün sayfası (45 g etiketi 100 g'a çevrildi)",
      "url": "https://www.fellasfoods.com.tr/products/yuksek-protein-bar-hindistan-cevizli-ve-kakaolu-45g-x-12-adet",
      "checkedAt": "2026-09-28"
    }
  },
  {
    "id": 19,
    "name": "Classic High Protein Bar Brownie",
    "brand": "Bigjoy",
    "category": "Atıştırmalık",
    "calories": 362.22,
    "protein": 28,
    "carbs": 43.11,
    "sugar": 2,
    "fat": 15.11,
    "saturatedFat": 14,
    "fiber": 1.56,
    "salt": 0.31,
    "serving": "100 g",
    "packageSize": 45,
    "image": "/images/products/bigjoy-classic-protein-bar.webp",
    "accent": "from-stone-50 to-amber-100",
    "description": "Süt proteini ve peynir altı suyu içeren, maltitol ile tatlandırılmış brownie bar.",
    "ingredients": [
      "Tatlandırıcı (maltitol şurubu)",
      "Protein karışımı (%30) (süt proteini, peynir altı suyu protein konsantresi)",
      "Kakao-süt kaplaması (%20)",
      "Maltitol",
      "Tam hidrojenize palm yağı",
      "Yağı azaltılmış kakao tozu",
      "Peynir altı suyu tozu",
      "Yağsız süt tozu",
      "Emülgatör (ayçiçeği lesitini)",
      "Hindistan cevizi yağı",
      "Sorbitol",
      "Nem verici (gliserol)",
      "Kakao nibleri",
      "Brownie aroma vericisi",
      "Tuz"
    ],
    "allergenInfo": {
      "contains": [
        "Süt"
      ],
      "mayContain": [
        "Gluten",
        "Soya",
        "Yer fıstığı",
        "Kabuklu yemişler"
      ],
      "status": "manufacturer-label"
    },
    "ingredientSource": {
      "label": "Bigjoy resmi ürün sayfası",
      "url": "https://www.bigjoy.com.tr/classic-high-protein-bar-45g-x-16-adet",
      "checkedAt": "2026-09-28"
    },
    "nutritionSource": {
      "label": "Bigjoy resmi ürün sayfası (45 g etiketi 100 g'a çevrildi)",
      "url": "https://www.bigjoy.com.tr/classic-high-protein-bar-45g-x-16-adet",
      "checkedAt": "2026-09-28"
    }
  },
  {
    "id": 20,
    "name": "Piliç Bonfile Göğüs",
    "brand": "Banvit",
    "category": "Et & Tavuk",
    "calories": 105,
    "protein": 22.4,
    "carbs": 0,
    "sugar": 0,
    "fat": 1.7,
    "saturatedFat": 0.5,
    "salt": 0,
    "serving": "100 g",
    "packageSize": 750,
    "image": "/images/products/banvit-pilic-bonfile.jpg",
    "imageAlt": "Banvit Piliç Bonfile Göğüs 750 g ürün ambalajı",
    "accent": "from-rose-50 to-orange-100",
    "description": "Derisi ve kemiği alınmış piliç göğüs eti. Çiğ ürünü iyice pişirerek tüket; ambalajdaki saklama ve hazırlama talimatlarını izle.",
    "ingredients": [
      "Piliç göğüs eti (derisiz ve kemiksiz)"
    ],
    "allergenInfo": {
      "contains": [],
      "mayContain": null,
      "status": "retailer-label"
    },
    "ingredientSource": {
      "label": "Migros ürün etiketi bilgisi",
      "url": "https://www.migros.com.tr/banvit-pilic-bonfile-gogus-750-g-p-c6a99c",
      "checkedAt": "2026-10-02"
    },
    "nutritionSource": {
      "label": "Migros ürün etiketi bilgisi (100 g)",
      "url": "https://www.migros.com.tr/banvit-pilic-bonfile-gogus-750-g-p-c6a99c",
      "checkedAt": "2026-10-02"
    }
  },
  {
    "id": 21,
    "name": "Göğüs Bonfile",
    "brand": "Şenpiliç",
    "category": "Et & Tavuk",
    "calories": 108.12,
    "protein": 22.62,
    "carbs": null,
    "sugar": null,
    "fat": 1.96,
    "saturatedFat": 0.68,
    "salt": null,
    "serving": "100 g",
    "image": "/images/products/senpilic-gogus-bonfile.webp",
    "imageAlt": "Şenpiliç Göğüs Bonfile ürün ambalajı",
    "accent": "from-amber-50 to-orange-100",
    "description": "Kemiksiz piliç göğüs bonfile. Üretici, pişirme sırasında ürün merkez sıcaklığının 72°C'ye ulaşmasını öneriyor.",
    "ingredients": [
      "Piliç göğüs eti"
    ],
    "allergenInfo": {
      "contains": [],
      "mayContain": null,
      "status": "manufacturer-product-page"
    },
    "ingredientSource": {
      "label": "Şenpiliç resmî ürün sayfası",
      "url": "https://www.senpilic.com.tr/urun/gogus-bonfile/",
      "checkedAt": "2026-10-02"
    },
    "nutritionSource": {
      "label": "Şenpiliç resmî besin değerleri (100 g)",
      "url": "https://www.senpilic.com.tr/urun/gogus-bonfile/",
      "checkedAt": "2026-10-02"
    }
  },
  {
    "id": 22,
    "name": "Yuvarlak Dilimli Dana Kavurma 100 g",
    "brand": "Apikoğlu",
    "category": "Et & Tavuk",
    "calories": 338,
    "protein": 24,
    "carbs": 2,
    "sugar": 0,
    "fat": 26,
    "saturatedFat": 14,
    "salt": 2.2,
    "serving": "100 g",
    "packageSize": 100,
    "image": "/images/products/apikoglu-dana-kavurma-100g.jpg",
    "imageAlt": "Apikoğlu Dana Kavurma 100 g ürün ambalajı",
    "accent": "from-red-50 to-amber-100",
    "description": "Dana etinden geleneksel yöntemle pişirilmiş, dilimli ve tüketime hazır kavurma.",
    "ingredients": [
      "Dana eti",
      "Dana yağı",
      "Tuz"
    ],
    "allergenInfo": {
      "contains": [],
      "mayContain": null,
      "status": "manufacturer-product-page"
    },
    "ingredientSource": {
      "label": "Apikoğlu resmî ürün sayfası",
      "url": "https://www.apikoglu.com.tr/yuvarlak-dilimli-dana-kavurma-100-gr",
      "checkedAt": "2026-12-04"
    },
    "nutritionSource": {
      "label": "Apikoğlu resmî ürün sayfası (100 g)",
      "url": "https://www.apikoglu.com.tr/yuvarlak-dilimli-dana-kavurma-100-gr",
      "checkedAt": "2026-12-04"
    }
  },
  {
    "id": 23,
    "name": "Dana Kavurma",
    "brand": "Namet",
    "category": "Et & Tavuk",
    "calories": 358,
    "protein": 22,
    "carbs": 0,
    "sugar": 0,
    "fat": 30,
    "saturatedFat": 17,
    "salt": 2.2,
    "serving": "100 g",
    "image": "/images/products/namet-dana-kavurma.png",
    "imageAlt": "Namet Dana Kavurma ürün ambalajı",
    "accent": "from-orange-50 to-red-100",
    "description": "Dana eti, dana yağı ve tuzla hazırlanan, tüketime hazır kavurma.",
    "ingredients": [
      "Dana eti",
      "Dana yağı",
      "Tuz"
    ],
    "allergenInfo": {
      "contains": [],
      "mayContain": null,
      "status": "retailer-label"
    },
    "ingredientSource": {
      "label": "Migros ürün etiketi bilgisi",
      "url": "https://www.migros.com.tr/namet-dana-kavurma-kg-p-dbbbf6",
      "checkedAt": "2026-10-02"
    },
    "nutritionSource": {
      "label": "Migros ürün etiketi bilgisi (100 g)",
      "url": "https://www.migros.com.tr/namet-dana-kavurma-kg-p-dbbbf6",
      "checkedAt": "2026-10-02"
    }
  },
  {
    "id": 24,
    "name": "Şekersiz Badem İçeceği 1 L",
    "brand": "Alpro",
    "category": "İçecekler",
    "serving": "100 ml",
    "packageSize": 1000,
    "calories": 13,
    "protein": 0.4,
    "carbs": 0,
    "sugar": 0,
    "fat": 1.1,
    "saturatedFat": 0.1,
    "fiber": 0.3,
    "salt": 0.14,
    "image": "/images/products/alpro-badem-sekersiz.png",
    "imageAlt": "Alpro Şekersiz Badem İçeceği 1 L üretici ambalaj görseli",
    "accent": "from-amber-50 to-stone-100",
    "description": "Badem içeren, 100 ml etiket değerleri üreticinin Türkiye sayfasından alınmış şekersiz içecek.",
    "ingredients": [
      "Su",
      "Badem (%2,3)",
      "Trikalsiyum fosfat",
      "Deniz tuzu",
      "Stabilizörler (keçiboynuzu gamı, jellan gam)",
      "Emülgatör (ayçiçeği lesitinleri)",
      "Vitaminler (B2, B12, E, D)"
    ],
    "allergenInfo": {
      "contains": [
        "Badem"
      ],
      "mayContain": [
        "Sert kabuklu yemişler (yer fıstığı hariç)"
      ],
      "status": "manufacturer-product-page"
    },
    "ingredientSource": {
      "label": "Alpro Türkiye resmî ürün sayfası",
      "url": "https://www.alpro.com/tr/urunler/icecekler/badem-sekersiz",
      "checkedAt": "2026-12-04"
    },
    "nutritionSource": {
      "label": "Alpro Türkiye · 100 ml etiket tablosu",
      "url": "https://www.alpro.com/tr/urunler/icecekler/badem-sekersiz",
      "checkedAt": "2026-12-04"
    },
    "imageSource": {
      "label": "Alpro Türkiye resmî ürün görseli",
      "url": "https://www.alpro.com/tr/urunler/icecekler/badem-sekersiz"
    },
    "nutritionNote": "Sıfır değerleri üretici tablosundandır; bilinmeyen değer yerine kullanılmamıştır. Güncel ambalajı kontrol edin.",
    "nutritionKind": "drink"
  },
  {
    "id": 25,
    "name": "Geleneksel Lavaş 25 cm 6’lı",
    "brand": "UNO",
    "category": "Ekmek ve Lavaş",
    "serving": "100 g",
    "calories": 289,
    "protein": 7.6,
    "carbs": 47.7,
    "sugar": 2.6,
    "fat": 6.2,
    "accent": "from-amber-50 to-orange-100",
    "saturatedFat": 3.2,
    "fiber": 3.4,
    "salt": 0.9,
    "packageSize": 390,
    "image": "/images/products/lavas-uno.png",
    "description": "390 g pakette altı adet lavaş. Görsel temsilidir.",
    "ingredients": [
      "Buğday unu",
      "Su",
      "Palm yağı (antioksidanlar: propil gallat ve askorbil palmitat)",
      "Stabilizör (gliserol)",
      "Tuz",
      "Asitlik düzenleyici (malik asit)",
      "Kabartıcılar (sodyum bikarbonat ve sodyum asit pirofosfat)",
      "Kıvam artırıcı (guar gam)",
      "Emülgatörler (yağ asitlerinin mono ve digliseritleri ve sodyum stearoil laktilat)",
      "Maya ekstraktı",
      "Koruyucular (kalsiyum propiyonat ve potasyum sorbat)"
    ],
    "allergenInfo": {
      "contains": [
        "Gluten (buğday)"
      ],
      "mayContain": null,
      "status": "listed"
    },
    "ingredientSource": {
      "label": "Migros · UNO etiket bilgileri",
      "url": "https://www.migros.com.tr/uno-geleneksel-lavas-25-cm-6li-390-g-p-4d2d67",
      "checkedAt": "2026-12-26"
    },
    "nutritionSource": {
      "label": "Migros · UNO etiket bilgileri",
      "url": "https://www.migros.com.tr/uno-geleneksel-lavas-25-cm-6li-390-g-p-4d2d67",
      "checkedAt": "2026-12-26"
    }
  },
  {
    "id": 26,
    "name": "Ekşi Mayalı Lavaş",
    "brand": "Epmek Fırını",
    "category": "Ekmek ve Lavaş",
    "serving": "100 g",
    "calories": null,
    "protein": null,
    "carbs": null,
    "sugar": null,
    "fat": null,
    "accent": "from-amber-50 to-orange-100",
    "image": "/images/products/lavas-epmek.png",
    "description": "Ekşi mayayla hazırlanan ince lavaş. Görsel temsilidir.",
    "ingredients": [
      "Un",
      "Ekşi maya",
      "Su",
      "Tuz"
    ],
    "allergenInfo": {
      "contains": [],
      "mayContain": null,
      "status": "unknown"
    },
    "ingredientSource": {
      "label": "Epmek Fırını · Ürün bilgisi",
      "url": "https://epmekfirini.com/products/lavas",
      "checkedAt": "2026-12-26"
    },
    "nutritionSource": null,
    "nutritionNote": "Üretici besin tablosu ve ayrıntılı alerjen beyanı paylaşmamış. Unun türünü ve güncel ambalajı kontrol et."
  }
];
export const products = extendCatalog(base);
export const getProductById = id => products.find(product => String(product.id) === String(id));
