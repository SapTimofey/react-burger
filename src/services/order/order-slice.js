import { createSlice } from '@reduxjs/toolkit';

import { submitOrder } from './order-actions';

const initialState = {
  orderNumber: null,
  status: 'idle',
  error: '',
};

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    resetOrder: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitOrder.pending, (state) => {
        state.orderNumber = null;
        state.status = 'loading';
        state.error = '';
      })
      .addCase(submitOrder.fulfilled, (state, action) => {
        state.orderNumber = action.payload;
        state.status = 'succeeded';
      })
      .addCase(submitOrder.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Не удалось создать заказ';
      });
  },
});

export const { resetOrder } = orderSlice.actions;
export const selectOrder = (state) => state.order;
export default orderSlice.reducer;
