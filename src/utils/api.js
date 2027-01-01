import { API_URL } from './constants';

const getResponseData = async (response) => {
  if (!response.ok) {
    throw new Error(`Ошибка загрузки ингредиентов: ${response.status}`);
  }

  const result = await response.json();

  if (!result || !result.success || !Array.isArray(result.data)) {
    throw new Error('Не удалось получить список ингредиентов');
  }

  return result.data;
};

export const getIngredients = async ({ signal } = {}) => {
  const response = await fetch(`${API_URL}/ingredients`, { signal });
  return getResponseData(response);
};

export const createOrder = async ({ ingredients, signal }) => {
  const response = await fetch(`${API_URL}/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ingredients }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Ошибка создания заказа: ${response.status}`);
  }

  const result = await response.json();

  if (!result?.success || !Number.isFinite(result.order?.number)) {
    throw new Error(result?.message || 'Не удалось создать заказ');
  }

  return result.order.number;
};
