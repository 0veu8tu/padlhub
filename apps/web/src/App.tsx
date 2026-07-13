import { useEffect, useMemo, useState } from 'react';
import { getFilters, getTrainings } from './api';
import { CalendarIcon, CloseIcon, LocationIcon, RefreshIcon, UsersIcon } from './icons';
import { categories } from './mock-data';
import type { Training, TrainingFilters } from './types';

const weekdays = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
const monthFormatter = new Intl.DateTimeFormat('ru-RU', { month: 'short' });
const fullDateFormatter = new Intl.DateTimeFormat('ru-RU', { weekday: 'short', day: 'numeric', month: 'long' });

const localDate = (date: Date) => {
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
};

const parseDate = (value: string) => new Date(`${value}T12:00:00`);

const initials = (name: string) => name.split(' ').map((part) => part[0]).join('').slice(0, 2);

function App() {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const initialDate = params.get('4lGIgL_date') || localDate(new Date());
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [city] = useState('Москва');
  const [station, setStation] = useState('');
  const [category, setCategory] = useState('');
  const [filters, setFilters] = useState<TrainingFilters>({ cities: [], stations: [] });
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [selectedTraining, setSelectedTraining] = useState<Training | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const dates = useMemo(() => {
    const start = parseDate(initialDate);
    return Array.from({ length: 14 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, [initialDate]);

  const displayedTrainings = useMemo(
    () => category ? trainings.filter((training) => training.category === category) : trainings,
    [category, trainings],
  );

  useEffect(() => {
    getFilters().then(setFilters).catch(() => undefined);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getTrainings(selectedDate, city, station)
      .then((items) => active && setTrainings(items))
      .catch((reason: Error) => active && setError(reason.message))
      .finally(() => active && setLoading(false));

    const query = new URLSearchParams();
    query.set('4lGIgL_date', selectedDate);
    query.set('4lGIgL_city', city);
    window.history.replaceState(null, '', `?${query}`);
    return () => {
      active = false;
    };
  }, [selectedDate, city, station, reloadKey]);

  return (
    <main>
      <section className="schedule">
        <div className="brand">
          <img src="https://static.tildacdn.com/tild6531-3637-4839-b863-313965393264/logo_hab_black.svg" alt="Падл ХАБ" />
        </div>
        <header className="topbar">
          <h1>Первые пробные тренировки</h1>
        </header>

        <div className="date-strip" aria-label="Выбор даты">
          {dates.map((date) => {
            const value = localDate(date);
            const selected = value === selectedDate;
            return (
              <button className={`date-item${selected ? ' selected' : ''}`} type="button" key={value} onClick={() => setSelectedDate(value)} aria-pressed={selected}>
                <span className="weekday">{weekdays[date.getDay()]}</span>
                <span className="month">{monthFormatter.format(date).replace('.', '')}</span>
                <strong>{date.getDate()}</strong>
              </button>
            );
          })}
        </div>

        <div className="filters">
          <label>
            <span>Город</span>
            <select value={city} disabled>
              <option>Москва</option>
            </select>
          </label>
          <label>
            <span>Станция</span>
            <select value={station} onChange={(event) => setStation(event.target.value)}>
              <option value="">Все станции</option>
              {filters.stations.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <button className="refresh" type="button" onClick={() => setReloadKey((key) => key + 1)} aria-label="Обновить">
            <RefreshIcon />
          </button>
        </div>

        <div className="category-filter" aria-label="Выбор направления">
          <button className={!category ? 'active' : ''} type="button" onClick={() => setCategory('')}>Все направления</button>
          {categories.map((item) => (
            <button className={category === item ? 'active' : ''} type="button" key={item} onClick={() => setCategory(item)}>{item}</button>
          ))}
        </div>

        <div className="result-heading">
          <div>
            <span className="eyebrow">Расписание</span>
            <h2>{fullDateFormatter.format(parseDate(selectedDate))}</h2>
          </div>
          {!loading && !error && <span className="count">{displayedTrainings.length} {displayedTrainings.length === 1 ? 'тренировка' : 'тренировок'}</span>}
        </div>

        {error && <div className="state error">{error}<button type="button" onClick={() => setReloadKey((key) => key + 1)}>Повторить</button></div>}
        {!loading && !error && displayedTrainings.length === 0 && <div className="state empty"><strong>На эту дату нет тренировок</strong><span>Выберите другой день, станцию или направление</span></div>}

        <div className="cards">
          {displayedTrainings.map((training) => {
            const available = training.capacity - training.booked;
            const percentage = Math.round((training.booked / training.capacity) * 100);
            return (
              <article className="training" key={training._id}>
                <div className="trainer-row">
                  <span className="avatar">{initials(training.trainer)}</span>
                  <div><strong>{training.trainer}</strong><span>{training.station}</span></div>
                  <span className="dots">···</span>
                </div>
                <div className="training-card">
                  <div className="tag">◇ Пробная тренировка</div>
                  <h3>{training.title}</h3>
                  <div className="meta">
                    <span><CalendarIcon />{training.startTime}, {training.duration} мин</span>
                    <span><LocationIcon />{training.station}</span>
                    <span><UsersIcon />{training.level}</span>
                  </div>
                  <div className="capacity">
                    <div className="bar"><span style={{ width: `${percentage}%` }} /></div>
                    <div className="capacity-label"><span><b>{training.booked}</b>/{training.capacity} участников</span><span>осталось: <b>{available} {available === 1 ? 'место' : 'мест'}</b></span></div>
                  </div>
                  <button className="open" type="button" onClick={() => setSelectedTraining(training)}>Открыть</button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {loading && (
        <div className="loading-screen" role="status" aria-live="polite">
          <img src="https://static.tildacdn.com/tild6531-3637-4839-b863-313965393264/logo_hab_black.svg" alt="" />
          <div className="loading-orbit"><span /></div>
          <strong>Собираем расписание</strong>
          <small>Первые пробные тренировки</small>
        </div>
      )}

      {selectedTraining && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setSelectedTraining(null)}>
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onMouseDown={(event) => event.stopPropagation()}>
            <button className="modal-close" type="button" onClick={() => setSelectedTraining(null)} aria-label="Закрыть"><CloseIcon /></button>
            <span className="modal-tag">Первая пробная</span>
            <h2 id="modal-title">{selectedTraining.title}</h2>
            <div className="modal-grid">
              <div><span>Дата и время</span><strong>{fullDateFormatter.format(parseDate(selectedTraining.date))}, {selectedTraining.startTime}</strong></div>
              <div><span>Станция</span><strong>{selectedTraining.station}</strong></div>
              <div><span>Тренер</span><strong>{selectedTraining.trainer}</strong></div>
              <div><span>Места</span><strong>{selectedTraining.capacity - selectedTraining.booked} из {selectedTraining.capacity} свободно</strong></div>
            </div>
            <button className="modal-action" type="button" onClick={() => setSelectedTraining(null)}>Понятно</button>
          </section>
        </div>
      )}
    </main>
  );
}

export default App;
