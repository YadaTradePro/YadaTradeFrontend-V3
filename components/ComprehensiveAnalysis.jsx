// ComprehensiveAnalysis.jsx
import React from 'react';
import styles from './StockReview.module.css'; // استفاده از استایل‌های موجود
import ScoreProgressBar from './ScoreProgressBar'; // وارد کردن کامپوننت جدید

// تابع کمکی برای تعیین استایل بر اساس سیگنال (بهینه‌سازی شده برای پوشش حالت‌های بیشتر)
const getSignalStyle = (signal) => {
    if (!signal) return styles.textNeutral;
    const normalizedSignal = signal.toLowerCase().replace(/[\s\(\)]/g, ''); // حذف پرانتز و فاصله

    // 🟢 مثبت (سبز)
    if (normalizedSignal.includes('خرید') || normalizedSignal.includes('مثبت') || 
        normalizedSignal.includes('ارزان') || normalizedSignal.includes('قوی') || 
        normalizedSignal.includes('صعودی') || normalizedSignal.includes('برگشتی')) { // برگشتی را اضافه کردیم
        return styles.textPositive;
    }
    // 🔴 منفی (قرمز)
    if (normalizedSignal.includes('فروش') || normalizedSignal.includes('نزولی') || 
        normalizedSignal.includes('گران') || normalizedSignal.includes('ضعیف')) {
        return styles.textNegative;
    }
    // ⚫ خنثی (خاکستری/بنفش)
    return styles.textNeutral; 
};

// کامپوننت ویجت نمایش دهنده یک داده خاص
const DataWidget = ({ title, value, statusText, statusSignal, description }) => ( 
    <div className={styles.sentimentCard}>
        <div className={styles.cardHeaderVertical}>
            <span className={styles.cardTitle}>{title}</span>
            {description && ( 
                <p className={styles.widgetDescription}>
                    {description}
                </p>
            )}
        </div>
        <div className={`${styles.cardBody} ${getSignalStyle(statusSignal || statusText || value)}`}>
            {value}
        </div>
        {statusText && <div className={styles.cardSubtitle}>{statusText}</div>}
    </div>
);


const ComprehensiveAnalysis = ({ analysisData, symbol }) => {
    if (!analysisData || analysisData.status !== 'success') {
        return <div className={styles.errorText}>خطا در دریافت یا تحلیل داده.</div>;
    }

    // استخراج نتایج برای اولین نماد
    const symbolKey = Object.keys(analysisData.symbol_results.technical.trend_analysis)[0];
    const results = analysisData.symbol_results;
    
    // --- داده‌های کلیدی ---
    const technical = results.technical;
    const fundamental = results.fundamental[symbolKey];
    const sentiment = results.sentiment[symbolKey];
    const trend = technical.trend_analysis[symbolKey];
    const momentum = technical.momentum_analysis[symbolKey];
    const valuation = fundamental.valuation;
    const capitalFlow = fundamental.capital_flow;

    // -----------------------------------------------------
    // 🔍 منطق سیگنال نهایی تکنیکال
    // -----------------------------------------------------
    const finalSignal = trend.overall_trend_signal;
    const isOversold = trend.oversold_trend;

    let finalSignalValue = finalSignal;
    let finalSignalDescription = 'سیگنال بر اساس ترکیب قدرت روند و سیگنال‌های MACD و RSI محاسبه شده است.'; 

    if (isOversold) {
        finalSignalValue = `${finalSignal} (برگشتی)`; 
        finalSignalDescription = 'سیگنال خرید به دلیل **ارزندگی برگشتی (Oversold)** و احتمال رشد صادر شده است.';
    } else if (finalSignal === 'خرید') {
        finalSignalDescription = 'سیگنال خرید به دلیل شکست مقاومت و تایید روند صادر شده است.';
    }

    // -----------------------------------------------------
    // 💡 منطق توضیحات ممنتوم (جدید)
    // -----------------------------------------------------
    const momentumScore = momentum.momentum_score * 100;
    const isMomentumOversold = momentum.oversold; 
    
    let momentumDescription = `این امتیاز (${momentumScore.toFixed(0)}%) میزان نیروی حرکتی نماد را نشان می‌دهد. ${momentum.momentum_signal} است.`;
    let momentumStatusText = `وضعیت کلی: ${momentum.overall_momentum}`;

    if (isMomentumOversold) {
        momentumDescription += ' **(نماد وارد منطقه اشباع فروش شده است)**';
        momentumStatusText = 'وضعیت: ضعیف (اشباع فروش)';
    } else {
        momentumStatusText = `وضعیت کلی: ${momentum.overall_momentum}`;
    }

    // -----------------------------------------------------
    
    return (
        <div className={styles.contentWrapper}>
            <h2 style={{ textAlign: 'right', color: '#111827', marginBottom: '1.5rem' }}>
                📊 تحلیل جامع و لحظه‌ای: {symbol || 'نماد نامشخص'}
            </h2>
            
            {/* 1. بخش خلاصه‌سازی */}
            <div className={styles.dashboardGrid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                
                {/* کارت سیگنال نهایی تکنیکال */}
                <div className={styles.card}>
                    <DataWidget 
                        title="سیگنال نهایی تکنیکال" 
                        value={finalSignalValue} 
                        statusSignal={finalSignalValue} 
                        description={finalSignalDescription} 
                    />
                </div>
                {/* 👈🏻 کارت امتیاز ممنتوم (اصلاح توضیحات و نمایش وضعیت) */}
                <div className={styles.card}>
                    <ScoreProgressBar 
                        title="امتیاز ممنتوم"
                        score={momentumScore} 
                        type="Momentum"
                        // 👈🏻 توضیح امتیاز و سیگنال نهایی
                        description={momentumDescription} 
                    />
                    <div className={styles.cardSubtitle} style={{ marginTop: '0.5rem' }}>
                        {/* 👈🏻 نمایش وضعیت کلی با لحاظ Oversold */}
                        {momentumStatusText} <span className={getSignalStyle(momentum.overall_momentum)}>({momentum.overall_momentum})</span>
                    </div>
                </div>
            </div>

            <hr/>
            
            {/* 2. بخش تحلیل تکنیکال */}
            <h3 style={{ textAlign: 'right', color: '#374151', marginTop: '2rem', marginBottom: '1rem' }}>📈 تحلیل تکنیکال</h3>
            <div className={styles.dashboardGrid}>
                {/* 2.1. روند (Trend) */}
                <div className={styles.card}>
                    {/* اضافه کردن Trend Strength با Progress Bar */}
                    <DataWidget 
                        title="جهت روند" 
                        value={trend.trend_direction} 
                        statusSignal={trend.trend_direction}
                        description="(موقعیت قیمت نسبت به میانگین‌های متحرک)" 
                    />
                    <ScoreProgressBar 
                        title="قدرت روند"
                        score={trend.trend_strength * 100} 
                        type="Trend"
                        description="(شیب قیمت در ۱۰ روز اخیر و موقعیت میانگین متحرک ۲۰ روزه نسبت به ۵۰ روزه محاسبه می‌شود)" 
                    />
                    
                    <DataWidget 
                        title="اشباع فروش" 
                        value={trend.oversold_trend ? 'بله' : 'خیر'} 
                        statusSignal={trend.oversold_trend ? 'خرید' : 'خنثی'} 
                        description="(تشخیص ارزندگی برگشتی با RSI و قدرت روند)" 
                    />
                </div>
                
                {/* 2.2. ممنتوم (Momentum) */}
                <div className={styles.card}>
                    <DataWidget 
                        title="سیگنال MACD" 
                        value={trend.macd_signal} 
                        statusSignal={trend.macd_signal} 
                        description={`(تقاطع خطوط MACD؛ جهت: ${trend.macd_signal === 'خرید' ? 'صعودی' : 'نزولی'})`} 
                    />
                    <DataWidget 
                        title="سیگنال RSI" 
                        value={trend.rsi_signal} 
                        statusSignal={trend.rsi_signal} 
                        description={`(مقدار RSI؛ ${trend.rsi_signal === 'خرید' ? 'کمتر از ۳۵' : trend.rsi_signal === 'فروش' ? 'بالاتر از ۶۵' : 'بین ۳۵ و ۶۵'})`} 
                    />
                    <DataWidget 
                        title="سیگنال نهایی ممنتوم" 
                        value={momentum.momentum_signal} 
                        statusSignal={momentum.momentum_signal} 
                        description="(ترکیب MACD، RSI و امتیاز نهایی ممنتوم)" 
                    />
                </div>
                
                {/* 2.3. حجم (Volume) */}
                <div className={styles.card}>
                    <DataWidget title="روند حجم" value={technical.volume_analysis[symbolKey].volume_trend} statusSignal={technical.volume_analysis[symbolKey].volume_trend} description="(تغییرات حجم در مقایسه با میانگین)" />
                    <DataWidget title="حجم غیرعادی" value={technical.volume_analysis[symbolKey].unusual_volume ? 'بله' : 'خیر'} statusSignal={technical.volume_analysis[symbolKey].unusual_volume ? 'فروش' : 'خنثی'} description="(حجم بسیار بالاتر از میانگین)" />
                    <DataWidget title="کاهش دامنه" value={technical.volume_analysis[symbolKey].decreasing_range ? 'بله' : 'خیر'} statusSignal={technical.volume_analysis[symbolKey].decreasing_range ? 'خنثی' : 'فروش'} description="(نشان‌دهنده بلاتکلیفی یا پایان حرکت)" />
                </div>
            </div>

            <hr/>
            
            {/* 3. بخش تحلیل بنیادی و ارزش‌گذاری */}
            <h3 style={{ textAlign: 'right', color: '#374151', marginTop: '2rem', marginBottom: '1rem' }}>💰 تحلیل بنیادی</h3>
            <div className={styles.dashboardGrid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
                {/* 3.1. ارزش‌گذاری (Valuation) */}
                <div className={styles.card}>
                    <DataWidget title="وضعیت ارزش‌گذاری" value={valuation.valuation_status} statusSignal={valuation.valuation_status} description="(مقایسه P/E با گروه و میانگین تاریخی)" />
                    <DataWidget title="P/E سهم" value={valuation.pe.toFixed(2)} statusText={`P/E گروه: ${valuation.group_pe || 'نامشخص'}`} description="(نسبت قیمت به سود)" />
                    <DataWidget title="سود هر سهم (EPS)" value={valuation.eps ? valuation.eps.toLocaleString('fa') : 'نامشخص'} statusText="ریال" description="(سود خالص در ۱۲ ماه اخیر)" />
                </div>

                {/* 3.2. جریان سرمایه (Capital Flow) */}
                <div className={styles.card}>
                    <DataWidget title="وضعیت جریان سرمایه" value={capitalFlow.capital_flow_status} statusSignal={capitalFlow.capital_flow_status} description="(بررسی ورود و خروج پول هوشمند)" />
                    <DataWidget title="نسبت قدرت واقعی" value={capitalFlow.real_power_ratio || 'نامشخص'} statusSignal={capitalFlow.real_power_ratio > 1 ? 'خرید' : capitalFlow.real_power_ratio < 1 ? 'فروش' : 'خنثی'} statusText="خرید/فروش حقیقی" description="(توانایی خریدار حقیقی نسبت به فروشنده)" />
                    <DataWidget title="شناوری سهام" value={`${fundamental.float_shares}%`} statusText="درصد کل سهام" description="(درصد سهام آزاد برای معامله)" />
                </div>
            </div>

            <hr/>

            {/* 4. بخش احساسات */}
            <h3 style={{ textAlign: 'right', color: '#374151', marginTop: '2rem', marginBottom: '1rem' }}>🗣️ تحلیل احساسات</h3>
            <div className={styles.dashboardGrid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
                {/* جایگزینی DataWidget با ScoreProgressBar برای Sentiment Score */}
                <div className={styles.card}>
                    <ScoreProgressBar 
                        title="امتیاز احساسات"
                        score={sentiment.sentiment_score} 
                        type="Sentiment"
                        description="(بررسی فضای عمومی و هیجان حول نماد)" 
                    />
                    <div className={styles.cardSubtitle} style={{ marginTop: '0.5rem' }}>
                        چشم‌انداز: <span className={getSignalStyle(sentiment.outlook)}>{sentiment.outlook}</span>
                    </div>
                </div>
                <div className={styles.card}>
                    <DataWidget 
                        title="سیگنال قدرت واقعی" 
                        value={sentiment.real_power_signal} 
                        statusSignal={sentiment.real_power_signal}
                        statusText={`هیجان حجم: ${sentiment.volume_excitement}`}
                        description="(مبتنی بر جریان نقدینگی حقیقی)" 
                    />
                </div>
            </div>
            
        </div>
    );
};

export default ComprehensiveAnalysis;