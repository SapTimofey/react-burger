import { combineSlices, configureStore } from '@reduxjs/toolkit';

import constructorReducer from './burger-constructor/constructor-slice';
import ingredientsReducer from './ingredients/ingredients-slice';
import orderReducer from './order/order-slice';
import selectedIngredientReducer from './selected-ingredient/selected-ingredient-slice';

const rootReducer = combineSlices({
  burgerConstructor: constructorReducer,
  ingredients: ingredientsReducer,
  order: orderReducer,
  selectedIngredient: selectedIngredientReducer,
});

export const store = configureStore({
  reducer: rootReducer,
});
