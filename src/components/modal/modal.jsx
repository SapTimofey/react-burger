import { CloseIcon } from '@krgaa/react-developer-burger-ui-components';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';

import { ModalOverlay } from '@components/modal-overlay/modal-overlay';

import styles from './modal.module.css';

export const Modal = ({ title, onClose, children }) => {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return createPortal(
    <>
      <ModalOverlay onClick={onClose} />
      <section
        className={`${styles.modal} p-10`}
        role="dialog"
        aria-modal="true"
        aria-label={title || 'Детали заказа'}
      >
        <header className={styles.header}>
          {title && <h2 className="text text_type_main-large">{title}</h2>}
          <button
            className={styles.close}
            type="button"
            aria-label="Закрыть окно"
            onClick={onClose}
          >
            <CloseIcon type="primary" />
          </button>
        </header>
        {children}
      </section>
    </>,
    document.getElementById('modals')
  );
};
