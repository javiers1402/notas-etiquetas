// Configuración por entorno (Unidad 1 · H2.2).
// Equivale a la "compilación condicional" (#ifdef DEBUG) de C: el mismo código
// cambia de comportamiento según el entorno sin editar el código fuente.

export type Config = {
  port: number;
  databaseUrl: string;
  debug: boolean;
  isProduction: boolean;
};

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Falta la variable de entorno ${name}. Copia .env.example a .env y revisa sus valores.`);
  }
  return value;
}

export function loadConfig(): Config {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    port: Number(process.env.PORT ?? 3000),
    databaseUrl: required('DATABASE_URL'),
    debug: !isProduction && process.env.DEBUG === 'true',
    isProduction,
  };
}
