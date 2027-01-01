import { createSlice } from '@reduxjs/toolkit';

import { fetchIngredients } from './ingredients-actions';

const ingredientsSlice = createSlice({
  name: 'ingredients',
  initialState: {
    items: [],
    isLoading: true,
    error: '',
    currentRequestId: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchIngredients.pending, (state, action) => {
        state.isLoading = true;
        state.error = '';
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(fetchIngredients.fulfilled, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;

        state.items = action.payload;
        state.isLoading = false;
        state.currentRequestId = null;
      })
      .addCase(fetchIngredients.rejected, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;

        state.isLoading = false;
        state.currentRequestId = null;
        if (action.error.name !== 'AbortError') {
          state.error = action.error.message || 'Не удалось загрузить ингредиенты';
        }
      });
  },
});

export const selectIngredients = (state) => state.ingredients.items;
export const selectIngredientsLoading = (state) => state.ingredients.isLoading;
export const selectIngredientsError = (state) => state.ingredients.error;

export default ingredientsSlice.reducer;
