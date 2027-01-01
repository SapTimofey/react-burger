import { createSlice } from '@reduxjs/toolkit';

const selectedIngredientSlice = createSlice({
  name: 'selectedIngredient',
  initialState: null,
  reducers: {
    setSelectedIngredient: (_state, action) => action.payload,
  },
});

export const { setSelectedIngredient } = selectedIngredientSlice.actions;
export const selectSelectedIngredient = (state) => state.selectedIngredient;
export default selectedIngredientSlice.reducer;
