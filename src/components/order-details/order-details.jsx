import { CheckMarkIcon } from '@krgaa/react-developer-burger-ui-components';

import styles from './order-details.module.css';

export const OrderDetails = ({ orderNumber, isLoading, error }) => {
  if (isLoading) {
    return (
      <p className="text text_type_main-medium" role="status">
        Оформляем заказ...
      </p>
    );
  }

  if (error) {
    return (
      <p className="text text_type_main-medium" role="alert">
        {error}
      </p>
    );
  }

  return (
    <div className={styles.details}>
      <p className={`${styles.number} text text_type_digits-large`}>{orderNumber}</p>
      <p className="text text_type_main-medium mt-2">идентификатор заказа</p>
      <div className={`${styles.status} mt-15 mb-15`}>
        <CheckMarkIcon type="success" />
      </div>
      <p className="text text_type_main-default">Ваш заказ начали готовить</p>
      <p className={`${styles.hint} text text_type_main-default mt-2`}>
        Дождитесь готовности на орбитальной станции
      </p>
    </div>
  );
};
