import styles from './ingredient-details.module.css';

export const IngredientDetails = ({ ingredient }) => (
  <div className={styles.details}>
    <img
      className={styles.image}
      src={ingredient.image_large || ingredient.image}
      alt={ingredient.name}
    />
    <h3 className="text text_type_main-medium mt-4 mb-8">{ingredient.name}</h3>
    <ul className={styles.nutrition}>
      <li>
        <span className="text text_type_main-default">Калории, ккал</span>
        <span className="text text_type_digits-default">{ingredient.calories}</span>
      </li>
      <li>
        <span className="text text_type_main-default">Белки, г</span>
        <span className="text text_type_digits-default">{ingredient.proteins}</span>
      </li>
      <li>
        <span className="text text_type_main-default">Жиры, г</span>
        <span className="text text_type_digits-default">{ingredient.fat}</span>
      </li>
      <li>
        <span className="text text_type_main-default">Углеводы, г</span>
        <span className="text text_type_digits-default">{ingredient.carbohydrates}</span>
      </li>
    </ul>
  </div>
);
