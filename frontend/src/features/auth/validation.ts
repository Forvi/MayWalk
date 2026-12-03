/**
 * Валидация форм. База — src/auth-state.js из дизайн-макета (тексты
 * ошибок дизайнера сохранены дословно); правила регистрации
 * синхронизированы с доменом Go-бэкенда (internal/user/domain):
 *   name     — не пуст, без «:», только буквы/цифры/«_»/«-»
 *              (unicode.IsLetter пропускает и кириллицу);
 *   email    — формат, длина по руникам;
 *   password — не короче 5 символов (бэк тоже так требует).
 * Фронт — первичный фильтр; финальную проверку всегда делает сервер.
 */

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

/** Правило имени из domain/name.go бэкенда. */
export function isValidUserName(value: string): boolean {
  const name = value.trim();
  if (!name || name.includes(':')) {
    return false;
  }
  return /^[\p{L}\p{N}_-]+$/u.test(name);
}

export type FieldErrors = Partial<Record<'login' | 'email' | 'password' | 'consent', string>>;

export type AuthFormValues = {
  login?: string;
  email?: string;
  password?: string;
  consent?: boolean;
};

/** Режим формы задаёт набор обязательных полей (как в макете). */
export type AuthMode = 'login' | 'register' | 'recovery' | 'profile';

/** Минимальная длина пароля — как в domain/password.go бэкенда. */
export const MIN_PASSWORD_LENGTH = 5;

export function validateAuthFields(values: AuthFormValues, mode: AuthMode): FieldErrors {
  const errors: FieldErrors = {};
  const { login, email, password, consent } = values;

  if (login !== undefined) {
    if (!login.trim()) {
      errors.login = 'Введите логин.';
    } else if (mode === 'register' && !isValidUserName(login)) {
      errors.login = 'Логин: только буквы, цифры и символы «_» и «-».';
    } else if (login.length > 50) {
      errors.login = 'Логин должен быть не длиннее 50 символов.';
    }
  }

  if (email !== undefined) {
    if (!email.trim()) {
      errors.email = 'Введите электронную почту.';
    } else if (!isValidEmail(email) || email.length > 100) {
      errors.email = 'Проверьте адрес электронной почты.';
    }
  }

  if (password !== undefined) {
    if (!password) {
      errors.password = 'Введите пароль.';
    } else if (mode === 'register' && password.trim().length < MIN_PASSWORD_LENGTH) {
      errors.password = 'Пароль должен быть не короче 5 символов.';
    }
  }

  if (mode === 'register' && consent !== undefined && !consent) {
    errors.consent = 'Для регистрации нужно ваше согласие.';
  }

  return errors;
}

/** Первое поле с ошибкой — на него переводится фокус после сабмита. */
export function firstErrorField(errors: FieldErrors): keyof FieldErrors | null {
  const order = ['login', 'email', 'password', 'consent'] as const;
  for (const field of order) {
    if (errors[field]) {
      return field;
    }
  }
  return null;
}
