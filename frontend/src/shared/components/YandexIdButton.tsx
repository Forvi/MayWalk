import { API_BASE_URL } from '../../api/client';
import yandexIdButton from '../../assets/images/yandex-id-button.svg';

/**
 * «Войти через Яндекс ID»: фирменная кнопка из набора Яндекс ID
 * (assets/images/yandex-id-button.svg, текст в кривых — поэтому alt обязателен).
 * Это обычная ссылка на бэкенд, который выполняет редирект в Яндекс
 * (GET /user/signin/yandex). Обратный адрес после входа — технический роут
 * бэкенда, фронт в нём не участвует. Сессия ставится бэкендом в cookie,
 * поэтому это переход, а не fetch-запрос.
 */
export function YandexIdButton() {
  return (
    <a className="yandex-button" href={`${API_BASE_URL}/user/signin/yandex`}>
      <img
        className="yandex-button-image"
        src={yandexIdButton}
        alt="Войти через Яндекс ID"
        width={300}
        height={44}
      />
    </a>
  );
}
