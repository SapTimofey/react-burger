import { Counter, CurrencyIcon, Tab } from '@krgaa/react-developer-burger-ui-components';
import { useEffect, useRef, useState } from 'react';
import { useDrag } from 'react-dnd';
import { useDispatch } from 'react-redux';

import { setSelectedIngredient } from '@services/selected-ingredient/selected-ingredient-slice';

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
      {count > 0 && <Counter count={count} extraClass={styles.counter} />}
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

export const BurgerIngredients = ({ ingredients = [], ingredientCounts = {} }) => {
  const dispatch = useDispatch();
  const [activeCategory, setActiveCategory] = useState('bun');
  const categoryRefs = useRef({});
  const catalogRef = useRef(null);
  const headingRefs = useRef({});

  useEffect(() => {
    const catalog = catalogRef.current;
    if (!catalog) return undefined;

    const updateActiveCategory = () => {
      const catalogTop = catalog.getBoundingClientRect().top;
      let closestCategory = categories[0].type;
      let closestDistance = Number.POSITIVE_INFINITY;

      categories.forEach(({ type }) => {
        const heading = headingRefs.current[type];
        if (!heading) return;

        const distance = Math.abs(heading.getBoundingClientRect().top - catalogTop);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestCategory = type;
        }
      });

      setActiveCategory(closestCategory);
    };

    updateActiveCategory();
    catalog.addEventListener('scroll', updateActiveCategory, { passive: true });
    window.addEventListener('resize', updateActiveCategory);

    return () => {
      catalog.removeEventListener('scroll', updateActiveCategory);
      window.removeEventListener('resize', updateActiveCategory);
    };
  }, []);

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

      <div ref={catalogRef} className={`${styles.catalog} custom-scroll`}>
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
              <h2
                ref={(element) => {
                  headingRefs.current[type] = element;
                }}
                className="text text_type_main-medium mb-6"
              >
                {title}
              </h2>
              <div className={styles.cards}>
                {categoryIngredients.map((ingredient) => (
                  <IngredientCard
                    key={ingredient._id}
                    ingredient={ingredient}
                    count={ingredientCounts[ingredient._id] || 0}
                    onIngredientClick={(selected) =>
                      dispatch(setSelectedIngredient(selected))
                    }
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
};
