import markPng from '../../assets/images/walk/mark.png';
import logoPng from '../../assets/images/walk/logo.png';
import hikerPng from '../../assets/images/walk/hiker.png';
import partnerMotivPng from '../../assets/images/walk/partnerMotiv.png';
import partner66Png from '../../assets/images/walk/partner66.png';

/**
 * Данные вёрстки 2027 (mayprogulka-html-2027 дизайнера): каталог маршрутов,
 * информационные страницы, образцы участников. Тексты перенесены дословно.
 * Контент designer-движка (publicViews/participantViews/staffViews) конвертирован
 * в React-компоненты без изменения разметки и классов.
 */

export type WalkRoute = {
  id: string;
  name: string;
  distance: string;
  year: number;
  description: string;
  features: string[];
  points: string[];
  source: string;
};

export const ROUTE_CATALOG: WalkRoute[] = [
  {
    id: 'iset-2026',
    name: 'Исетский променад',
    distance: '15',
    year: 2026,
    description:
      'Городская дистанция по центру Екатеринбурга. Маршрут шёл через Харитоновский парк, мимо ДИВС и Исторического сквера к набережной Исети, затем к финишу у УрФУ.',
    features: ['Городские тротуары и набережная', 'Харитоновский парк', 'Исторический сквер'],
    points: ['Старт', 'КП 6', 'КП 7', 'КП 8', 'Финиш'],
    source: 'https://mayprogulka.ru/about/distance/',
  },
  {
    id: 'shartash-2026',
    name: 'Шарташская кругосветка',
    distance: '18',
    year: 2026,
    description: 'Лесной маршрут вокруг озера Шарташ по тропам одноимённого лесопарка.',
    features: ['Лесные тропы', 'Озеро Шарташ', 'Два контрольных пункта'],
    points: ['Старт', 'КП 1', 'КП 5', 'Финиш'],
    source: 'https://mayprogulka.ru/about/distance/',
  },
  {
    id: 'motiv-2026',
    name: 'Любилейный Мотив',
    distance: '30+3',
    year: 2026,
    description:
      'Из Екатеринбурга через Каменные палатки и Калиновский лесопарк к горе Лиственной. Обратная часть проходила через Калиновку и по берегам Шарташа.',
    features: ['Шарташские каменные палатки', 'Калиновский лесопарк', 'Гора Лиственная'],
    points: ['Старт', 'КП 1', 'КП 2', 'КП 5', 'Финиш'],
    source: 'https://mayprogulka.ru/about/distance/',
  },
  {
    id: 'classic-2026',
    name: 'Классика',
    distance: '50',
    year: 2026,
    description:
      'Длинная лесная дистанция через Каменные палатки, берега Шарташа и гору Лиственную к Берёзовским пескам. Обратно участники шли через Калиновку.',
    features: ['Лесной маршрут', 'Берёзовские пески', 'Пять контрольных пунктов'],
    points: ['Старт', 'КП 1', 'КП 2', 'КП 3', 'КП 4', 'КП 5', 'Финиш'],
    source: 'https://mayprogulka.ru/about/distance/',
  },
  {
    id: 'city-2025',
    name: 'Городской маршрут',
    distance: '14',
    year: 2025,
    description:
      'Дистанция по центру города через набережную Исети, парк имени Павлика Морозова и метеогорку к финишу возле УрФУ.',
    features: ['Центр Екатеринбурга', 'Парк имени Павлика Морозова', 'Сквер имени Александра Канделя'],
    points: ['Старт', 'КП 7 · сквер Канделя', 'КП 8 · метеогорка', 'Финиш'],
    source: 'https://mayprogulka.ru/archive/routes_archive/routes2025/',
  },
  {
    id: 'novokoltsovskiy-2025',
    name: 'В район Новокольцовский',
    distance: '33',
    year: 2025,
    description:
      'Из города через Синие камни и восточную часть Санаторного лесопарка к кампусу УрФУ. Обратный путь проходил через Лесопарк Лесоводов России и метеогорку.',
    features: ['Санаторный лесопарк', 'Новый кампус УрФУ', 'Лесопарк Лесоводов России'],
    points: ['Старт', 'КП 4 · клуб «Паровоз»', 'КП 5 · Новокольцовский', 'КП 6 · Трёхозерка', 'КП 8 · метеогорка', 'Финиш'],
    source: 'https://mayprogulka.ru/archive/routes_archive/routes2025/',
  },
];

/** Метрики маршрутов: цветовые тона карточек (metricTones из движка дизайнера). */
export const ROUTE_TONES: Record<string, string> = {
  'iset-2026': 'yellow',
  'shartash-2026': 'orange',
  'motiv-2026': 'cyan',
  'classic-2026': 'green',
  'city-2025': 'yellow',
  'novokoltsovskiy-2025': 'cyan',
};

export const ASSETS = {
  mark: markPng,
  logo: logoPng,
  hiker: hikerPng,
  partnerMotiv: partnerMotivPng,
  partner66: partner66Png,
} as const;

export type WalkAssetKey = keyof typeof ASSETS;

export const OFFICIAL_LINKS = {
  archive: 'https://mayprogulka.ru/archive/routes_archive/',
  archive2025: 'https://mayprogulka.ru/archive/routes_archive/routes2025/',
  routes: 'https://mayprogulka.ru/about/distance/',
  safety: 'https://mayprogulka.ru/pravila',
  tips: 'https://mayprogulka.ru/about/sovets/',
  organizers: 'https://mayprogulka.ru/org/org',
  privacy: 'https://mayprogulka.ru/about/pdpol/',
  offer: 'https://mayprogulka.ru/dogovor/',
  vk: 'https://vk.com/mayprogulka',
} as const;

export const ORGANIZER_EMAIL = 'mayprogulka@yandex.ru';

export const HISTORIC_SPONSORS = [
  { name: 'Мотив', url: 'https://www.motivtelecom.ru/', assetKey: 'partnerMotiv' as WalkAssetKey },
  { name: '66.RU', url: 'https://66.ru/', assetKey: 'partner66' as WalkAssetKey },
];

export const FAQ_QUESTIONS: Array<[string, string]> = [
  ['Как принять участие?', 'Оформите анкету в личном кабинете и выберите маршрут. После оплаты распечатайте и подпишите анкету.'],
  ['Можно записать несколько человек?', 'Да. В одном кабинете можно добавить нескольких участников. У каждого будет своя анкета и свой маршрут.'],
  ['Когда опубликуют маршруты?', 'Описание дистанций и расписание появятся после утверждения программы сезона. Пока можно посмотреть архив прошлых прогулок.'],
  ['Зачем нужна бумажная анкета?', 'На старте по подписанной анкете выдают карту выбранного маршрута. Возьмите распечатку с собой.'],
  ['Где узнать время старта?', 'Когда расписание утвердят, в разделе «Место старта» появятся интервалы для каждой дистанции.'],
  ['Что делать, если я хочу сойти с маршрута?', 'Сообщите организаторам на контрольном пункте. Контакт для связи указан на карте маршрута.'],
];

export const PREPARATION: Array<[string, string]> = [
  ['До старта', 'Выберите дистанцию, заполните анкету и внесите стартовый взнос. Распечатайте и подпишите анкету.'],
  ['На старте', 'Предъявите анкету, получите карту и проверьте контрольные пункты своего маршрута.'],
  ['На маршруте', 'Отмечайтесь на контрольных пунктах. Учитывайте время закрытия финиша и держите карту под рукой.'],
  ['На финише', 'Сделайте финишную отметку и получите знак участника.'],
];

export const INFO_PAGES: Array<[string, string, string]> = [
  ['participants', 'Участникам', 'Что сделать до старта, на дистанции и на финише'],
  ['start', 'Место старта', 'Адрес и время работы площадки'],
  ['map-pickup', 'Выдача карт', 'Где и как получить карту дистанции'],
  ['fees', 'Об оплате участия', 'Стартовые взносы и оплата в кабинете'],
  ['fire-safety', 'Пожарная безопасность', 'Правила для участников лесных дистанций'],
  ['faq', 'Частые вопросы', 'Регистрация, участие и выбор маршрута'],
  ['tips', 'Советы в дорогу', 'Обувь, одежда и вещи на дистанцию'],
  ['organizers', 'Организаторы', 'Команда прогулки и контакты'],
  ['insurance', 'Страхование', 'Сведения об условиях страхования'],
];

export const INFO_TITLES: Record<string, string> = {
  participants: 'Участникам',
  start: 'Место старта',
  'map-pickup': 'Выдача карт',
  fees: 'Об оплате участия',
  'fire-safety': 'Правила пожарной безопасности',
  faq: 'Частые вопросы',
  tips: 'Советы в дорогу',
  organizers: 'Организаторы',
  insurance: 'Страхование участников',
};

export const PAGE_TITLES: Record<string, string> = {
  home: 'Майская прогулка',
  route: 'Маршрут',
  info: 'О прогулке',
  stats: 'Майская прогулка в цифрах',
  cabinet: 'Личный кабинет',
  questionnaire: 'Анкета участника',
  history: 'История участий',
  payment: 'Оплата участия',
  print: 'Анкеты для печати',
  organizer: 'Кабинет организатора',
  checkpoint: 'Отметки на контрольном пункте',
  paper: 'Ввод бумажных анкет',
  match: 'Сопоставление анкеты и карты',
  numbers: 'Присвоение номеров',
  progress: 'Прохождение маршрута',
  admin: 'Управление участниками и сайтом',
};

/* ─── Участники (образцы из initialState дизайнера — для демонстрации вёрстки) ─── */

export type WalkMark = { point: string; at: string };

export type WalkParticipant = {
  accountId: string;
  firstName: string;
  lastName: string;
  middleName: string;
  birthDate: string;
  email: string;
  phone: string;
  city: string;
  university: string;
  profession: string;
  routeId: string;
  participationCount: number;
  formNo: string;
  participantNo: string;
  mapNo: string;
  groupId: string;
  groupNo: string;
  paid: boolean;
  id?: string;
  marks?: WalkMark[];
};

const marks = (...points: string[]): WalkMark[] =>
  points.map((point, index) => ({ point, at: `2026-05-17T${String(8 + index).padStart(2, '0')}:10:00+05:00` }));

const sampleGroup = {
  accountId: 'records',
  groupId: 'family-101',
  groupNo: '101',
  routeId: 'shartash-2026',
  city: 'Екатеринбург',
  paid: true,
};

const blankParticipant: Omit<WalkParticipant, 'marks' | 'id'> = {
  accountId: 'local',
  firstName: '',
  lastName: '',
  middleName: '',
  birthDate: '',
  email: '',
  phone: '',
  city: '',
  university: '',
  profession: '',
  routeId: '',
  participationCount: 1,
  formNo: '',
  participantNo: '',
  mapNo: '',
  groupId: '',
  groupNo: '',
  paid: false,
};

/** Образцы участников дизайнера (initialState): staff-вёрстка и кабинет показывают их. */
export const SAMPLE_PARTICIPANTS: WalkParticipant[] = [
  { ...blankParticipant, ...sampleGroup, id: 'walk-1011', firstName: 'Анна', lastName: 'Соколова', birthDate: '1995-03-15', formNo: 'MP-01001', participantNo: '1001', mapNo: '20270001001', marks: marks('start', 'cp1') },
  { ...blankParticipant, ...sampleGroup, id: 'walk-1012', firstName: 'Михаил', lastName: 'Соколов', birthDate: '1989-06-18', formNo: 'MP-01002', participantNo: '1002', mapNo: '20270001002', marks: marks('start') },
  { ...blankParticipant, id: 'walk-1013', firstName: 'Ирина', lastName: 'Морозова', birthDate: '1993-07-14', city: 'Екатеринбург', routeId: 'iset-2026', formNo: 'MP-01003', participantNo: '1003', mapNo: '20270001003', marks: marks('start', 'cp1', 'cp2', 'finish'), paid: true },
  { ...blankParticipant, id: 'walk-1014', firstName: 'Елена', lastName: 'Волкова', city: 'Берёзовский', routeId: 'iset-2026', formNo: 'MP-01004', groupId: 'family-pending', marks: [] },
  { ...blankParticipant, id: 'walk-1015', firstName: 'Даниил', lastName: 'Волков', city: 'Берёзовский', routeId: 'iset-2026', formNo: 'MP-01005', groupId: 'family-pending', marks: [] },
  { ...blankParticipant, id: 'walk-1016', firstName: 'Олег', lastName: 'Крылов', city: 'Екатеринбург', routeId: 'classic-2026', formNo: 'MP-01006', marks: [] },
].map((item) => ({ ...item, marks: item.marks ?? [] })) as WalkParticipant[];

export const SAMPLE_HISTORY = [
  {
    id: 'history-2025-local',
    accountId: 'local',
    year: 2025,
    firstName: 'Анна',
    lastName: 'Соколова',
    middleName: 'Игоревна',
    birthDate: '1995-03-15',
    city: 'Екатеринбург',
    university: 'Уральский федеральный университет',
    profession: 'Дизайнер',
    routeId: 'city-2025',
    participationCount: 2,
  },
];

export const SAMPLE_EVENT = {
  year: 2027,
  title: 'Майская прогулка',
  date: '',
  place: '',
  schedule: [] as string[],
  sponsors: [] as string[],
  publicStats: [] as string[],
  disclaimer: '',
  questionnaireText: '',
  routeLabels: {} as Record<string, string>,
  pages: {} as Record<string, string>,
};

export type WalkState = {
  selectedRouteId: string;
  event: typeof SAMPLE_EVENT;
  participants: WalkParticipant[];
  history: typeof SAMPLE_HISTORY;
  orders: unknown[];
  ui: Record<string, unknown>;
};

/** Статическое состояние для вёрстки: как initialState дизайнера, но участники — образцы. */
export function makeWalkState(kind: 'public' | 'staff'): WalkState {
  return {
    selectedRouteId: '',
    event: { ...SAMPLE_EVENT },
    participants: SAMPLE_PARTICIPANTS,
    history: kind === 'public' ? SAMPLE_HISTORY : [],
    orders: [],
    ui: {},
  };
}

export const FMT_NUMBER = (value: number): string => new Intl.NumberFormat('ru-RU').format(value);

export function routeTotals(participants: WalkParticipant[], routeId = '') {
  let registered = 0;
  let started = 0;
  let finished = 0;
  for (const person of participants) {
    if (routeId && person.routeId !== routeId) continue;
    registered++;
    const points = (person.marks ?? []).map((mark) => mark.point);
    if (points.some((point) => /^(?:start|cp\d+|finish)$/.test(point))) started++;
    if (points.includes('finish')) finished++;
  }
  return { registered, started, finished, onRoute: started - finished };
}
