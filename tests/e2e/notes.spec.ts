import { expect, test } from '@playwright/test';

test('una persona agrega una nota y la fija', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  const title = `Nota E2E ${Date.now()}`;
  await page.getByLabel('Título').fill(title);
  await page.getByRole('button', { name: 'Guardar nota' }).click();

  const checkbox = page.getByRole('checkbox', { name: title });
  await expect(checkbox).toBeVisible();
  await checkbox.check();
  await expect(checkbox).toBeChecked();
});

test('muestra un error si el título está vacío', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Guardar nota' }).click();
  await expect(page.locator('#note-error')).toHaveText('El título es obligatorio');
});
