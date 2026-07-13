export type Training = {
  _id: string;
  date: string;
  startTime: string;
  duration: number;
  title: string;
  category: string;
  trainer: string;
  station: string;
  city: string;
  level: string;
  capacity: number;
  booked: number;
};

export type TrainingFilters = {
  cities: string[];
  stations: string[];
};
