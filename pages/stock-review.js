import React, { useState, useEffect } from 'react';
import Head from 'next/head';
// ----------------- کامپوننت‌های UI اصلی -----------------
import Navbar from '../components/Navbar';
import PageHeader from '../components/PageHeader';
import StockDetailView from '../components/StockDetailView';
// ----------------- کامپوننت‌های تحلیل جدید -----------------
import ComprehensiveAnalysis from '../components/ComprehensiveAnalysis';
import Modal from '../components/Modal'; // 👈🏻 کامپوننت جدید برای پاپ‌آپ
// ----------------- سرویس API و استایل -----------------
import { fetchMarketSummary, fetchComprehensiveAnalysis } from '../services/api';
import styles from '../components/StockReview.module.css'; // 👈🏻 مسیر به پوشه components

// ------------------- کامپوننت‌های UI (بخش بازار) -------------------

// (تمامی کامپوننت‌های IndexCard, ComparisonCard, MarketIndexDashboard, 
// MarketSentimentDashboard, SectorFlowTable, ActiveWatchlist که در فایل قبلی شما بودند،
// در اینجا تکرار شده و بدون تغییر نگه داشته می‌شوند)

const IndexCard = ({ icon, title, value, subtitle, statusColor = 'neutral' }) => {
    const statusClass = {
        positive: styles.textPositive,
        negative: styles.textNegative,
        neutral: styles.textNeutral,
    }[statusColor];

    return (
        <div className={`${styles.card} ${styles.indexCard}`}>
            <div className={styles.cardHeader}>
                <span className={styles.cardIcon}>{icon}</span>
                <h3 className={styles.cardTitle}>{title}</h3>
            </div>
            <p className={`${styles.cardBody} ${styles.largeValue}`}>{value}</p>
            {subtitle && <p className={`${styles.cardSubtitle} ${statusClass}`}>{subtitle}</p>}
        </div>
    );
};

const ComparisonCard = ({
    title,
    primaryValue,
    primaryLabel,
    secondaryValue,
    secondaryLabel,
    statusColor = 'neutral',
    fullText,
    valueColorApplied = false,
    renderValue,
}) => {
    const statusClass = {
        positive: styles.textPositive,
        negative: styles.textNegative,
        neutral: styles.textNeutral,
    }[statusColor];

    const valueClass = valueColorApplied ? statusClass : styles.textNeutral;

    return (
        <div className={`${styles.card} ${styles.comparisonCard}`}>
            <div className={styles.cardHeader}>
                <h3 className={styles.cardTitle}>{title}</h3>
            </div>
            <div className={styles.comparisonBody}>
                {renderValue ? (
                    renderValue
                ) : (
                    <>
                        <div className={styles.comparisonValueGroup}>
                            <span className={`${styles.comparisonPrimaryValue} ${valueClass}`}>{primaryValue}</span>
                            <span className={styles.comparisonLabel}>{primaryLabel}</span>
                        </div>
                        {(secondaryValue || secondaryLabel) && (
                            <div className={styles.comparisonSecondary}>
                                <span className={styles.comparisonSecondaryValue}>{secondaryValue}</span>
                                <span className={styles.comparisonLabel}>{secondaryLabel}</span>
                            </div>
                        )}
                    </>
                )}
            </div>
            {fullText && <p className={`${styles.cardSubtitle} ${statusClass}`}>{fullText}</p>}
        </div>
    );
};

const MarketIndexDashboard = ({ sentimentData }) => {
    if (!sentimentData) return null;

    const { total_index, equal_weighted_index } = sentimentData;

    if (!total_index?.value && !equal_weighted_index?.value) return null;

    return (
        <div className={styles.sectionContainer}>
            <h2 className={styles.sectionTitle}>📈 شاخص‌های کلیدی (کل و هم‌وزن)</h2>
            <div className={`${styles.dashboardGrid} ${styles.twoColumns}`}>
                <IndexCard
                    icon="📈"
                    title="شاخص کل"
                    value={
                        total_index?.value !== null && total_index?.value !== undefined
                            ? Number(total_index.value).toLocaleString()
                            : 'N/A'
                    }
                    subtitle={total_index?.status || 'نامشخص'}
                    statusColor={
                        total_index?.status === 'صعودی'
                            ? 'positive'
                            : total_index?.status === 'نزولی'
                            ? 'negative'
                            : 'neutral'
                    }
                />
                <IndexCard
                    icon="⚖️"
                    title="شاخص هم‌وزن"
                    value={
                        equal_weighted_index?.value !== null && equal_weighted_index?.value !== undefined
                            ? Number(equal_weighted_index.value).toLocaleString()
                            : 'N/A'
                    }
                    subtitle={equal_weighted_index?.status || 'نامشخص'}
                    statusColor={
                        equal_weighted_index?.status === 'صعودی'
                            ? 'positive'
                            : equal_weighted_index?.status === 'نزولی'
                            ? 'negative'
                            : 'neutral'
                    }
                />
            </div>
        </div>
    );
};

const MarketSentimentDashboard = ({ sentimentData }) => {
    if (!sentimentData) return null;

    const { money_flow, per_capita, market_breadth, trade_value } = sentimentData;

    if (!money_flow && !per_capita && !market_breadth && !trade_value) return null;

    const netMoney = Number(money_flow?.net_value_billion_toman ?? 0);
    const perCapBuy = Number(per_capita?.buy ?? 0);
    const perCapSell = Number(per_capita?.sell ?? 0);
    const posSymbols = Number(market_breadth?.positive_symbols ?? 0);
    const negSymbols = Number(market_breadth?.negative_symbols ?? 0);
    const retailTradeValue = trade_value?.retail ?? null;

    const perCapitaStatus = perCapSell === 0 ? 1 : perCapBuy / perCapSell;
    let powerColor = 'neutral';
    if (perCapitaStatus > 1.05) powerColor = 'positive';
    else if (perCapitaStatus < 0.95) powerColor = 'negative';

    const breadthColor =
        posSymbols > negSymbols ? 'positive' : negSymbols > posSymbols ? 'negative' : 'neutral';

    return (
        <div className={styles.sectionContainer} style={{ marginTop: '2rem' }}>
            <h2 className={styles.sectionTitle}>☀️ نبض بازار و جریان پول</h2>

            {retailTradeValue !== null && (
                <div className={`${styles.dashboardGrid} ${styles.singleColumn}`}>
                    <IndexCard
                        icon="💵"
                        title="ارزش معاملات خرد (میلیارد تومان)"
                        value={Number(retailTradeValue).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        subtitle="کل معاملات خرد حقیقی و حقوقی"
                        statusColor="neutral"
                    />
                </div>
            )}

            <div className={styles.dashboardGrid} style={{ marginTop: retailTradeValue ? '1rem' : '0' }}>
                <ComparisonCard
                    title="جریان پول حقیقی (نقدینگی)"
                    primaryValue={netMoney.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    primaryLabel="میلیارد تومان"
                    statusColor={
                        netMoney > 0 ? 'positive' : netMoney < 0 ? 'negative' : 'neutral'
                    }
                    fullText={money_flow?.status_text || '—'}
                    valueColorApplied={true}
                />

                <ComparisonCard
                    title="قدرت خریدار/فروشنده (حقیقی)"
                    primaryValue={perCapBuy ? perCapBuy.toFixed(0) : 'N/A'}
                    primaryLabel="میانگین خرید (م.تومان)"
                    secondaryValue={perCapSell ? perCapSell.toFixed(0) : 'N/A'}
                    secondaryLabel="میانگین فروش (م.تومان)"
                    statusColor={powerColor}
                    fullText={per_capita?.status_text || '—'}
                />

                <ComparisonCard
                    title="وضعیت کلی نمادها"
                    statusColor={breadthColor}
                    renderValue={
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-around',
                                width: '100%',
                                alignItems: 'baseline',
                            }}
                        >
                            <div className={styles.comparisonValueGroup}>
                                <span className={`${styles.comparisonPrimaryValue} ${styles.textPositive}`}>
                                    {posSymbols.toLocaleString()}
                                </span>
                                <span className={styles.comparisonLabel}>نماد مثبت</span>
                            </div>
                            <div className={styles.comparisonSecondary}>
                                <span className={`${styles.comparisonSecondaryValue} ${styles.textNegative}`}>
                                    {negSymbols.toLocaleString()}
                                </span>
                                <span className={styles.comparisonLabel}>نماد منفی</span>
                            </div>
                        </div>
                    }
                />
            </div>
        </div>
    );
};

const SectorFlowTable = ({ sectors }) => {
    if (!sectors || sectors.length === 0) return null;

    const topSectors = sectors.slice(0, 5);

    return (
        <div className={styles.sectionContainer} style={{ marginTop: '2rem' }}>
            <h2 className={styles.sectionTitle}>💰 صنایع برتر (ورود پول)</h2>
            <div className={styles.tableResponsive}>
                <table className={`${styles.dataGrid} ${styles.narrowTable}`}>
                    <thead>
                        <tr>
                            <th style={{ width: '40%' }}>صنعت</th>
                            <th style={{ width: '15%' }}>وضعیت</th>
                            <th style={{ width: '15%' }}>مقدار</th>
                            <th style={{ width: '15%' }}></th>
                            <th style={{ width: '15%' }}></th>
                        </tr>
                    </thead>
                    <tbody>
                        {topSectors.map((sector, index) => {
                            const flowClass =
                                sector.flow_status === 'ورود' ? styles.textPositive : styles.textNegative;
                            const cleanName = sector.sector_name.includes("',CgrValCot='")
                                ? sector.sector_name.split("',CgrValCot='")[0]
                                : sector.sector_name;
                            return (
                                <tr key={index}>
                                    <td>{cleanName}</td>
                                    <td className={flowClass} style={{ fontWeight: 'bold' }}>
                                        {sector.flow_status}
                                    </td>
                                    <td>{sector.flow_value_text}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const ActiveWatchlist = ({ symbols, isWeekly }) => {
    if (!symbols || symbols.length === 0) return null;

    const headerTitle = isWeekly ? 'درصد سود/زیان' : 'تغییر روزانه';
    const dataField = isWeekly ? 'profit_loss_percentage' : 'daily_change_percent';
    const sectionTitle = isWeekly ? '📊 ارزیابی سیگنال‌های هفتگی' : '🔥 واچ‌لیست فعال (روزانه)';

    return (
        <div className={styles.sectionContainer} style={{ marginTop: '2rem' }}>
            <h2 className={styles.sectionTitle}>{sectionTitle}</h2>
            <div className={styles.tableResponsive}>
                <table className={`${styles.dataGrid} ${styles.narrowTable}`}>
                    <thead>
                        <tr>
                            <th>نماد</th>
                            <th>قیمت ورود</th>
                            <th>{headerTitle}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {symbols.map((symbol) => {
                            const value = symbol[dataField];
                            const changeClass =
                                value !== null && value > 0
                                    ? styles.textPositive
                                    : value !== null && value < 0
                                    ? styles.textNegative
                                    : styles.textNeutral;
                            return (
                                <tr key={symbol.symbol_id}>
                                    <td>{symbol.symbol_name}</td>
                                    <td>{symbol.entry_price ? symbol.entry_price.toLocaleString() : 'N/A'}</td>
                                    <td className={changeClass} style={{ fontWeight: 'bold' }}>
                                        {value !== null && value !== undefined ? `${value.toFixed(2)}%` : 'N/A'}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};


// ------------------- صفحه اصلی (با منطق جدید) -------------------

export default function StockReview() {
    // ------------------- وضعیت‌های بازار (قدیمی) -------------------
    const [marketSummary, setMarketSummary] = useState(null);
    const [isLoadingMarket, setIsLoadingMarket] = useState(true);
    const [errorMarket, setErrorMarket] = useState(null);
    
    // ------------------- وضعیت‌های جستجو و نماد -------------------
    const [symbolInput, setSymbolInput] = useState('');
    const [selectedSymbol, setSelectedSymbol] = useState(''); // برای نمایش نمای تاریخی

    // ------------------- وضعیت‌های تحلیل جامع (جدید) -------------------
    const [analysisResult, setAnalysisResult] = useState(null);
    const [isAnalysisLoading, setIsAnalysisLoading] = useState(false);
    const [analysisError, setAnalysisError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false); 

    // ------------------- واکشی خلاصه بازار -------------------
    useEffect(() => {
        const loadMarketData = async () => {
            try {
                setErrorMarket(null);
                setIsLoadingMarket(true);
                const summaryData = await fetchMarketSummary();
                setMarketSummary(summaryData);
            } catch (err) {
                console.error('Error loading market data:', err);
                setErrorMarket('خطا در دریافت داده‌های بازار. لطفاً دوباره تلاش کنید.');
            } finally {
                setIsLoadingMarket(false);
            }
        };
        loadMarketData();
    }, []);
    
    // ------------------- منطق تحلیل (فراخوانی API و باز کردن Modal) -------------------
    const handleAnalyze = async () => {
        if (!symbolInput.trim()) return;
        
        const symbolToAnalyze = symbolInput.trim().toUpperCase();

        // 1. تنظیم نماد برای نمایش نمای تاریخی در پایین صفحه
        setSelectedSymbol(symbolToAnalyze);
        
        // 2. شروع تحلیل جامع و باز کردن Modal
        try {
            setAnalysisResult(null); // پاکسازی نتیجه قبلی
            setAnalysisError(null);
            setIsAnalysisLoading(true);
            setIsModalOpen(true); 

            const result = await fetchComprehensiveAnalysis(symbolToAnalyze);
            
            if (result.status === 'success') {
                setAnalysisResult(result);
            } else {
                setAnalysisError(result._error || 'تحلیل جامع موفقیت‌آمیز نبود.');
            }
            
        } catch (err) {
            console.error('Error fetching comprehensive analysis:', err);
            setAnalysisError('خطای شبکه یا سرور در اجرای تحلیل جامع.');
        } finally {
            setIsAnalysisLoading(false);
        }
    };
    
    // ------------------- منطق دکمه تلاش مجدد در Modal -------------------
    const handleRetryAnalysis = () => {
        if (selectedSymbol) {
            handleAnalyze(); // استفاده مجدد از تابع اصلی
        } else {
            setIsModalOpen(false);
        }
    };

    const isDaily = marketSummary && marketSummary.hasOwnProperty('sentiment');
    const isWeekly = marketSummary && marketSummary.hasOwnProperty('indices_data');

    return (
        <>
            <Head>
                <title>تحلیل بازار و سهام - داشبورد یاداترید</title>
                <meta name="description" content="تحلیل سنتیمنت روزانه و هفتگی بازار بورس ایران" />
            </Head>

            <Navbar />
            <PageHeader
                title="📊 تحلیل جامع بازار و سهام"
                subtitle={`آخرین وضعیت بازار در تاریخ ${marketSummary?.jdate || 'N/A'}`}
            />

            <main className={styles.pageContainer}>
                <div className={styles.contentWrapper}>
                    
                    {/* ------------------- نمایش خلاصه بازار ------------------- */}
                    {isLoadingMarket && (
                        <div className={styles.loadingBox}>
                            <div className={styles.loadingSpinner}></div>
                            <p>در حال بارگذاری داده‌های بازار...</p>
                        </div>
                    )}
                    {errorMarket && <p className={styles.errorText}>⚠️ {errorMarket}</p>}

                    {!isLoadingMarket && !errorMarket && (
                        <>
                            {isDaily && marketSummary?.sentiment && (
                                <>
                                    <MarketIndexDashboard sentimentData={marketSummary.sentiment} />
                                    <MarketSentimentDashboard sentimentData={marketSummary.sentiment} />
                                </>
                            )}
                            <SectorFlowTable sectors={marketSummary?.sector_summary} />
                            <ActiveWatchlist
                                symbols={marketSummary?.all_symbols}
                                isWeekly={isWeekly}
                            />
                        </>
                    )}

                    {/* ------------------- باکس جستجوی سهم (بازسازی شده) ------------------- */}
                    <div className={`${styles.card} ${styles.inputCard}`} style={{ marginTop: '3rem' }}>
                        <h3 className={styles.cardTitle}>تحلیل اختصاصی نماد (جامع و تاریخی)</h3>
                        <div className={styles.inputGroup}>
                            <input
                                type="text"
                                value={symbolInput}
                                onChange={(e) => setSymbolInput(e.target.value)}
                                placeholder="نماد مورد نظر (مثلاً شستا)"
                                className={styles.textInput}
                                onKeyPress={(e) => e.key === 'Enter' && handleAnalyze()}
                                disabled={isAnalysisLoading}
                            />
                            <button 
                                onClick={handleAnalyze} 
                                className={styles.analyzeButton}
                                disabled={isAnalysisLoading}
                            >
                                {isAnalysisLoading && selectedSymbol === symbolInput.trim().toUpperCase() ? 'در حال تحلیل...' : 'شروع تحلیل جامع 🚀'}
                            </button>
                        </div>
                    </div>

                    {/* ------------------- نمایش داده‌های تاریخی (حفظ شد) ------------------- */}
                    {selectedSymbol && (
                        <div style={{ marginTop: '2rem' }}>
                            <StockDetailView symbol={selectedSymbol} days={61} />
                        </div>
                    )}
                </div>
            </main>
            
            {/* ------------------- کامپوننت Modal برای تحلیل جامع ------------------- */}
            <Modal 
                isOpen={isModalOpen} 
                onClose={() => {
                    setIsModalOpen(false);
                    // در صورت بستن، لودینگ هم متوقف شود (فقط برای اطمینان)
                    setIsAnalysisLoading(false); 
                }}
                title={`گزارش تحلیل جامع: ${selectedSymbol || 'در حال بارگذاری...'}`}
            >
                {/* 1. حالت لودینگ */}
                {isAnalysisLoading && (
                    <div className={styles.loadingBox}>
                        <div className={styles.loadingSpinner}></div>
                        <p style={{ marginTop: '1rem' }}>در حال اجرای تحلیل جامع برای **{selectedSymbol}**...</p>
                    </div>
                )}

                {/* 2. حالت خطا */}
                {analysisError && !isAnalysisLoading && (
                    <div className={styles.errorText} style={{ padding: '2rem', textAlign: 'center' }}>
                        <p>❌ {analysisError}</p>
                        <button onClick={handleRetryAnalysis} className={styles.analyzeButton} style={{ marginTop: '1rem' }}>
                            تلاش مجدد
                        </button>
                    </div>
                )}

                {/* 3. حالت موفقیت */}
                {analysisResult && analysisResult.status === 'success' && !isAnalysisLoading && (
                    <ComprehensiveAnalysis 
                        analysisData={analysisResult} 
                        symbol={selectedSymbol} 
                    />
                )}
            </Modal>
        </>
    );
}