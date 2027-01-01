import { Preloader } from '@krgaa/react-developer-burger-ui-components';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

import { AppHeader } from '@components/app-header/app-header';
import { BurgerConstructor } from '@components/burger-constructor/burger-constructor';
import { BurgerIngredients } from '@components/burger-ingredients/burger-ingredients';
import { IngredientDetails } from '@components/ingredient-details/ingredient-details';
import { Modal } from '@components/modal/modal';
import { OrderDetails } from '@components/order-details/order-details';
import { getIngredients } from '@utils/api';

import styles from './app.module.css';

export const App = () => {
  const [ingredients, setIngredients] = useState([]);
  const [constructorItems, setConstructorItems] = useState({
    bun: null,
    fillings: [],
  });
  const [selectedIngredient, setSelectedIngredient] = useState(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const nextConstructorItemId = useRef(0);

  const addIngredient = useCallback((ingredient) => {
    const constructorIngredient = {
      ...ingredient,
      constructorId: `${ingredient._id}-${nextConstructorItemId.current++}`,
    };

    setConstructorItems((currentItems) =>
      ingredient.type === 'bun'
        ? { ...currentItems, bun: constructorIngredient }
        : {
            ...currentItems,
            fillings: [...currentItems.fillings, constructorIngredient],
          }
    );
  }, []);

  const removeIngredient = useCallback((constructorId) => {
    setConstructorItems((currentItems) => ({
      ...currentItems,
      fillings: currentItems.fillings.filter(
        (ingredient) => ingredient.constructorId !== constructorId
      ),
    }));
  }, []);

  const moveIngredient = useCallback((dragIndex, hoverIndex) => {
    setConstructorItems((currentItems) => {
      if (
        dragIndex < 0 ||
        hoverIndex < 0 ||
        dragIndex >= currentItems.fillings.length ||
        hoverIndex >= currentItems.fillings.length
      ) {
        return currentItems;
      }

      const fillings = [...currentItems.fillings];
      const [movedIngredient] = fillings.splice(dragIndex, 1);
      fillings.splice(hoverIndex, 0, movedIngredient);

      return { ...currentItems, fillings };
    });
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const fetchIngredients = async () => {
      try {
        const data = await getIngredients({ signal: controller.signal });
        setIngredients(data);
      } catch (requestError) {
        if (!(requestError instanceof Error && requestError.name === 'AbortError')) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Не удалось загрузить ингредиенты'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchIngredients();

    return () => controller.abort();
  }, []);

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
                constructorItems={constructorItems}
                onIngredientClick={setSelectedIngredient}
              />
              <BurgerConstructor
                constructorItems={constructorItems}
                onIngredientAdd={addIngredient}
                onIngredientRemove={removeIngredient}
                onIngredientMove={moveIngredient}
                onOrderClick={() => setIsOrderModalOpen(true)}
              />
            </>
          )}
        </main>
        {selectedIngredient && (
          <Modal title="Детали ингредиента" onClose={() => setSelectedIngredient(null)}>
            <IngredientDetails ingredient={selectedIngredient} />
          </Modal>
        )}
        {isOrderModalOpen && (
          <Modal title="" onClose={() => setIsOrderModalOpen(false)}>
            <OrderDetails />
          </Modal>
        )}
      </div>
    </DndProvider>
  );
};
