import type { Training, TrainingFilters } from './types';
import { createMockTrainings, mockFilters } from './mock-data';

const delay = () => new Promise((resolve) => window.setTimeout(resolve, 650));

export const getTrainings = async (date: string, city: string, station: string): Promise<Training[]> => {
  await delay();
  return createMockTrainings(date).filter((training) => {
    const cityMatches = !city || training.city === city;
    const stationMatches = !station || training.station === station;
    return cityMatches && stationMatches;
  });
};

export const getFilters = async (): Promise<TrainingFilters> => {
  await delay();
  return mockFilters;
};
