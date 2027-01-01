import { createAsyncThunk } from '@reduxjs/toolkit';

import { createOrder as createOrderRequest } from '@utils/api';

export const submitOrder = createAsyncThunk(
  'order/submitOrder',
  async (ingredients, { signal }) => createOrderRequest({ ingredients, signal })
);
