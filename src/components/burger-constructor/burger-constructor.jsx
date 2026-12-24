import {
  Button,
  ConstructorElement,
  CurrencyIcon,
  DragIcon,
} from '@krgaa/react-developer-burger-ui-components';
import { useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';

import styles from './burger-constructor.module.css';

const SortableFilling = ({ ingredient, index, onMove, onRemove }) => {
  const elementRef = useRef(null);

  const [, drop] = useDrop(
    () => ({
      accept: 'ingredient',
      drop(item) {
        if (item.source === 'constructor' && item.index !== index) {
          onMove(item.index, index);
          item.index = index;
        }
      },
      hover(item, monitor) {
        if (
          !elementRef.current ||
          item.source !== 'constructor' ||
          item.index === index
        ) {
          return;
        }

        const bounds = elementRef.current.getBoundingClientRect();
        const middleY = (bounds.bottom - bounds.top) / 2;
        const pointer = monitor.getClientOffset();

        if (!pointer) {
          return;
        }

        const hoverY = pointer.y - bounds.top;

        if (
          (item.index < index && hoverY < middleY) ||
          (item.index > index && hoverY > middleY)
        ) {
          return;
        }

        onMove(item.index, index);
        item.index = index;
      },
    }),
    [index, onMove]
  );

  const [, drag] = useDrag(
    () => ({
      type: 'ingredient',
      item: { constructorId: ingredient.constructorId, index, source: 'constructor' },
    }),
    [ingredient.constructorId, index]
  );

  drag(drop(elementRef));

  return (
    <div className={styles.list_item} ref={elementRef}>
      <DragIcon type="primary" />
      <ConstructorElement
        text={ingredient.name}
        thumbnail={ingredient.image}
        price={ingredient.price}
        handleClose={() => onRemove(ingredient.constructorId)}
        extraClass={styles.element}
      />
    </div>
  );
};

export const BurgerConstructor = ({
  constructorItems,
  onIngredientAdd,
  onIngredientRemove,
  onIngredientMove,
  onOrderClick,
}) => {
  const bun = constructorItems.bun;
  const fillings = constructorItems.fillings;
  const total = fillings.reduce(
    (sum, ingredient) => sum + ingredient.price,
    bun ? bun.price * 2 : 0
  );
  const [, drop] = useDrop(
    () => ({
      accept: 'ingredient',
      drop(item) {
        if (item.source === 'catalog') {
          onIngredientAdd(item.ingredient);
        }
      },
    }),
    [onIngredientAdd]
  );

  return (
    <section className={styles.burger_constructor} aria-label="Конструктор бургера">
      <div
        className={`${styles.parts} pt-6`}
        ref={drop}
        aria-label="Перетащите ингредиенты сюда"
      >
        {bun ? (
          <div className={styles.bun}>
            <ConstructorElement
              type="top"
              text={`${bun.name} (верх)`}
              thumbnail={bun.image}
              price={bun.price}
              isLocked
              extraClass={styles.element}
            />
          </div>
        ) : (
          <div className={`${styles.bun} ${styles.bun_top}`}>
            <span className="text text_type_main-default">Выберите булку</span>
          </div>
        )}

        <div className={`${styles.filling} custom-scroll`}>
          {fillings.length > 0 ? (
            fillings.map((ingredient, index) => (
              <SortableFilling
                key={ingredient.constructorId}
                ingredient={ingredient}
                index={index}
                onMove={onIngredientMove}
                onRemove={onIngredientRemove}
              />
            ))
          ) : (
            <p className="text text_type_main-default">Выберите начинку</p>
          )}
        </div>

        {bun ? (
          <div className={styles.bun}>
            <ConstructorElement
              type="bottom"
              text={`${bun.name} (низ)`}
              thumbnail={bun.image}
              price={bun.price}
              isLocked
              extraClass={styles.element}
            />
          </div>
        ) : (
          <div className={`${styles.bun} ${styles.bun_bottom}`}>
            <span className="text text_type_main-default">Выберите булку</span>
          </div>
        )}
      </div>

      <footer className={styles.order}>
        <div className={styles.total} aria-label={`Итого: ${total}`}>
          <span className="text text_type_digits-medium">{total}</span>
          <CurrencyIcon type="primary" />
        </div>
        <Button
          type="primary"
          size="medium"
          htmlType="button"
          onClick={onOrderClick}
          disabled={!bun}
        >
          Оформить заказ
        </Button>
      </footer>
    </section>
  );
};
