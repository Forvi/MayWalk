import { describe, expect, it } from 'vitest';

import { mapRegisterError } from './registerApi';

describe('mapRegisterError: доменные коды бэкенда', () => {
  it('user.email.invalid → ошибка у поля почты', () => {
    const result = mapRegisterError(400, {
      code: 'user.email.invalid',
      message: 'email address must be between 5 and 255 characters long',
    });
    expect(result.ok).toBe(false);
    expect(result.fieldErrors.email).toBe('Проверьте адрес электронной почты.');
    expect(result.message).toBe('Проверьте адрес электронной почты.');
  });

  it('user.name.invalid → ошибка у поля логина', () => {
    const result = mapRegisterError(400, {
      code: 'user.name.invalid',
      message: 'name is empty or contains invalid characters',
    });
    expect(result.fieldErrors.login).toBe('Логин: только буквы, цифры и символы «_» и «-».');
  });

  it('user.password.too_weak → ошибка у поля пароля', () => {
    const result = mapRegisterError(400, { code: 'user.password.too_weak', message: '' });
    expect(result.fieldErrors.password).toBe('Пароль должен быть не короче 5 символов.');
  });

  it('409 без доменного кода — конфликт почты', () => {
    const result = mapRegisterError(409, {});
    expect(result.fieldErrors).toEqual({});
    expect(result.message).toBe('Такая почта уже зарегистрирована.');
  });

  it('500 — сервер недоступен', () => {
    const result = mapRegisterError(500, null);
    expect(result.message).toBe('Сервер недоступен. Попробуйте позже.');
  });

  it('сетевой отказ (status 0) — сообщение о связи', () => {
    const result = mapRegisterError(0, null);
    expect(result.message).toBe('Нет связи с сервером. Проверьте подключение.');
  });

  it('неизвестный код — показываем message сервера', () => {
    const result = mapRegisterError(400, { code: 'user.what', message: 'Server says no' });
    expect(result.fieldErrors).toEqual({});
    expect(result.message).toBe('Server says no');
  });
});
