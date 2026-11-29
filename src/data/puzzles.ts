import { splitUnits, SupportedLanguage } from '../i18n/types';

export interface PuzzleDefinition {
  id: string;
  title: string;
  words: [string, string, string, string, string, string];
  clues: [string, string, string, string];
  tileRack: string[];
}

const DEC_LETTERS: Record<SupportedLanguage, string[]> = {
  en: ['A', 'E', 'I', 'O', 'U', 'R', 'S', 'T', 'L', 'N', 'D', 'C', 'M', 'P', 'B', 'H', 'K', 'G', 'F', 'W'],
  es: ['A', 'E', 'I', 'O', 'U', 'R', 'S', 'T', 'L', 'N', 'D', 'C', 'M', 'P', 'B', 'G', 'V', 'H', 'F', 'J'],
  tr: ['A', 'E', 'İ', 'I', 'O', 'Ö', 'U', 'Ü', 'K', 'L', 'M', 'R', 'S', 'Ş', 'T', 'Y', 'B', 'D', 'Ç', 'G'],
  az: ['A', 'E', 'Ə', 'İ', 'I', 'O', 'Ö', 'U', 'Ü', 'Q', 'K', 'L', 'M', 'R', 'S', 'Ş', 'T', 'Y', 'B', 'D'],
  fr: ['A', 'E', 'I', 'O', 'U', 'R', 'S', 'T', 'L', 'N', 'D', 'C', 'M', 'P', 'B', 'V', 'G', 'F', 'H', 'J'],
  ru: ['А', 'Е', 'И', 'О', 'У', 'Р', 'С', 'Т', 'Л', 'Н', 'Д', 'К', 'М', 'П', 'Б', 'В', 'Г', 'З', 'Ж', 'Ш'],
  de: ['A', 'E', 'I', 'O', 'U', 'R', 'S', 'T', 'L', 'N', 'D', 'H', 'K', 'M', 'B', 'W', 'G', 'F', 'Z', 'P'],
  ar: ['ا', 'ب', 'ت', 'ج', 'ح', 'د', 'ر', 'س', 'ش', 'ص', 'ط', 'ع', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي'],
  pt: ['A', 'E', 'I', 'O', 'U', 'R', 'S', 'T', 'L', 'N', 'D', 'C', 'M', 'P', 'B', 'G', 'V', 'F', 'J', 'Z'],
  zh: ['风', '山', '水', '日', '月', '天', '地', '人', '心', '花', '春', '云', '雨', '海', '光', '明', '清', '长'],
};

function buildTileRack(words: string[], extras: string[], lang: SupportedLanguage = 'en'): string[] {
  const set = new Set<string>();
  for (const w of words) {
    for (const ch of splitUnits(w)) set.add(ch);
  }
  for (const ch of extras) {
    if (set.size >= 12) break;
    set.add(ch);
  }
  const fallback = DEC_LETTERS[lang] ?? DEC_LETTERS.en;
  for (const ch of fallback) {
    if (set.size >= 12) break;
    set.add(ch);
  }
  if (lang === 'ar' || lang === 'zh') {
    return Array.from(set).sort((a, b) => a.localeCompare(b, lang));
  }
  return Array.from(set).sort();
}

export const PUZZLES: PuzzleDefinition[] = [
  {
    id: 'puzzle-01',
    title: 'Thermal Shift',
    words: ['COLD', 'BOLD', 'BALD', 'BARD', 'WARD', 'WARM'],
    clues: [
      'Courageous and daring',
      'Lacking hair or covering',
      'Wandering poet or minstrel',
      'Hospital wing or protective watch',
    ],
    tileRack: buildTileRack(['COLD', 'BOLD', 'BALD', 'BARD', 'WARD', 'WARM'], ['H', 'K', 'S', 'T', 'E']),
  },
  {
    id: 'puzzle-02',
    title: 'Anatomy Bridge',
    words: ['HEAD', 'HEAL', 'TEAL', 'TELL', 'TALL', 'TAIL'],
    clues: [
      'Recover from an injury',
      'Deep blue-green color',
      'Communicate or narrate',
      'Of great vertical height',
    ],
    tileRack: buildTileRack(['HEAD', 'HEAL', 'TEAL', 'TELL', 'TALL', 'TAIL'], ['S', 'R', 'N', 'B', 'W']),
  },
  {
    id: 'puzzle-03',
    title: 'Hearth & Craft',
    words: ['FIRE', 'WIRE', 'WORE', 'WORK', 'FORK', 'FORM'],
    clues: [
      'Thin flexible metal strand',
      'Had on as clothing',
      'Mental or physical effort',
      'Pronged dining utensil',
    ],
    tileRack: buildTileRack(['FIRE', 'WIRE', 'WORE', 'WORK', 'FORK', 'FORM'], ['L', 'T', 'C', 'D', 'P']),
  },
  {
    id: 'puzzle-04',
    title: 'Coastline Turn',
    words: ['LOVE', 'COVE', 'CORE', 'CARE', 'HARE', 'HATE'],
    clues: [
      'Small sheltered coastal bay',
      'Central innermost part',
      'Provide attention or concern',
      'Swift long-eared mammal',
    ],
    tileRack: buildTileRack(['LOVE', 'COVE', 'CORE', 'CARE', 'HARE', 'HATE'], ['D', 'M', 'S', 'B', 'N']),
  },
  {
    id: 'puzzle-05',
    title: 'Harbor Crossing',
    words: ['ROOT', 'BOOT', 'BOAT', 'BEAT', 'FEAT', 'FEAR'],
    clues: [
      'Sturdy ankle footwear',
      'Small vessel for water',
      'Rhythmic pulse or strike',
      'Daring or skillful achievement',
    ],
    tileRack: buildTileRack(['ROOT', 'BOOT', 'BOAT', 'BEAT', 'FEAT', 'FEAR'], ['S', 'L', 'H', 'M', 'C']),
  },
  {
    id: 'puzzle-06',
    title: 'Market Trail',
    words: ['LOST', 'COST', 'CAST', 'CART', 'PART', 'PARK'],
    clues: [
      'Price paid for something',
      'Group of actors in a play',
      'Two-wheeled hand wagon',
      'Component piece of a whole',
    ],
    tileRack: buildTileRack(['LOST', 'COST', 'CAST', 'CART', 'PART', 'PARK'], ['D', 'M', 'F', 'B', 'E']),
  },
  {
    id: 'puzzle-07',
    title: 'Atelier Bench',
    words: ['WORK', 'WORE', 'MORE', 'MARE', 'MAKE', 'CAKE'],
    clues: [
      'Had on as clothing',
      'Greater in quantity',
      'Adult female horse',
      'Create or assemble',
    ],
    tileRack: buildTileRack(['WORK', 'WORE', 'MORE', 'MARE', 'MAKE', 'CAKE'], ['L', 'T', 'S', 'D', 'B']),
  },
  {
    id: 'puzzle-08',
    title: 'Stagecraft',
    words: ['STAR', 'STAY', 'SLAY', 'CLAY', 'CLAP', 'CLIP'],
    clues: [
      'Remain in one place',
      'Overwhelm with amusement',
      'Moldable earthy material',
      'Strike palms together',
    ],
    tileRack: buildTileRack(['STAR', 'STAY', 'SLAY', 'CLAY', 'CLAP', 'CLIP'], ['B', 'M', 'O', 'E', 'D']),
  },
  {
    id: 'puzzle-09',
    title: 'Vault Ledger',
    words: ['GOLD', 'BOLD', 'BOND', 'FOND', 'FIND', 'MIND'],
    clues: [
      'Confident and vivid',
      'Strong unifying connection',
      'Having affection for',
      'Discover after searching',
    ],
    tileRack: buildTileRack(['GOLD', 'BOLD', 'BOND', 'FOND', 'FIND', 'MIND'], ['S', 'W', 'R', 'A', 'K']),
  },
  {
    id: 'puzzle-10',
    title: 'Tide & Timber',
    words: ['RAIN', 'MAIN', 'MAIL', 'SAIL', 'SOIL', 'SOUL'],
    clues: [
      'Primary or principal',
      'Letters and parcels',
      'Canvas sheet catching wind',
      'Dark earth for planting',
    ],
    tileRack: buildTileRack(['RAIN', 'MAIN', 'MAIL', 'SAIL', 'SOIL', 'SOUL'], ['T', 'P', 'C', 'D', 'E']),
  },
  {
    id: 'puzzle-11',
    title: 'Clockwork',
    words: ['TIME', 'DIME', 'DOME', 'HOME', 'HOLE', 'HOLD'],
    clues: [
      'Ten-cent silver coin',
      'Rounded vault roof',
      'Place of residence',
      'Hollow opening or gap',
    ],
    tileRack: buildTileRack(['TIME', 'DIME', 'DOME', 'HOME', 'HOLE', 'HOLD'], ['S', 'R', 'A', 'B', 'N']),
  },
  {
    id: 'puzzle-12',
    title: 'Pressroom',
    words: ['WOOD', 'GOOD', 'GOAD', 'LOAD', 'LEAD', 'READ'],
    clues: [
      'Virtuous or high quality',
      'Prod or spur into action',
      'Heavy cargo carried',
      'Guide the way forward',
    ],
    tileRack: buildTileRack(['WOOD', 'GOOD', 'GOAD', 'LOAD', 'LEAD', 'READ'], ['M', 'S', 'H', 'B', 'T']),
  },
  {
    id: 'puzzle-13',
    title: 'Studio Pigments',
    words: ['BLUE', 'GLUE', 'GLUT', 'GOUT', 'BOUT', 'BOAT'],
    clues: [
      'Sticky bonding adhesive',
      'Excessive oversupply',
      'Painful joint condition',
      'Brief period or match',
    ],
    tileRack: buildTileRack(['BLUE', 'GLUE', 'GLUT', 'GOUT', 'BOUT', 'BOAT'], ['R', 'S', 'M', 'C', 'D']),
  },
  {
    id: 'puzzle-14',
    title: 'Crown & Choir',
    words: ['KING', 'RING', 'SING', 'SINK', 'SILK', 'MILK'],
    clues: [
      'Circular band of metal',
      'Make musical vocal tones',
      'Basin with a faucet',
      'Smooth lustrous fiber',
    ],
    tileRack: buildTileRack(['KING', 'RING', 'SING', 'SINK', 'SILK', 'MILK'], ['W', 'B', 'T', 'A', 'E']),
  },
];

const ES_PUZZLES: PuzzleDefinition[] = [
  {
    id: 'es-01',
    title: 'Hogar y Paso',
    words: ['CASA', 'MASA', 'MESA', 'META', 'MATA', 'PATA'],
    clues: [
      'Mezcla de harina y agua o conjunto sólido',
      'Mueble con tablero sobre patas',
      'Objetivo o línea final de una carrera',
      'Planta de tallo bajo o arbusto',
    ],
    tileRack: buildTileRack(['CASA', 'MASA', 'MESA', 'META', 'MATA', 'PATA'], ['L', 'R', 'N', 'B', 'O'], 'es'),
  },
  {
    id: 'es-02',
    title: 'Camino del Bosque',
    words: ['PELO', 'PALO', 'MALO', 'MANO', 'MONO', 'TONO'],
    clues: [
      'Vara o pieza alargada de madera',
      'Que carece de bondad o calidad',
      'Extremidad prensil del brazo',
      'Primate o traje de una sola pieza',
    ],
    tileRack: buildTileRack(['PELO', 'PALO', 'MALO', 'MANO', 'MONO', 'TONO'], ['S', 'R', 'C', 'B', 'D'], 'es'),
  },
  {
    id: 'es-03',
    title: 'Noche Serena',
    words: ['LUNA', 'CUNA', 'CURA', 'CARA', 'PARA', 'PATA'],
    clues: [
      'Cama pequeña para bebés',
      'Sanación o sacerdote de parroquia',
      'Rostro o superficie frontal',
      'Detiene el movimiento o preposición de destino',
    ],
    tileRack: buildTileRack(['LUNA', 'CUNA', 'CURA', 'CARA', 'PARA', 'PATA'], ['M', 'S', 'D', 'E', 'O'], 'es'),
  },
  {
    id: 'es-04',
    title: 'Bodega y Trama',
    words: ['VINO', 'FINO', 'FILO', 'HILO', 'HIJO', 'FIJO'],
    clues: [
      'Delgado, delicado o de alta calidad',
      'Borde cortante de una hoja',
      'Hebra larga y delgada para coser',
      'Descendiente directo de padres',
    ],
    tileRack: buildTileRack(['VINO', 'FINO', 'FILO', 'HILO', 'HIJO', 'FIJO'], ['C', 'R', 'M', 'A', 'S'], 'es'),
  },
  {
    id: 'es-05',
    title: 'Orilla del Lago',
    words: ['LAGO', 'MAGO', 'PAGO', 'PASO', 'VASO', 'CASO'],
    clues: [
      'Persona experta en ilusionismo',
      'Entrega de dinero por un bien',
      'Movimiento de un pie al andar',
      'Recipiente cilíndrico para beber',
    ],
    tileRack: buildTileRack(['LAGO', 'MAGO', 'PAGO', 'PASO', 'VASO', 'CASO'], ['R', 'T', 'N', 'E', 'B'], 'es'),
  },
  {
    id: 'es-06',
    title: 'Jardín y Sastre',
    words: ['ROSA', 'ROTA', 'BOTA', 'BOCA', 'ROCA', 'ROPA'],
    clues: [
      'Quebrada o partida en pedazos',
      'Calzado alto que cubre el tobillo',
      'Cavidad por donde entran alimentos y voz',
      'Piedra dura y compacta',
    ],
    tileRack: buildTileRack(['ROSA', 'ROTA', 'BOTA', 'BOCA', 'ROCA', 'ROPA'], ['L', 'M', 'N', 'D', 'E'], 'es'),
  },
  {
    id: 'es-07',
    title: 'Cumbre Literaria',
    words: ['CIMA', 'RIMA', 'RAMA', 'DAMA', 'DATA', 'GATA'],
    clues: [
      'Coincidencia de sonidos al final de versos',
      'Brote leñoso que nace del tronco',
      'Mujer distinguida o pieza del ajedrez',
      'Fecha o conjunto de información',
    ],
    tileRack: buildTileRack(['CIMA', 'RIMA', 'RAMA', 'DAMA', 'DATA', 'GATA'], ['S', 'L', 'P', 'O', 'N'], 'es'),
  },
  {
    id: 'es-08',
    title: 'Reloj de Lluvia',
    words: ['GOTA', 'BOTA', 'BODA', 'MODA', 'MORA', 'HORA'],
    clues: [
      'Calzado resistente para agua o monte',
      'Ceremonia en que dos personas se casan',
      'Estilo pasajero en el vestir',
      'Fruto silvestre oscuro o retraso',
    ],
    tileRack: buildTileRack(['GOTA', 'BOTA', 'BODA', 'MODA', 'MORA', 'HORA'], ['S', 'L', 'C', 'P', 'E'], 'es'),
  },
];

const TR_PUZZLES: PuzzleDefinition[] = [
  {
    id: 'tr-01',
    title: 'Sıcak Atölye',
    words: ['KARA', 'KASA', 'MASA', 'MAŞA', 'PAŞA', 'YAŞA'],
    clues: [
      'Değerli eşya saklanan sağlam sandık veya kutu',
      'Üzerinde çalışılan ayaklı mobilya',
      'Köz veya sıcak cisim tutmaya yarayan alet',
      'Yüksek rütbeli askerî veya mülki unvan',
    ],
    tileRack: buildTileRack(['KARA', 'KASA', 'MASA', 'MAŞA', 'PAŞA', 'YAŞA'], ['L', 'T', 'B', 'N', 'E'], 'tr'),
  },
  {
    id: 'tr-02',
    title: 'Eşik ve Orman',
    words: ['KAPI', 'YAPI', 'YATI', 'ÇATI', 'ÇAKI', 'ÇALI'],
    clues: [
      'Mimari olarak inşa edilmiş bina',
      'Geceyi konaklayarak geçirme veya tekne',
      'Binaların en üst örtüsü',
      'Katlanabilir küçük cep bıçağı',
    ],
    tileRack: buildTileRack(['KAPI', 'YAPI', 'YATI', 'ÇATI', 'ÇAKI', 'ÇALI'], ['M', 'S', 'R', 'B', 'E'], 'tr'),
  },
  {
    id: 'tr-03',
    title: 'Canlı Kayıt',
    words: ['BİRİ', 'DİRİ', 'DERİ', 'VERİ', 'GERİ', 'SERİ'],
    clues: [
      'Canlı, sağ veya taze olan',
      'Vücudu kaplayan dış doku',
      'İşlenmek üzere toplanan bilgi',
      'Arka yön veya önceki durum',
    ],
    tileRack: buildTileRack(['BİRİ', 'DİRİ', 'DERİ', 'VERİ', 'GERİ', 'SERİ'], ['K', 'L', 'M', 'A', 'T'], 'tr'),
  },
  {
    id: 'tr-04',
    title: 'Vadi Yolu',
    words: ['GÜNE', 'GÜVE', 'DÜVE', 'DEVE', 'DERE', 'TERE'],
    clues: [
      'Yünlü kumaşlara zarar veren küçük kelebek',
      'Henüz doğurmamış genç inek',
      'Çöle dayanıklı hörgüçlü binek hayvanı',
      'Küçük akarsu veya vadi yatağı',
    ],
    tileRack: buildTileRack(['GÜNE', 'GÜVE', 'DÜVE', 'DEVE', 'DERE', 'TERE'], ['K', 'L', 'S', 'M', 'A'], 'tr'),
  },
  {
    id: 'tr-05',
    title: 'Güneş İzleri',
    words: ['SARI', 'YARI', 'YAZI', 'KAZI', 'KATI', 'BATI'],
    clues: [
      'İki eşit parçadan her biri',
      'Harflerle kağıda geçirilen anlatım',
      'Toprağı açıp araştırma işi',
      'Sert, bükülmez veya akışkan olmayan',
    ],
    tileRack: buildTileRack(['SARI', 'YARI', 'YAZI', 'KAZI', 'KATI', 'BATI'], ['L', 'M', 'P', 'E', 'D'], 'tr'),
  },
  {
    id: 'tr-06',
    title: 'Hasat Tarlası',
    words: ['ELMA', 'ALMA', 'ARMA', 'ARKA', 'ARSA', 'ARPA'],
    clues: [
      'Bir şeyi eline geçirme veya satın alma',
      'Bir topluluğu temsil eden simge',
      'Ön tarafın karşıtı, geri kısım',
      'Üzerine yapı kurulabilen boş arazi',
    ],
    tileRack: buildTileRack(['ELMA', 'ALMA', 'ARMA', 'ARKA', 'ARSA', 'ARPA'], ['T', 'B', 'İ', 'Y', 'D'], 'tr'),
  },
  {
    id: 'tr-07',
    title: 'Gece Masalı',
    words: ['KÜME', 'KÜRE', 'SÜRE', 'SÜRÜ', 'BÜRÜ', 'BÜYÜ'],
    clues: [
      'Top biçimindeki geometrik cisim',
      'Bir olayın başından sonuna kadar geçen zaman',
      'Bir arada gezen hayvan topluluğu',
      'Çevresini sar, ört veya kapla',
    ],
    tileRack: buildTileRack(['KÜME', 'KÜRE', 'SÜRE', 'SÜRÜ', 'BÜRÜ', 'BÜYÜ'], ['L', 'T', 'D', 'A', 'N'], 'tr'),
  },
  {
    id: 'tr-08',
    title: 'Aile Sofrası',
    words: ['BABA', 'BALA', 'HALA', 'MALA', 'MASA', 'TASA'],
    clues: [
      'Küçük çocuk veya yavru',
      'Babanın kız kardeşi',
      'Sıva sürmeye yarayan üçgen el aleti',
      'Üzerinde yazı yazılan veya yemek yenilen mobilya',
    ],
    tileRack: buildTileRack(['BABA', 'BALA', 'HALA', 'MALA', 'MASA', 'TASA'], ['K', 'R', 'N', 'E', 'İ'], 'tr'),
  },
];

const AZ_PUZZLES: PuzzleDefinition[] = [
  {
    id: 'az-01',
    title: 'Qaya və Süfrə',
    words: ['QARA', 'QAYA', 'MAYA', 'MASA', 'MAŞA', 'PAŞA'],
    clues: [
      'Böyük və sərt daş kütləsi',
      'Xəmir və ya qatıq çalmaq üçün qıcqırdıcı',
      'Üstündə iş və ya yemək üçün dördayaqlı mebel',
      'Köz və ya isti əşya tutmaq üçün alət',
    ],
    tileRack: buildTileRack(['QARA', 'QAYA', 'MAYA', 'MASA', 'MAŞA', 'PAŞA'], ['L', 'T', 'B', 'N', 'Ə'], 'az'),
  },
  {
    id: 'az-02',
    title: 'Qədim Yazı',
    words: ['QAPI', 'YAPI', 'YAZI', 'QAZI', 'QATI', 'BATI'],
    clues: [
      'Tikilmiş bina və ya memarlıq əsəri',
      'Hərflərlə ifadə olunmuş mətn',
      'Torpağı qazıb araşdırma işi',
      'Bərk, sıx və ya qatılaşmış hal',
    ],
    tileRack: buildTileRack(['QAPI', 'YAPI', 'YAZI', 'QAZI', 'QATI', 'BATI'], ['L', 'M', 'S', 'R', 'Ə'], 'az'),
  },
  {
    id: 'az-03',
    title: 'Bağ Məhsulu',
    words: ['AŞMA', 'ASMA', 'ALMA', 'ARMA', 'ARXA', 'ARPA'],
    clues: [
      'Yuxarıdan sallanan və ya üzüm tənəyi',
      'Şirin və xırtıldayan bağ meyvəsi',
      'Dövlət və ya nəsil rəmzi, nişan',
      'Ön tərəfin əksi, dal tərəf',
    ],
    tileRack: buildTileRack(['AŞMA', 'ASMA', 'ALMA', 'ARMA', 'ARXA', 'ARPA'], ['Q', 'T', 'K', 'İ', 'Y'], 'az'),
  },
  {
    id: 'az-04',
    title: 'Dərə Keçidi',
    words: ['DƏRƏ', 'BƏRƏ', 'BƏRİ', 'DƏRİ', 'DƏLİ', 'BƏLİ'],
    clues: [
      'Çaydan və ya sudan keçid salı',
      'Bu tərəfə doğru və ya bəri vaxt',
      'Bədəni örtən xarici təbəqə və ya gön',
      'Çılğın, coşqun və ya dəlisov',
    ],
    tileRack: buildTileRack(['DƏRƏ', 'BƏRƏ', 'BƏRİ', 'DƏRİ', 'DƏLİ', 'BƏLİ'], ['Q', 'M', 'S', 'T', 'A'], 'az'),
  },
  {
    id: 'az-05',
    title: 'Səma və Zəmi',
    words: ['KÜRƏ', 'SÜRƏ', 'SÜRÜ', 'BÜRÜ', 'BÜYÜ', 'DÜYÜ'],
    clues: [
      'Müəyyən vaxt kəsiyi və ya müddət',
      'Birlikdə otlayan heyvan dəstəsi',
      'Ətrafını sarımaq və ya örtmək',
      'Sehr, əfsun və ya böyümək',
    ],
    tileRack: buildTileRack(['KÜRƏ', 'SÜRƏ', 'SÜRÜ', 'BÜRÜ', 'BÜYÜ', 'DÜYÜ'], ['Q', 'L', 'M', 'A', 'T'], 'az'),
  },
  {
    id: 'az-06',
    title: 'Ocaq Dəsti',
    words: ['BABA', 'BALA', 'XALA', 'HALA', 'MALA', 'MASA'],
    clues: [
      'Kiçik uşaq və ya körpə',
      'Ananın bacısı',
      'Atanın bacısı və ya ay ətrafında işıq halqası',
      'Suvaq çəkmək üçün usta aləti',
    ],
    tileRack: buildTileRack(['BABA', 'BALA', 'XALA', 'HALA', 'MALA', 'MASA'], ['Q', 'R', 'D', 'T', 'Ə'], 'az'),
  },
  {
    id: 'az-07',
    title: 'Karvan İzi',
    words: ['SƏNƏ', 'MƏNƏ', 'DƏNƏ', 'DƏVƏ', 'DƏRƏ', 'DƏRİ'],
    clues: [
      'Mən şəxs əvəzliyinin yönlük halı',
      'Bir ədəd toxum və ya zərrə',
      'Səhraya dözümlü hörgüclü heyvan',
      'İki dağ arasında dərin çökəklik',
    ],
    tileRack: buildTileRack(['SƏNƏ', 'MƏNƏ', 'DƏNƏ', 'DƏVƏ', 'DƏRƏ', 'DƏRİ'], ['Q', 'L', 'B', 'T', 'A'], 'az'),
  },
  {
    id: 'az-08',
    title: 'Su Kəməri',
    words: ['QORU', 'QURU', 'DURU', 'BURU', 'BORU', 'TORU'],
    clues: [
      'Nəmi olmayan, susuz',
      'Şəffaf, təmiz və bulantısız',
      'Bükülən, dolanan və ya burğulu',
      'Maye və ya qaz daşıyan içi boş lülə',
    ],
    tileRack: buildTileRack(['QORU', 'QURU', 'DURU', 'BURU', 'BORU', 'TORU'], ['M', 'S', 'K', 'A', 'Ə'], 'az'),
  },
];

const FR_PUZZLES: PuzzleDefinition[] = [
  {
    id: 'fr-01',
    title: 'Matin de Boulangerie',
    words: ['MAIN', 'PAIN', 'BAIN', 'BRIN', 'BRIE', 'PRIE'],
    clues: [
      'Aliment cuit au four à base de farine',
      'Immersion du corps dans l’eau',
      'Petite tige fine ou un soupçon',
      'Fromage doux à pâte molle de Seine-et-Marne',
    ],
    tileRack: buildTileRack(['MAIN', 'PAIN', 'BAIN', 'BRIN', 'BRIE', 'PRIE'], ['L', 'S', 'T', 'C', 'O'], 'fr'),
  },
  {
    id: 'fr-02',
    title: 'Jardin et Scène',
    words: ['ROSE', 'POSE', 'POLE', 'ROLE', 'VOLE', 'VOIE'],
    clues: [
      'Attitude prise ou action de déposer',
      'Extrémité d’un axe ou centre d’activité',
      'Personnage interprété par un acteur',
      'Se déplace dans les airs avec des ailes',
    ],
    tileRack: buildTileRack(['ROSE', 'POSE', 'POLE', 'ROLE', 'VOLE', 'VOIE'], ['M', 'T', 'C', 'A', 'N'], 'fr'),
  },
  {
    id: 'fr-03',
    title: 'Nuit sur les Sables',
    words: ['LUNE', 'DUNE', 'DURE', 'CURE', 'CIRE', 'VIRE'],
    clues: [
      'Colline de sable façonnée par le vent',
      'Résistante, difficile à entamer',
      'Traitement médical ou soin suivi',
      'Matière malléable produite par les abeilles',
    ],
    tileRack: buildTileRack(['LUNE', 'DUNE', 'DURE', 'CURE', 'CIRE', 'VIRE'], ['P', 'S', 'T', 'A', 'M'], 'fr'),
  },
  {
    id: 'fr-04',
    title: 'Atelier du Midi',
    words: ['JOUR', 'FOUR', 'TOUR', 'TOUT', 'BOUT', 'GOUT'],
    clues: [
      'Enceinte chauffée pour cuire',
      'Édifice élevé ou mouvement circulaire',
      'L’ensemble entier sans exception',
      'Extrémité d’un objet ou d’un trajet',
    ],
    tileRack: buildTileRack(['JOUR', 'FOUR', 'TOUR', 'TOUT', 'BOUT', 'GOUT'], ['P', 'S', 'L', 'A', 'M'], 'fr'),
  },
  {
    id: 'fr-05',
    title: 'Terrasse et Plume',
    words: ['CAFE', 'CAGE', 'PAGE', 'PATE', 'PAPE', 'PIPE'],
    clues: [
      'Enceinte grillagée pour oiseaux',
      'Feuillet d’un livre ou jeune écuyer',
      'Préparation pétrie de farine et d’eau',
      'Évêque de Rome et chef catholique',
    ],
    tileRack: buildTileRack(['CAFE', 'CAGE', 'PAGE', 'PATE', 'PAPE', 'PIPE'], ['R', 'L', 'S', 'M', 'O'], 'fr'),
  },
  {
    id: 'fr-06',
    title: 'Chronique Royale',
    words: ['ROIS', 'BOIS', 'FOIS', 'LOIS', 'MOIS', 'MAIS'],
    clues: [
      'Matière des arbres ou petite forêt',
      'Reprise ou moment d’une action',
      'Règles établies par l’État',
      'Douzième division d’une année',
    ],
    tileRack: buildTileRack(['ROIS', 'BOIS', 'FOIS', 'LOIS', 'MOIS', 'MAIS'], ['P', 'T', 'C', 'N', 'E'], 'fr'),
  },
  {
    id: 'fr-07',
    title: 'Quai du Port',
    words: ['MERE', 'PERE', 'PARE', 'PART', 'PORT', 'FORT'],
    clues: [
      'Parent masculin d’un enfant',
      'Orne, prépare ou détourne un coup',
      'Portion attribuée ou début de trajet',
      'Abri aménagé pour les navires',
    ],
    tileRack: buildTileRack(['MERE', 'PERE', 'PARE', 'PART', 'PORT', 'FORT'], ['S', 'L', 'C', 'I', 'N'], 'fr'),
  },
  {
    id: 'fr-08',
    title: 'Fil de Soie',
    words: ['COTE', 'VOTE', 'NOTE', 'NOIE', 'JOIE', 'SOIE'],
    clues: [
      'Choix exprimé lors d’un scrutin',
      'Bref écrit ou signe musical',
      'Submerge complètement sous l’eau',
      'Sentiment vif de bonheur',
    ],
    tileRack: buildTileRack(['COTE', 'VOTE', 'NOTE', 'NOIE', 'JOIE', 'SOIE'], ['R', 'L', 'P', 'M', 'A'], 'fr'),
  },
];

const RU_PUZZLES: PuzzleDefinition[] = [
  {
    id: 'ru-01',
    title: 'Берег и Вершина',
    words: ['МОРЕ', 'ГОРЕ', 'ГОРА', 'ПОРА', 'ПАРА', 'КАРА'],
    clues: [
      'Глубокая печаль или беда',
      'Высокая возвышенность со склонами',
      'Время, сезон или отверстие кожи',
      'Два схожих предмета вместе',
    ],
    tileRack: buildTileRack(['МОРЕ', 'ГОРЕ', 'ГОРА', 'ПОРА', 'ПАРА', 'КАРА'], ['Л', 'С', 'Т', 'Н', 'Д'], 'ru'),
  },
  {
    id: 'ru-02',
    title: 'Тихая Поляна',
    words: ['РУКА', 'МУКА', 'МУХА', 'СУХА', 'СУША', 'ДУША'],
    clues: [
      'Перемолотое в порошок зерно',
      'Небольшое двукрылое насекомое',
      'Лишена влаги, просохшая',
      'Твёрдая поверхность земли без воды',
    ],
    tileRack: buildTileRack(['РУКА', 'МУКА', 'МУХА', 'СУХА', 'СУША', 'ДУША'], ['П', 'Т', 'Н', 'О', 'Л'], 'ru'),
  },
  {
    id: 'ru-03',
    title: 'Утренний Сад',
    words: ['РОЗА', 'КОЗА', 'КОСА', 'РОСА', 'РОТА', 'НОТА'],
    clues: [
      'Домашнее рогатое животное',
      'Заплетённые волосы или инструмент',
      'Мелкие капли влаги на траве утром',
      'Воинское подразделение в батальоне',
    ],
    tileRack: buildTileRack(['РОЗА', 'КОЗА', 'КОСА', 'РОСА', 'РОТА', 'НОТА'], ['Л', 'П', 'М', 'И', 'Д'], 'ru'),
  },
  {
    id: 'ru-04',
    title: 'Лесная Тропа',
    words: ['ЛИСА', 'ЛИПА', 'ЛАПА', 'ПАПА', 'ПАРА', 'ФАРА'],
    clues: [
      'Медоносное лиственное дерево',
      'Нога зверя с когтями или подушечками',
      'Разговорное название отца',
      'Двойка предметов или супружеский союз',
    ],
    tileRack: buildTileRack(['ЛИСА', 'ЛИПА', 'ЛАПА', 'ПАПА', 'ПАРА', 'ФАРА'], ['М', 'Т', 'Н', 'О', 'К'], 'ru'),
  },
  {
    id: 'ru-05',
    title: 'Зимний Лес',
    words: ['ВОЛК', 'ПОЛК', 'ПОЛА', 'ПИЛА', 'СИЛА', 'МИЛА'],
    clues: [
      'Крупная воинская часть',
      'Нижний край длинной одежды',
      'Зубчатый инструмент для распила',
      'Физическая мощь или энергия',
    ],
    tileRack: buildTileRack(['ВОЛК', 'ПОЛК', 'ПОЛА', 'ПИЛА', 'СИЛА', 'МИЛА'], ['Р', 'Т', 'Н', 'У', 'Д'], 'ru'),
  },
  {
    id: 'ru-06',
    title: 'Ночной Свет',
    words: ['ЛУНА', 'ЛУЖА', 'ЛОЖА', 'КОЖА', 'КОЗА', 'ЛОЗА'],
    clues: [
      'Скопление дождевой воды на земле',
      'Обособленное место в зрительном зале',
      'Наружный покров тела или выделанный материал',
      'Рогатое животное, дающее молоко',
    ],
    tileRack: buildTileRack(['ЛУНА', 'ЛУЖА', 'ЛОЖА', 'КОЖА', 'КОЗА', 'ЛОЗА'], ['Р', 'С', 'Т', 'П', 'И'], 'ru'),
  },
  {
    id: 'ru-07',
    title: 'Домашний Очаг',
    words: ['НОГА', 'НОРА', 'КОРА', 'КАРА', 'КАША', 'ЧАША'],
    clues: [
      'Подземное жилище зверя',
      'Наружный защитный слой ствола дерева',
      'Суровое возмездие или наказание',
      'Блюдо из сваренной крупы',
    ],
    tileRack: buildTileRack(['НОГА', 'НОРА', 'КОРА', 'КАРА', 'КАША', 'ЧАША'], ['Л', 'М', 'П', 'Т', 'И'], 'ru'),
  },
  {
    id: 'ru-08',
    title: 'Весы Мастера',
    words: ['ДЕЛО', 'ТЕЛО', 'МЕЛО', 'МЕЛА', 'МЕРА', 'ВЕРА'],
    clues: [
      'Физическая оболочка живого существа',
      'Прошлое время глагола «мести» в среднем роде',
      'Падежная форма слова «мел»',
      'Единица измерения или предел',
    ],
    tileRack: buildTileRack(['ДЕЛО', 'ТЕЛО', 'МЕЛО', 'МЕЛА', 'МЕРА', 'ВЕРА'], ['С', 'П', 'К', 'Н', 'И'], 'ru'),
  },
];

const DE_PUZZLES: PuzzleDefinition[] = [
  {
    id: 'de-01',
    title: 'Frost und Schutz',
    words: ['KALT', 'HALT', 'HALM', 'HELM', 'HEIM', 'KEIM'],
    clues: [
      'Stillstand, Stütze oder Ausruf zum Anhalten',
      'Dünner Stängel von Gras oder Getreide',
      'Schützende Kopfbedeckung',
      'Zuhause oder Wohnstätte',
    ],
    tileRack: buildTileRack(['KALT', 'HALT', 'HALM', 'HELM', 'HEIM', 'KEIM'], ['S', 'R', 'N', 'O', 'B'], 'de'),
  },
  {
    id: 'de-02',
    title: 'Klang und Land',
    words: ['HAND', 'BAND', 'LAND', 'LANG', 'RANG', 'RING'],
    clues: [
      'Schmaler Streifen Stoff oder Buchteil',
      'Festland oder Staat',
      'Ausgedehnt in Länge oder Dauer',
      'Stufe einer Ordnung oder Theaterbalkon',
    ],
    tileRack: buildTileRack(['HAND', 'BAND', 'LAND', 'LANG', 'RANG', 'RING'], ['S', 'T', 'E', 'O', 'K'], 'de'),
  },
  {
    id: 'de-03',
    title: 'Wald und Hof',
    words: ['HAUS', 'MAUS', 'RAUS', 'RAUB', 'TAUB', 'LAUB'],
    clues: [
      'Kleines graues Nagetier',
      'Umgangssprachlich für hinaus',
      'Diebstahl mit Gewalt',
      'Ohne Hörvermögen',
    ],
    tileRack: buildTileRack(['HAUS', 'MAUS', 'RAUS', 'RAUB', 'TAUB', 'LAUB'], ['E', 'I', 'N', 'K', 'G'], 'de'),
  },
  {
    id: 'de-04',
    title: 'Schatz im Feld',
    words: ['GELD', 'FELD', 'FELL', 'HELL', 'BELL', 'BALL'],
    clues: [
      'Offene Ackerfläche oder Sportfläche',
      'Dichtes Haarkleid eines Tieres',
      'Lichtstark oder klar klingend',
      'Befehlsform von bellen',
    ],
    tileRack: buildTileRack(['GELD', 'FELD', 'FELL', 'HELL', 'BELL', 'BALL'], ['S', 'R', 'T', 'O', 'M'], 'de'),
  },
  {
    id: 'de-05',
    title: 'Lied im Wind',
    words: ['WIND', 'KIND', 'RIND', 'RING', 'DING', 'SING'],
    clues: [
      'Junger Mensch vor der Jugend',
      'Großes Horntier auf der Weide',
      'Kreisförmiger Schmuck für den Finger',
      'Gegenstand oder Sache',
    ],
    tileRack: buildTileRack(['WIND', 'KIND', 'RIND', 'RING', 'DING', 'SING'], ['L', 'E', 'A', 'T', 'M'], 'de'),
  },
  {
    id: 'de-06',
    title: 'Post und Garten',
    words: ['NOTE', 'BOTE', 'ROTE', 'ROSE', 'HOSE', 'DOSE'],
    clues: [
      'Überbringer einer Nachricht',
      'Farbadjektiv wie Mohn oder Rubin',
      'Dornige Gartenblume',
      'Zweiteiliges Kleidungsstück für die Beine',
    ],
    tileRack: buildTileRack(['NOTE', 'BOTE', 'ROTE', 'ROSE', 'HOSE', 'DOSE'], ['L', 'A', 'M', 'K', 'I'], 'de'),
  },
  {
    id: 'de-07',
    title: 'Reben und Wort',
    words: ['WEIN', 'BEIN', 'PEIN', 'REIN', 'SEIN', 'MEIN'],
    clues: [
      'Körperteil zum Gehen und Stehen',
      'Schwere Qual oder Schmerz',
      'Sauber, pur oder unvermischt',
      'Existieren oder Possessivpronomen',
    ],
    tileRack: buildTileRack(['WEIN', 'BEIN', 'PEIN', 'REIN', 'SEIN', 'MEIN'], ['A', 'O', 'T', 'L', 'D'], 'de'),
  },
  {
    id: 'de-08',
    title: 'Wort und Ort',
    words: ['HART', 'WART', 'WORT', 'FORT', 'DORT', 'TORT'],
    clues: [
      'Aufseher oder ältere Pluralform von sein',
      'Kleinste selbstständige Spracheinheit',
      'Weg von hier oder weiter',
      'An jenem Ort drüben',
    ],
    tileRack: buildTileRack(['HART', 'WART', 'WORT', 'FORT', 'DORT', 'TORT'], ['L', 'E', 'S', 'M', 'N'], 'de'),
  },
];

const AR_PUZZLES: PuzzleDefinition[] = [
  {
    id: 'ar-01',
    title: 'صلابة ووعد',
    words: ['جديد', 'حديد', 'حدود', 'سدود', 'سعود', 'وعود'],
    clues: [
      'معدن صلب يُصنع منه الفولاذ',
      'فواصل بين المناطق أو نهاية الشيء',
      'حواجز تُبنى لحجز مياه الأنهار',
      'بهجة ويُمن وجمع سعد',
    ],
    tileRack: buildTileRack(['جديد', 'حديد', 'حدود', 'سدود', 'سعود', 'وعود'], ['ر', 'م', 'ك', 'ب', 'ل'], 'ar'),
  },
  {
    id: 'ar-02',
    title: 'رحلة الفجر',
    words: ['طريق', 'فريق', 'فراق', 'عراق', 'عروق', 'شروق'],
    clues: [
      'مجموعة تعمل معاً نحو هدف واحد',
      'ابتعاد وافتراق بين الأحبة',
      'أصل أو بلاد الرافدين',
      'أوعية تسري فيها الدماء أو جذور النبات',
    ],
    tileRack: buildTileRack(['طريق', 'فريق', 'فراق', 'عراق', 'عروق', 'شروق'], ['ب', 'م', 'د', 'ن', 'ل'], 'ar'),
  },
  {
    id: 'ar-03',
    title: 'مكتبة السفر',
    words: ['كتاب', 'عتاب', 'عقاب', 'رقاب', 'ركاب', 'ركوب'],
    clues: [
      'لوم لطيف بين الأصدقاء',
      'طائر جارح أو جزاء على خطأ',
      'أعناق، جمع رقبة',
      'مسافرون على متن مركبة',
    ],
    tileRack: buildTileRack(['كتاب', 'عتاب', 'عقاب', 'رقاب', 'ركاب', 'ركوب'], ['س', 'م', 'د', 'ن', 'ل'], 'ar'),
  },
  {
    id: 'ar-04',
    title: 'منارة الأفق',
    words: ['مكان', 'مكار', 'منار', 'منال', 'مجال', 'رجال'],
    clues: [
      'كثير الحيلة والدهاء',
      'برج يهدي السفن أو موضع النور',
      'بلوغ الغاية وإدراك المراد',
      'حقل أو نطاق العمل والنشاط',
    ],
    tileRack: buildTileRack(['مكان', 'مكار', 'منار', 'منال', 'مجال', 'رجال'], ['س', 'ب', 'ت', 'د', 'و'], 'ar'),
  },
  {
    id: 'ar-05',
    title: 'أفق السماء',
    words: ['سماء', 'نماء', 'نداء', 'رداء', 'رجاء', 'رخاء'],
    clues: [
      'زيادة وازدهار وتطور',
      'صوت يُدعى به شخص أو استغاثة',
      'ثوب يُرتدى فوق الملابس',
      'أمل وتوقّع للخير',
    ],
    tileRack: buildTileRack(['سماء', 'نماء', 'نداء', 'رداء', 'رجاء', 'رخاء'], ['ب', 'ع', 'ل', 'ك', 'ي'], 'ar'),
  },
  {
    id: 'ar-06',
    title: 'معاني الصفات',
    words: ['كريم', 'حريم', 'حليم', 'عليم', 'عظيم', 'عقيم'],
    clues: [
      'مكان مصون أو أهل البيت المحترم',
      'صبور يملك نفسه عند الغضب',
      'واسع المعرفة والعلم',
      'جليل القدر وكبير الشأن',
    ],
    tileRack: buildTileRack(['كريم', 'حريم', 'حليم', 'عليم', 'عظيم', 'عقيم'], ['س', 'ب', 'د', 'ن', 'ف'], 'ar'),
  },
  {
    id: 'ar-07',
    title: 'دروب الغروب',
    words: ['قريب', 'غريب', 'غروب', 'حروب', 'دروب', 'هروب'],
    clues: [
      'بعيد عن وطنه أو غير مألوف',
      'اختفاء الشمس عند المساء',
      'معارك ونزاعات مسلحة',
      'طرق ومسالك ضيقة',
    ],
    tileRack: buildTileRack(['قريب', 'غريب', 'غروب', 'حروب', 'دروب', 'هروب'], ['س', 'م', 'ع', 'ن', 'ل'], 'ar'),
  },
  {
    id: 'ar-08',
    title: 'مسار النهار',
    words: ['نهار', 'مهار', 'منار', 'مسار', 'يسار', 'يسير'],
    clues: [
      'خيل فتية أو جمع مهارة في العمل',
      'معلم مضيء يرشد السائرين',
      'خط السير والاتجاه المحدد',
      'الجهة المقابلة لليمين',
    ],
    tileRack: buildTileRack(['نهار', 'مهار', 'منار', 'مسار', 'يسار', 'يسير'], ['ب', 'د', 'ق', 'ع', 'ل'], 'ar'),
  },
];

const PT_PUZZLES: PuzzleDefinition[] = [
  {
    id: 'pt-01',
    title: 'Teto e Meta',
    words: ['CASA', 'CAMA', 'LAMA', 'LATA', 'MATA', 'META'],
    clues: [
      'Móvel usado para dormir',
      'Mistura mole de terra e água',
      'Recipiente metálico fino',
      'Vegetação densa ou floresta',
    ],
    tileRack: buildTileRack(['CASA', 'CAMA', 'LAMA', 'LATA', 'MATA', 'META'], ['R', 'P', 'O', 'N', 'D'], 'pt'),
  },
  {
    id: 'pt-02',
    title: 'Lago do Campo',
    words: ['FOGO', 'JOGO', 'LOGO', 'LAGO', 'LADO', 'GADO'],
    clues: [
      'Atividade lúdica com regras',
      'Em breve ou imediatamente',
      'Grande massa de água rodeada por terra',
      'Face lateral ou direção oposta ao centro',
    ],
    tileRack: buildTileRack(['FOGO', 'JOGO', 'LOGO', 'LAGO', 'LADO', 'GADO'], ['M', 'R', 'P', 'S', 'E'], 'pt'),
  },
  {
    id: 'pt-03',
    title: 'Quinta da Padaria',
    words: ['PATO', 'GATO', 'RATO', 'RALO', 'ROLO', 'BOLO'],
    clues: [
      'Felino doméstico ágil',
      'Pequeno roedor de cauda longa',
      'Grelha de escoamento na pia ou chão',
      'Cilindro usado para estender massa ou pintar',
    ],
    tileRack: buildTileRack(['PATO', 'GATO', 'RATO', 'RALO', 'ROLO', 'BOLO'], ['M', 'S', 'C', 'N', 'E'], 'pt'),
  },
  {
    id: 'pt-04',
    title: 'Relógio da Vida',
    words: ['VIDA', 'VIRA', 'TIRA', 'MIRA', 'MORA', 'HORA'],
    clues: [
      'Muda de direção ou passa a ser',
      'Faixa estreita ou retira algo',
      'Ponto para onde se aponta o olhar',
      'Habita ou reside num lugar',
    ],
    tileRack: buildTileRack(['VIDA', 'VIRA', 'TIRA', 'MIRA', 'MORA', 'HORA'], ['C', 'S', 'L', 'P', 'N'], 'pt'),
  },
  {
    id: 'pt-05',
    title: 'Estrada e Roda',
    words: ['BOTA', 'ROTA', 'ROSA', 'RODA', 'MODA', 'MUDA'],
    clues: [
      'Trajeto ou caminho seguido',
      'Flor perfumada com espinhos',
      'Peça circular que gira num eixo',
      'Estilo popular em determinada época',
    ],
    tileRack: buildTileRack(['BOTA', 'ROTA', 'ROSA', 'RODA', 'MODA', 'MUDA'], ['L', 'P', 'C', 'N', 'E'], 'pt'),
  },
  {
    id: 'pt-06',
    title: 'Silêncio do Jogo',
    words: ['DADO', 'DEDO', 'MEDO', 'MODO', 'MUDO', 'TUDO'],
    clues: [
      'Parte articulada da mão ou do pé',
      'Sentimento de receio ou susto',
      'Maneira ou forma de fazer algo',
      'Que não fala ou sem som',
    ],
    tileRack: buildTileRack(['DADO', 'DEDO', 'MEDO', 'MODO', 'MUDO', 'TUDO'], ['L', 'R', 'S', 'P', 'A'], 'pt'),
  },
  {
    id: 'pt-07',
    title: 'Palco de Seda',
    words: ['PENA', 'CENA', 'SENA', 'SECA', 'SEDA', 'SEDE'],
    clues: [
      'Ato ou sequência num teatro ou filme',
      'Combinação de seis pontos ou rio francês',
      'Falta de chuva ou que perdeu a humidade',
      'Fio fino e brilhante tecido por bichos',
    ],
    tileRack: buildTileRack(['PENA', 'CENA', 'SENA', 'SECA', 'SEDA', 'SEDE'], ['L', 'R', 'M', 'O', 'T'], 'pt'),
  },
  {
    id: 'pt-08',
    title: 'Luto e Nota',
    words: ['LUXO', 'LUTO', 'LOTO', 'LOTA', 'NOTA', 'BOTA'],
    clues: [
      'Sentimento de pesar pela perda',
      'Flor aquática ou jogo de sorteio',
      'Enche completamente um espaço',
      'Registo escrito, moeda ou som musical',
    ],
    tileRack: buildTileRack(['LUXO', 'LUTO', 'LOTO', 'LOTA', 'NOTA', 'BOTA'], ['R', 'S', 'M', 'C', 'E'], 'pt'),
  },
];

const ZH_PUZZLES: PuzzleDefinition[] = [
  {
    id: 'zh-01',
    title: '骤雨晴岚',
    words: ['大风大浪', '大风大雨', '狂风大雨', '狂风暴雨', '狂风骤雨', '疾风骤雨'],
    clues: [
      '既刮强风又下倾盆大雨',
      '猛烈呼啸的大风夹着暴雨',
      '极为猛烈急促的风雨，常喻剧烈动荡',
      '猛烈而急骤的暴风雨',
    ],
    tileRack: buildTileRack(['大风大浪', '大风大雨', '狂风大雨', '狂风暴雨', '狂风骤雨', '疾风骤雨'], ['云', '雪', '雷', '山'], 'zh'),
  },
  {
    id: 'zh-02',
    title: '山水胜景',
    words: ['青山绿水', '青山碧水', '青山秀水', '名山秀水', '名山胜水', '名山胜景'],
    clues: [
      '青翠的山峦与碧绿澄澈的江水',
      '苍翠群山与清丽秀美的水色',
      '闻名遐迩的山岳与秀丽的河湖',
      '著名山峰与风景优美的水域',
    ],
    tileRack: buildTileRack(['青山绿水', '青山碧水', '青山秀水', '名山秀水', '名山胜水', '名山胜景'], ['风', '云', '花', '春'], 'zh'),
  },
  {
    id: 'zh-03',
    title: '清风朗月',
    words: ['风和日暖', '风和日丽', '风清日丽', '风清日朗', '风清月朗', '风清月明'],
    clues: [
      '微风和煦，阳光明媚的好天气',
      '微风清爽而日光灿烂',
      '清风吹拂，阳光明净开朗',
      '凉爽清风伴随明朗皎洁的月夜',
    ],
    tileRack: buildTileRack(['风和日暖', '风和日丽', '风清日丽', '风清日朗', '风清月朗', '风清月明'], ['山', '水', '天', '云'], 'zh'),
  },
  {
    id: 'zh-04',
    title: '山谷回环',
    words: ['千山万水', '千山万壑', '千岩万壑', '千岩万转', '千回万转', '千回百转'],
    clues: [
      '形容数不清的高山与深谷',
      '形容山峦峭壁众多、沟壑纵横',
      '路径在无数山岩间迂回盘旋',
      '形容曲折回环、反复思索',
    ],
    tileRack: buildTileRack(['千山万水', '千山万壑', '千岩万壑', '千岩万转', '千回万转', '千回百转'], ['里', '风', '路', '云'], 'zh'),
  },
  {
    id: 'zh-05',
    title: '无影无踪',
    words: ['无声无息', '无声无色', '无形无色', '无形无相', '无形无影', '无踪无影'],
    clues: [
      '没有声音也没有色彩，极度静默淡泊',
      '既无实体形状又无颜色可辨',
      '没有固定形体与外相',
      '看不见形体也找不到影子',
    ],
    tileRack: buildTileRack(['无声无息', '无声无色', '无形无色', '无形无相', '无形无影', '无踪无影'], ['空', '风', '光', '心'], 'zh'),
  },
  {
    id: 'zh-06',
    title: '言辞微澜',
    words: ['花言巧语', '甜言巧语', '甜言蜜语', '轻言蜜语', '轻言细语', '轻言软语'],
    clues: [
      '动听却带有讨好意味的巧言',
      '像蜜糖般甘甜动听的话语',
      '语气轻柔又甜蜜的话语',
      '轻声细气地温柔交谈',
    ],
    tileRack: buildTileRack(['花言巧语', '甜言巧语', '甜言蜜语', '轻言蜜语', '轻言细语', '轻言软语'], ['千', '万', '心', '笑'], 'zh'),
  },
  {
    id: 'zh-07',
    title: '和煦春光',
    words: ['春风和气', '春风和畅', '惠风和畅', '惠风和煦', '暖风和煦', '暖阳和煦'],
    clues: [
      '春风轻柔顺畅地吹拂',
      '柔和的微风温暖而舒畅',
      '柔和的春风带着融融暖意',
      '温柔的暖风吹拂使人舒适',
    ],
    tileRack: buildTileRack(['春风和气', '春风和畅', '惠风和畅', '惠风和煦', '暖风和煦', '暖阳和煦'], ['日', '月', '花', '云'], 'zh'),
  },
  {
    id: 'zh-08',
    title: '章法有致',
    words: ['有头有脑', '有头有尾', '有头有脸', '有眉有脸', '有眉有眼', '有板有眼'],
    clues: [
      '做事有始有终、条理完整',
      '在众人面前很有体面和威望',
      '轮廓眉目清晰可见、有模有样',
      '神情或事态眉目分明、栩栩如生',
    ],
    tileRack: buildTileRack(['有头有脑', '有头有尾', '有头有脸', '有眉有脸', '有眉有眼', '有板有眼'], ['心', '声', '色', '口'], 'zh'),
  },
];

export const LOCALIZED_PUZZLES: Record<SupportedLanguage, PuzzleDefinition[]> = {
  en: PUZZLES,
  es: ES_PUZZLES,
  tr: TR_PUZZLES,
  az: AZ_PUZZLES,
  fr: FR_PUZZLES,
  ru: RU_PUZZLES,
  de: DE_PUZZLES,
  ar: AR_PUZZLES,
  pt: PT_PUZZLES,
  zh: ZH_PUZZLES,
};

export function getPuzzlesForLanguage(lang: SupportedLanguage = 'en'): PuzzleDefinition[] {
  return LOCALIZED_PUZZLES[lang] ?? PUZZLES;
}

// Anchor epoch: 2026-01-01 = Puzzle #1
const EPOCH_MS = Date.UTC(2026, 0, 1);

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getPuzzleNumber(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return 1;
  const targetMs = Date.UTC(y, m - 1, d);
  const diffDays = Math.floor((targetMs - EPOCH_MS) / 86_400_000);
  return Math.max(1, diffDays + 1);
}

export function getDailyPuzzle(
  dateKey: string,
  lang: SupportedLanguage = 'en',
): { puzzle: PuzzleDefinition; puzzleNumber: number } {
  const puzzleNumber = getPuzzleNumber(dateKey);
  const list = getPuzzlesForLanguage(lang);
  // Offset so 2026-11-26 (#330) starts on index 0 ('Thermal Shift': COLD -> WARM for EN)
  const index = ((puzzleNumber - 330) % list.length + list.length) % list.length;
  return {
    puzzle: list[index],
    puzzleNumber,
  };
}
