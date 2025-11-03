import React from 'react';
import styles from './StockReview.module.css'; // استفاده از استایل‌های اصلی

const Modal = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) {
        return null;
    }

    // ModalBackdrop برای پس‌زمینه تیره
    return (
        <div className={styles.modalBackdrop} onClick={onClose}>
            {/* جلوگیری از بسته شدن مودال هنگام کلیک روی محتوا */}
            <div 
                className={styles.modalContent} 
                onClick={(e) => e.stopPropagation()}
            >
                <div className={styles.modalHeader}>
                    <h2 className={styles.modalTitle}>{title}</h2>
                    <button onClick={onClose} className={styles.modalCloseButton}>
                        &times; {/* کاراکتر ضربدر برای بستن */}
                    </button>
                </div>
                <div className={styles.modalBody}>
                    {children}
                </div>
            </div>
        </div>
    );
};

export default Modal;