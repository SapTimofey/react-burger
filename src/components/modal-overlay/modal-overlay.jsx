import styles from './modal-overlay.module.css';

export const ModalOverlay = ({ onClick }) => (
  <div className={styles.overlay} onClick={onClick} aria-hidden="true" />
);
