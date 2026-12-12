import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, MonitorPlay, Play, ShieldCheck } from 'lucide-react';
import { titleDetails } from '../services/movies/tmdb';
import { ErrorState, Loading } from '../components/States';

const providerGroups = [
  ['flatrate', 'Подписка'],
  ['free', 'Бесплатно'],
  ['ads', 'С рекламой'],
  ['rent', 'Аренда'],
  ['buy', 'Покупка']
];

function countryName(code) {
  try { return new Intl.DisplayNames(['ru'], { type: 'region' }).of(code) || code; }
  catch { return code; }
}

export default function Watch() {
  const { type, id } = useParams();
  const [title, setTitle] = useState(null);
  const [error, setError] = useState('');
  const [country, setCountry] = useState('PL');

  useEffect(() => {
    let active = true;
    setTitle(null);
    setError('');
    titleDetails(type, id)
      .then(data => { if (active) setTitle(data); })
      .catch(() => { if (active) setError('Не удалось загрузить доступность просмотра. Попробуйте ещё раз.'); });
    return () => { active = false; };
  }, [type, id]);

  const regions = useMemo(() => Object.entries(title?.watchProviders || {})
    .filter(([, value]) => value?.link && providerGroups.some(([key]) => value[key]?.length))
    .map(([code]) => code), [title]);
  const region = regions.includes(country) ? country : regions.includes('PL') ? 'PL' : regions[0];
  const availability = title?.watchProviders?.[region];
  const trailer = title?.videos?.find(video => video.site === 'YouTube' && video.type === 'Trailer' && video.official)
    || title?.videos?.find(video => video.site === 'YouTube' && video.type === 'Trailer');

  if (error) return <main className="page-shell"><ErrorState message={error}/></main>;
  if (!title) return <main className="page-shell"><Loading label="Загружаем доступность просмотра…"/></main>;

  return <main className="page-shell watch-page">
    <Link className="back-link" to={`/${type}/${id}`}><ArrowLeft size={16}/> К ОПИСАНИЮ</Link>
    <header className="watch-heading">
      <div className="page-kicker"><MonitorPlay size={15}/> ВАРИАНТЫ ПРОСМОТРА</div>
      <h1>{title.title}</h1>
      <p className="page-subtitle">Официальный трейлер и ссылки на лицензированные сервисы.</p>
    </header>

    {trailer ? <section className="watch-trailer" aria-label="Официальный трейлер">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(trailer.key)}`}
        title={`${title.title} — официальный трейлер`}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
      <p><Play size={14}/> {trailer.name || 'Официальный трейлер'}</p>
    </section> : <div className="watch-empty"><MonitorPlay size={30}/><span>Официальный трейлер для этого фильма не найден.</span></div>}

    <section className="watch-availability">
      <div className="watch-availability-heading">
        <div><h2>Где посмотреть фильм</h2><p>Доступность предоставлена TMDB / JustWatch.</p></div>
        {regions.length > 0 && <label>Страна
          <select value={region} onChange={event => setCountry(event.target.value)}>
            {regions.map(code => <option value={code} key={code}>{countryName(code)}</option>)}
          </select>
        </label>}
      </div>
      {availability ? <>
        <div className="watch-provider-groups">
          {providerGroups.map(([key, label]) => availability[key]?.length > 0 && <div className="watch-provider-group" key={key}>
            <h3>{label}</h3>
            <div className="watch-providers">{availability[key].map(provider => <a
              className="watch-provider"
              key={`${key}-${provider.provider_id}`}
              href={availability.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              {provider.logo_path && <img src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`} alt="" loading="lazy"/>}
              <span>{provider.provider_name}</span><ExternalLink size={14}/>
            </a>)}</div>
          </div>)}
        </div>
        <p className="watch-legal-note"><ShieldCheck size={15}/> Фильм откроется на сайте выбранного сервиса; подписка или оплата могут потребоваться.</p>
      </> : <div className="watch-empty"><ShieldCheck size={25}/><span>Для этого региона нет данных о легальных сервисах. Выберите другую страну или проверьте позже.</span></div>}
    </section>
  </main>;
}
