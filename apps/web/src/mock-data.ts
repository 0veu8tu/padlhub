import type { Training, TrainingFilters } from './types';

export const stations = [
  'Нагатинская',
  'Нагатинская Премиум',
  'Селигерская',
  'Сколково',
  'Терехово',
  'Ясенево',
];

export const categories = [
  'Сплит D+ (90 минут)',
  'Академия Взрослые Групповая тренировка D',
  'Игра+Тренер. Уровень D',
  'Сплит C',
  'Групповая тренировка уровень D+',
  'Игра+Тренер. Уровень C',
  'Групповая тренировка уровень C/C+',
  'Игра+Тренер. Уровень D+',
  'Групповая тренировка уровень D',
  'Сплит D',
];

export const mockFilters: TrainingFilters = {
  cities: ['Москва'],
  stations,
};

const templates = [
  { startTime: '10:00', duration: 90, title: 'Первая пробная: Сплит D+', category: categories[0], trainer: 'Артём Никитин', station: 'Сколково', level: 'D+', capacity: 6, booked: 4 },
  { startTime: '11:30', duration: 60, title: 'Первая пробная: Академия взрослые', category: categories[1], trainer: 'Надежда Казакова', station: 'Нагатинская', level: 'D', capacity: 6, booked: 2 },
  { startTime: '13:00', duration: 90, title: 'Первая пробная: Игра + Тренер', category: categories[2], trainer: 'Олег Рембо', station: 'Терехово', level: 'D', capacity: 8, booked: 8 },
  { startTime: '15:30', duration: 60, title: 'Первая пробная: Сплит C', category: categories[3], trainer: 'Кирилл Твердохлеб', station: 'Селигерская', level: 'C', capacity: 6, booked: 5 },
  { startTime: '17:00', duration: 60, title: 'Первая пробная: Групповая D+', category: categories[4], trainer: 'Дмитрий Григорьев', station: 'Ясенево', level: 'D+', capacity: 6, booked: 3 },
  { startTime: '18:30', duration: 90, title: 'Первая пробная: Игра + Тренер', category: categories[5], trainer: 'Александра Белова', station: 'Нагатинская Премиум', level: 'C', capacity: 4, booked: 1 },
  { startTime: '19:00', duration: 60, title: 'Первая пробная: Групповая C/C+', category: categories[6], trainer: 'Екатерина Морозова', station: 'Нагатинская', level: 'C/C+', capacity: 6, booked: 3 },
  { startTime: '20:00', duration: 60, title: 'Первая пробная: Групповая D', category: categories[8], trainer: 'Артём Никитин', station: 'Сколково', level: 'D', capacity: 8, booked: 6 },
  { startTime: '20:30', duration: 60, title: 'Первая пробная: Игра + Тренер', category: categories[7], trainer: 'Михаил Соколов', station: 'Ясенево', level: 'D+', capacity: 6, booked: 2 },
  { startTime: '21:00', duration: 60, title: 'Первая пробная: Сплит D', category: categories[9], trainer: 'Олег Рембо', station: 'Терехово', level: 'D', capacity: 4, booked: 1 },
];

export const createMockTrainings = (date: string): Training[] => {
  const day = Number(date.slice(-2));
  return templates.map((template, index) => ({
      ...template,
      _id: `${date}-${index}`,
      date,
      city: 'Москва',
      booked: Math.min(template.capacity, template.booked + ((day + index) % 2)),
  }));
};
