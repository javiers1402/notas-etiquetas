import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadConfig } from '../../src/shared/config.ts';
import { logger } from '../../src/shared/logger.ts';

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
  vi.restoreAllMocks();
});

describe('Configuración por entorno y modo DEBUG (H2.2)', () => {
  it('emite logs de depuración en desarrollo cuando DEBUG=true', () => {
    process.env.NODE_ENV = 'development';
    process.env.DEBUG = 'true';
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});

    logger.debug('Traza de desarrollo');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]?.[0]).toContain('DEBUG Traza de desarrollo');
  });

  it('nunca emite logs de depuración en producción aunque DEBUG=true', () => {
    process.env.NODE_ENV = 'production';
    process.env.DEBUG = 'true';
    process.env.DATABASE_URL = 'postgres://app:app@localhost:5433/app';
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});

    logger.debug('Esto no debe verse en producción');
    expect(spy).not.toHaveBeenCalled();

    const config = loadConfig();
    expect(config.isProduction).toBe(true);
    expect(config.debug).toBe(false);
  });
});
