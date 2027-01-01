import { Preloader } from '@krgaa/react-developer-burger-ui-components';
import { useCallback, useEffect, useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { useDispatch, useSelector } from 'react-redux';

import { AppHeader } from '@components/app-header/app-header';
import { BurgerConstructor } from '@components/burger-constructor/burger-constructor';
import { BurgerIngredients } from '@components/burger-ingredients/burger-ingredients';
import { IngredientDetails } from '@components/ingredient-details/ingredient-details';
import { Modal } from '@components/modal/modal';
import { OrderDetails } from '@components/order-details/order-details';
import {
  clearConstructor,
  moveIngredient as moveConstructorIngredient,
  removeIngredient as removeConstructorIngredient,
  selectConstructorIngredientCounts,
  selectConstructorItems,
  addIngredient as addConstructorIngredient,
} from '@services/burger-constructor/constructor-slice';
import { fetchIngredients } from '@services/ingredients/ingredients-actions';
import {
  selectIngredients,
  selectIngredientsError,
  selectIngredientsLoading,
} from '@services/ingredients/ingredients-slice';
import { submitOrder } from '@services/order/order-actions';
import { resetOrder, selectOrder } from '@services/order/order-slice';
import {
  selectSelectedIngredient,
  setSelectedIngredient,
} from '@services/selected-ingredient/selected-ingredient-slice';

import styles from './app.module.css';

export const App = () => {
  const dispatch = useDispatch();
  const ingredients = useSelector(selectIngredients);
  const isLoading = useSelector(selectIngredientsLoading);
  const error = useSelector(selectIngredientsError);
  const selectedIngredient = useSelector(selectSelectedIngredient);
  const constructorItems = useSelector(selectConstructorItems);
  const ingredientCounts = useSelector(selectConstructorIngredientCounts);
  const order = useSelector(selectOrder);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);

  const addIngredient = useCallback(
    (ingredient) => dispatch(addConstructorIngredient(ingredient)),
    [dispatch]
  );

  const removeIngredient = useCallback(
    (constructorId) => dispatch(removeConstructorIngredient(constructorId)),
    [dispatch]
  );

  const moveIngredient = useCallback(
    (dragIndex, hoverIndex) =>
      dispatch(moveConstructorIngredient({ dragIndex, hoverIndex })),
    [dispatch]
  );

  useEffect(() => {
    const controller = new AbortController();

    dispatch(fetchIngredients(undefined, { signal: controller.signal }));

    return () => controller.abort();
  }, [dispatch]);

  useEffect(() => {
    if (order.status === 'succeeded') {
      dispatch(clearConstructor());
    }
  }, [dispatch, order.status]);

  const handleOrderClick = () => {
    if (!constructorItems.bun || order.status === 'loading') return;

    const ingredients = [
      constructorItems.bun._id,
      ...constructorItems.ingredients.map((ingredient) => ingredient._id),
      constructorItems.bun._id,
    ];

    dispatch(submitOrder(ingredients));
    setIsOrderModalOpen(true);
  };

  const closeOrderModal = () => {
    if (order.status === 'loading') return;

    setIsOrderModalOpen(false);
    dispatch(resetOrder());
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className={styles.app}>
        <AppHeader />
        <h1 className={`${styles.title} text text_type_main-large mt-10 mb-5 pl-5`}>
          Соберите бургер
        </h1>
        <main className={`${styles.main} pl-5 pr-5`}>
          {isLoading ? (
            <Preloader />
          ) : error ? (
            <p role="alert" className="text text_type_main-default">
              {error}
            </p>
          ) : (
            <>
              <BurgerIngredients
                ingredients={ingredients}
                ingredientCounts={ingredientCounts}
              />
              <BurgerConstructor
                constructorItems={constructorItems}
                onIngredientAdd={addIngredient}
                onIngredientRemove={removeIngredient}
                onIngredientMove={moveIngredient}
                onOrderClick={handleOrderClick}
                isOrderLoading={order.status === 'loading'}
              />
            </>
          )}
        </main>
        {selectedIngredient && (
          <Modal
            title="Детали ингредиента"
            onClose={() => dispatch(setSelectedIngredient(null))}
          >
            <IngredientDetails ingredient={selectedIngredient} />
          </Modal>
        )}
        {isOrderModalOpen && (
          <Modal title="" onClose={closeOrderModal}>
            <OrderDetails
              orderNumber={order.orderNumber}
              isLoading={order.status === 'loading'}
              error={order.error}
            />
          </Modal>
        )}
      </div>
    </DndProvider>
  );
};
