import { apiClient } from '../../api/client';
import type { UserResponse } from '../../api/client';

/**
 * Регистрация участника через MayWalk API: POST /user/register.
 *
 * Сервер возвращает 201 (UserResponse) либо 400/409 c ErrorResponse
 * { code, message }. Коды доменных ошибок известны из internal/user/domain
 * бэкенда — превращаем их в понятные русские подсказки у нужного поля,
 * чтобы пользователь не разбирался в англоязычных message от API.
 */

export type RegisterInput = {
  /** В форме называется «логин», в API идёт полем name. */
  name: string;
  email: string;
  password: string;
};

export type RegisterFieldErrors = Partial<
  Record<'login' | 'email' | 'password' | 'consent', string>
>;

export type RegisterResult =
  | { ok: true; user: UserResponse }
  | { ok: false; fieldErrors: RegisterFieldErrors; message: string };

const FIELD_BY_CODE: Record<string, keyof RegisterFieldErrors> = {
  'user.name.invalid': 'login',
  'user.email.invalid': 'email',
  'user.password.too_weak': 'password',
};

const MESSAGE_BY_CODE: Record<string, string> = {
  'user.name.invalid': 'Логин: только буквы, цифры и символы «_» и «-».',
  'user.email.invalid': 'Проверьте адрес электронной почты.',
  'user.password.too_weak': 'Пароль должен быть не короче 5 символов.',
};

export function mapRegisterError(
  status: number,
  body: unknown,
): { ok: false; fieldErrors: RegisterFieldErrors; message: string } {
  const code = extractErrorCode(body);
  const field = code ? FIELD_BY_CODE[code] : undefined;
  const message =
    (code ? (MESSAGE_BY_CODE[code] ?? extractErrorMessage(body)) : undefined) ??
    extractErrorMessage(body) ??
    fallbackByStatus(status);

  return {
    ok: false,
    fieldErrors: field ? { [field]: message } : {},
    message,
  };
}

function extractErrorCode(body: unknown): string | undefined {
  if (typeof body === 'object' && body !== null && 'code' in body) {
    const code = (body as { code?: unknown }).code;
    if (typeof code === 'string') {
      return code;
    }
  }
  return undefined;
}

function extractErrorMessage(body: unknown): string | undefined {
  if (typeof body === 'object' && body !== null && 'message' in body) {
    const message = (body as { message?: unknown }).message;
    if (typeof message === 'string' && message) {
      return message;
    }
  }
  return undefined;
}

function fallbackByStatus(status: number): string {
  if (status === 409) {
    return 'Такая почта уже зарегистрирована.';
  }
  if (status >= 500) {
    return 'Сервер недоступен. Попробуйте позже.';
  }
  if (status === 0) {
    return 'Нет связи с сервером. Проверьте подключение.';
  }
  return 'Не удалось создать аккаунт. Проверьте данные.';
}

/**
 * POST /user/register: успешная регистрация НЕ создаёт сессию —
 * вход выполняется отдельно (POST /user/login, см. спеку).
 */
export async function apiRegisterUser(input: RegisterInput): Promise<RegisterResult> {
  let result;
  try {
    result = await apiClient.POST('/user/register', { body: input });
  } catch {
    // сетевой отказ (fetch бросает только в этом случае)
    return mapRegisterError(0, null);
  }

  if (result.response.status === 201 && result.data) {
    return { ok: true, user: result.data };
  }

  // result.error уже распарсен openapi-fetch по контракту ErrorResponse
  return mapRegisterError(result.response.status, result.error ?? null);
}
