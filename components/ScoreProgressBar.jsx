import React from 'react';
import styles from '../components/StockReview.module.css'; // 👈🏻 استفاده از آدرس‌دهی مبتنی بر @ برای رفع خطای Resolve

/**
 * تابعی برای تعیین سیگنال (Positive, Negative, Neutral) بر اساس امتیاز و جهت‌گیری
 * @param {number} score - امتیاز بین 0 تا 100
 * @param {string} type - نوع امتیاز (Sentiment, Momentum, Trend)
 */
const getScoreSignal = (score, type) => {
    if (type === 'Sentiment') {
        // احساسات: بالای 60 مثبت، زیر 40 منفی
        if (score >= 60) return 'Positive';
        if (score <= 40) return 'Negative';
        return 'Neutral';
    }
    // ممنتوم (که 0 تا 1 است و در 100 ضرب می‌شود)
    if (type === 'Momentum') {
        // ممنتوم: بالای 65 قوی، زیر 35 ضعیف
        if (score >= 65) return 'Positive';
        if (score <= 35) return 'Negative';
        return 'Neutral';
    }
    // روند (Trend Strength)
    if (type === 'Trend') {
        // قدرت روند: بالای 50 قوی
        if (score >= 50) return 'Positive';
        return 'Neutral';
    }

    return 'Neutral';
};

const getFillClassName = (signal) => {
    switch (signal) {
        case 'Positive':
            return styles.fillPositive;
        case 'Negative':
            return styles.fillNegative;
        default:
            return styles.fillNeutral;
    }
};

// ------------------- تغییرات اصلی در اینجا اعمال شده است -------------------
const ScoreProgressBar = ({ score, type = 'Sentiment', title = '', description = '' }) => {
    // محدود کردن امتیاز به 0 تا 100
    const normalizedScore = Math.max(0, Math.min(100, score));
    const signal = getScoreSignal(normalizedScore, type);
    const fillClass = getFillClassName(signal);

    return (
        <div className={styles.sentimentCard} style={{ gap: '0.25rem' }}> 
            {title && (
                <div className={styles.cardHeaderVertical}> {/* کلاس جدید برای چیدمان عمودی */}
                    <span className={styles.cardTitle}>{title}</span>
                    {description && (
                        <p className={styles.widgetDescription}> {/* توضیح با فونت کوچک */}
                            {description}
                        </p>
                    )}
                </div>
            )}
            <div className={styles.scoreContainer}>
                <div className={styles.progressBar}>
                    <div 
                        className={fillClass} 
                        style={{ width: `${normalizedScore}%` }} 
                    />
                </div>
                {/* نمایش متنی امتیاز در زیر نوار */}
                <div className={styles.cardSubtitle} style={{ textAlign: 'left', marginTop: '0.25rem', direction: 'ltr' }}>
                    {normalizedScore.toFixed(0)}% <span className={getFillClassName(signal)} style={{fontWeight: 600}}>({signal})</span>
                </div>
            </div>
        </div>
    );
};

export default ScoreProgressBar;
