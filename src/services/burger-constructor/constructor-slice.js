import { createSelector, createSlice, nanoid } from '@reduxjs/toolkit';

const EMPTY_INGREDIENTS = [];

const ensureIngredients = (state) => {
  if (!state.ingredients) {
    state.ingredients = state.fillings || [];
    delete state.fillings;
  }

  return state.ingredients;
};

const constructorSlice = createSlice({
  name: 'constructor',
  initialState: {
    bun: null,
    ingredients: [],
  },
  reducers: {
    addIngredient: {
      reducer: (state, action) => {
        const ingredients = ensureIngredients(state);
        const ingredient = action.payload;
        if (ingredient.type === 'bun') {
          state.bun = ingredient;
        } else {
          ingredients.push(ingredient);
        }
      },
      prepare: (ingredient) => ({
        payload: { ...ingredient, constructorId: nanoid() },
      }),
    },
    removeIngredient: (state, action) => {
      state.ingredients = ensureIngredients(state).filter(
        (ingredient) => ingredient.constructorId !== action.payload
      );
    },
    moveIngredient: (state, action) => {
      const ingredients = ensureIngredients(state);
      const { dragIndex, hoverIndex } = action.payload;
      if (
        dragIndex < 0 ||
        hoverIndex < 0 ||
        dragIndex >= ingredients.length ||
        hoverIndex >= ingredients.length
      ) {
        return;
      }

      const [movedIngredient] = ingredients.splice(dragIndex, 1);
      ingredients.splice(hoverIndex, 0, movedIngredient);
    },
    clearConstructor: () => ({ bun: null, ingredients: [] }),
  },
});

export const { addIngredient, removeIngredient, moveIngredient, clearConstructor } =
  constructorSlice.actions;

export const selectConstructorItems = createSelector(
  [
    (state) => state.burgerConstructor.bun,
    (state) =>
      state.burgerConstructor.ingredients ??
      state.burgerConstructor.fillings ??
      EMPTY_INGREDIENTS,
  ],
  (bun, ingredients) => ({ bun, ingredients })
);

export const selectConstructorIngredientCounts = createSelector(
  [selectConstructorItems],
  ({ bun, ingredients }) => {
    const counts = {};
    if (bun) counts[bun._id] = 2;

    ingredients.forEach((ingredient) => {
      counts[ingredient._id] = (counts[ingredient._id] || 0) + 1;
    });
    return counts;
  }
);

export const selectConstructorTotal = createSelector(
  [selectConstructorItems],
  ({ bun, ingredients }) =>
    ingredients.reduce(
      (total, ingredient) => total + ingredient.price,
      bun ? bun.price * 2 : 0
    )
);

export default constructorSlice.reducer;
