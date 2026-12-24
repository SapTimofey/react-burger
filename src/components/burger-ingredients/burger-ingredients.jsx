import { Counter, CurrencyIcon, Tab } from '@krgaa/react-developer-burger-ui-components';
import { useRef, useState } from 'react';
import { useDrag } from 'react-dnd';

import styles from './burger-ingredients.module.css';

const categories = [
  { type: 'bun', title: 'Булки' },
  { type: 'sauce', title: 'Соусы' },
  { type: 'main', title: 'Начинки' },
];

const IngredientCard = ({ ingredient, count, onIngredientClick }) => {
  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: 'ingredient',
      item: { ingredient, source: 'catalog' },
      collect: (monitor) => ({ isDragging: monitor.isDragging() }),
    }),
    [ingredient]
  );

  return (
    <article
      ref={drag}
      className={styles.card}
      style={{ opacity: isDragging ? 0.5 : 1 }}
      onClick={() => onIngredientClick?.(ingredient)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onIngredientClick?.(ingredient);
        }
      }}
      role="button"
      tabIndex={0}
    >
      <Counter count={count} extraClass={styles.counter} />
      <img
        className={styles.image}
        src={ingredient.image}
        alt={ingredient.name}
        loading="lazy"
      />
      <div className={styles.price}>
        <span className="text text_type_digits-default">{ingredient.price}</span>
        <CurrencyIcon type="primary" />
      </div>
      <p className={`${styles.name} text text_type_main-default`}>{ingredient.name}</p>
    </article>
  );
};

export const BurgerIngredients = ({
  ingredients = [],
  constructorItems,
  onIngredientClick,
}) => {
  const [activeCategory, setActiveCategory] = useState('bun');
  const categoryRefs = useRef({});

  const scrollToCategory = (type) => {
    setActiveCategory(type);
    const category = categoryRefs.current[type];
    const catalog = category?.parentElement;

    if (category && catalog) {
      const categoryTop = category.getBoundingClientRect().top;
      const catalogTop = catalog.getBoundingClientRect().top;
      catalog.scrollTo({
        top: catalog.scrollTop + categoryTop - catalogTop,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section className={styles.burger_ingredients} aria-label="Ингредиенты">
      <nav aria-label="Категории ингредиентов">
        <ul className={styles.menu}>
          {categories.map(({ type, title }) => (
            <li className={styles.tab} key={type}>
              <Tab
                value={type}
                active={activeCategory === type}
                onClick={() => scrollToCategory(type)}
              >
                {title}
              </Tab>
            </li>
          ))}
        </ul>
      </nav>

      <div className={`${styles.catalog} custom-scroll`}>
        {categories.map(({ type, title }) => {
          const categoryIngredients = ingredients.filter(
            (ingredient) => ingredient.type === type
          );

          return (
            <section
              className={styles.category}
              key={type}
              ref={(element) => {
                categoryRefs.current[type] = element;
              }}
            >
              <h2 className="text text_type_main-medium mb-6">{title}</h2>
              <div className={styles.cards}>
                {categoryIngredients.map((ingredient) => {
                  const count =
                    ingredient.type === 'bun'
                      ? constructorItems?.bun?._id === ingredient._id
                        ? 2
                        : 0
                      : constructorItems?.fillings.filter(
                          (filling) => filling._id === ingredient._id
                        ).length || 0;

                  return (
                    <IngredientCard
                      key={ingredient._id}
                      ingredient={ingredient}
                      count={count}
                      onIngredientClick={onIngredientClick}
                    />
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
};
