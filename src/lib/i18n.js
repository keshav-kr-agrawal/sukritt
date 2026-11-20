/**
 * src/lib/i18n.js
 * 
 * Lightweight bilingual dictionary and language helper (English & Arabic).
 * Supports RTL layout, cookies, and clinical disclaimer fallbacks.
 * 
 * NOTE: All Arabic strings marked with // TODO: review by native speaker / clinician
 */

export const DICTIONARIES = {
    en: {
        nav: {
            portal: 'Portal',
            aiChat: 'AI Support Chat',
            publicCounselorList: 'Public Counselor List',
            myProfile: 'My Profile',
            staffAi: 'Staff Wellness AI',
            myWellbeing: 'My Wellbeing',
            consultPsychologist: 'Consult Psychologist',
            counselingInbox: 'Counseling Inbox',
            referralBoard: 'Referral Board',
            wellnessAnalytics: 'Wellness Analytics',
            impactSafety: 'Impact & Safety',
            counselorAssistant: 'Counselor Assistant',
            privacyConsent: 'Privacy & Consent',
            logout: 'Logout',
            discreetMode: 'Discreet Mode',
            students: 'Students',
            staff: 'Staff',
            academics: 'Academics',
            settings: 'Settings'
        },
        consent: {
            modalTitle: 'Confidentiality & Data Protection Governance',
            modalSubtitle: 'Your privacy is protected by UAE Personal Data Protection Law design principles and strict role-based access.',
            sectionConsent: 'Consent Preferences',
            shareWithCounselor: 'Share check-in alerts with licensed campus counsellor',
            shareWithCounselorDesc: 'When enabled, campus mental health professionals can view your clinical score trends to coordinate support.',
            shareAnonymisedStats: 'Contribute anonymised, aggregate wellness statistics',
            shareAnonymisedStatsDesc: 'Supports institutional wellness policy without disclosing any personally identifiable information.',
            shareCareSummary: 'Allow generation of integrated Physical & Mental Care Summary',
            shareCareSummaryDesc: 'Enables printable one-page health summaries for your external doctor or primary care physician.',
            sectionDemographics: 'Voluntary Equity & Fairness Information',
            demographicsDesc: 'Optional. Used exclusively for equity monitoring (e.g. four-fifths rule fairness audits). Never used for profiling.',
            ageBand: 'Age Band',
            gender: 'Gender',
            nationality: 'Nationality',
            language: 'Preferred Language',
            preferNotToSay: 'Prefer not to say',
            saveAndProceed: 'Confirm & Save Preferences',
            savedSuccess: 'Privacy preferences updated successfully'
        },
        assessment: {
            clinicalDisclaimerBanner: 'Arabic version of this questionnaire is not yet clinically validated; showing the English version.',
            screeningNotDiagnosis: 'Screening instrument only — not a clinical diagnosis or replacement for a licensed practitioner.',
            introTitle: 'Standardized Clinical Check-In',
            introDesc: 'Choose an evidence-based self-report questionnaire. Your responses help identify the most appropriate level of care.',
            startAssessment: 'Begin Questionnaire',
            question: 'Question',
            of: 'of',
            next: 'Next Question',
            back: 'Back',
            submit: 'Complete Assessment',
            resultsTitle: 'Check-In Results & Summary',
            score: 'Total Score',
            severity: 'Identified Severity Band',
            recommendation: 'Clinical Care Tier Recommendation',
            retakeButton: 'Retake / New Check-In',
            emergencyNotice: 'If you are experiencing acute thoughts of harm, immediate 24/7 help is available.'
        },
        steppedCare: {
            tierTitle: 'Personalized Stepped Support Plan',
            tierSubtitle: 'Care recommendations are based on validated clinical score thresholds and trend changes.',
            requestReferral: 'Request Structured Referral',
            requestSubmitted: 'Referral request submitted to clinical team.',
            clinicianGenderPreference: 'Clinician Gender Preference',
            genderNoPreference: 'No preference',
            genderFemale: 'Female clinician',
            genderMale: 'Male clinician',
            typicalWait: 'Typical wait time:',
            days: 'days',
            coveredBy: 'Covered by:'
        },
        emergency: {
            title: 'Immediate Crisis & Emergency Support',
            subtitle: 'You are not alone. Free, confidential support is available 24/7 across the UAE.',
            counselorNotice: 'Campus clinical teams have been alerted for immediate safety coordination.',
            helplinesTitle: 'Direct UAE Support Helplines',
            nationalEmergency: 'National Emergency Medical Dispatch (UAE)',
            callNow: 'Call Now',
            close: 'Return to Portal'
        },
        discreet: {
            pageTitle: 'Sukrit Portal - Student Academic & Wellbeing Services',
            discreetTitle: 'Academic Services Portal',
            notificationTitle: 'Portal Update',
            notificationBody: 'You have a scheduled check-in activity available.'
        }
    },
    ar: {
        nav: {
            // TODO: review by native speaker / clinician
            portal: 'البوابة',
            aiChat: 'محادثة الدعم الذكي',
            publicCounselorList: 'دليل الأخصائيين النفسيين',
            myProfile: 'ملفي الشخصي',
            staffAi: 'الذكاء الاصطناعي لكادر العمل',
            myWellbeing: 'صحتي النفسية',
            consultPsychologist: 'استشارة أخصائي نفسي',
            counselingInbox: 'صندوق الاستشارات',
            referralBoard: 'لوحة الإحالات الطبية',
            wellnessAnalytics: 'تحليلات الصحة النفسية',
            impactSafety: 'الأثر والسلامة السريرية',
            counselorAssistant: 'مساعد الأخصائي النفسي',
            privacyConsent: 'الخصوصية والموافقة',
            logout: 'تسجيل الخروج',
            discreetMode: 'الوضع السري',
            students: 'الطلاب',
            staff: 'الكادر التعليمي',
            academics: 'الشؤون الأكاديمية',
            settings: 'الإعدادات'
        },
        consent: {
            // TODO: review by native speaker / clinician
            modalTitle: 'حوكمة السرية وحماية البيانات الشخصية',
            modalSubtitle: 'خصوصيتك محمية وفق مبادئ قانون حماية البيانات الشخصية الإماراتي وضوابط الوصول المشددة.',
            sectionConsent: 'خيارات الموافقة',
            shareWithCounselor: 'مشاركة تنبيهات التقييم مع المرشد النفسي المعتمد',
            shareWithCounselorDesc: 'عند التفعيل، يمكن للأخصائيين النفسيين الاطلاع على اتجاهات درجاتك لتنسيق الرعاية.',
            shareAnonymisedStats: 'المساهمة بإحصاءات عامة ومجهولة الهوية لدعم البرامج',
            shareAnonymisedStatsDesc: 'يدعم سياسات الصحة المؤسسية دون الكشف عن أي معلومات شخصية.',
            shareCareSummary: 'السماح بإنشاء ملخص الرعاية الصحية الموحد (الجسدية والنفسية)',
            shareCareSummaryDesc: 'يتيح طباعة ملخص صحي من صفحة واحدة لتقديمه لطبيبك العام أو المعالج.',
            sectionDemographics: 'بيانات طوعية لرصد العدالة والإنصاف',
            demographicsDesc: 'اختياري. يُستخدم حصرياً للتدقيق الإحصائي في العدالة والمساواة (قاعدة الأربعة أخماس). لا يُستخدم للتنميط.',
            ageBand: 'الفئة العمرية',
            gender: 'الجنس',
            nationality: 'الجنسية',
            language: 'اللغة المفضلة',
            preferNotToSay: 'أفضل عدم التحديد',
            saveAndProceed: 'تأكيد وحفظ خيارات الخصوصية',
            savedSuccess: 'تم تحديث تفضيلات الخصوصية بنجاح'
        },
        assessment: {
            // TODO: review by native speaker / clinician
            clinicalDisclaimerBanner: 'النسخة العربية من هذا الاستبيان لم يتم التحقق من صحتها سريرياً بعد؛ يتم عرض النسخة الإنجليزية المعتمدة.',
            screeningNotDiagnosis: 'أداة فحص سريري فقط — وليست تشخيصاً طبياً أو بديلاً عن استشارة الطبيب المختص.',
            introTitle: 'التقييم السريري المعياري',
            introDesc: 'اختر استبياناً معتمداً سريرياً. تساعد إجاباتك في تحديد المستوى الأنسب من الرعاية المتدرجة.',
            startAssessment: 'بدء الاستبيان',
            question: 'سؤال',
            of: 'من',
            next: 'السؤال التالي',
            back: 'السابق',
            submit: 'إنهاء التقييم السريري',
            resultsTitle: 'نتائج التقييم والملخص السريري',
            score: 'مجموع النقاط',
            severity: 'مستوى الشدة المحدد',
            recommendation: 'مستوى الرعاية المتدرجة الموصى به',
            retakeButton: 'إعادة التقييم / استبيان جديد',
            emergencyNotice: 'إذا كانت لديك أفكار ملحة بإيذاء النفس، فالمساعدة الطارئة متاحة على مدار الساعة مجاناً.'
        },
        steppedCare: {
            // TODO: review by native speaker / clinician
            tierTitle: 'خطة الرعاية المتدرجة المخصصة',
            tierSubtitle: 'تعتمد التوصيات على عتبات سريرية معتمدة وتغيرات درجات التقييم.',
            requestReferral: 'طلب إحالة سريرية منظمة',
            requestSubmitted: 'تم تقديم طلب الإحالة إلى الفريق السريري بنجاح.',
            clinicianGenderPreference: 'تفضيل جنس الأخصائي',
            genderNoPreference: 'لا يوجد تفضيل',
            genderFemale: 'أخصائية (أنثى)',
            genderMale: 'أخصائي (ذكر)',
            typicalWait: 'فترة الانتظار المتوقعة:',
            days: 'أيام',
            coveredBy: 'الجهة المغطية:'
        },
        emergency: {
            // TODO: review by native speaker / clinician
            title: 'الدعم الطارئ والمساعدة الفورية في الأزمات',
            subtitle: 'لست وحدك. الدعم السري والمجاني متاح على مدار الساعة في جميع أنحاء الإمارات.',
            counselorNotice: 'تم إخطار فريق الدعم السريري في الحرم الجامعي للتدخل السريع.',
            helplinesTitle: 'خطوط الدعم المباشرة في دولة الإمارات',
            nationalEmergency: 'الإسعاف الوطني والاستجابة الطارئة (الإمارات)',
            callNow: 'اتصل الآن',
            close: 'العودة للبوابة'
        },
        discreet: {
            // TODO: review by native speaker / clinician
            pageTitle: 'بوابة سكريت - الخدمات الطلابية والأكاديمية',
            discreetTitle: 'بوابة الخدمات الأكاديمية',
            notificationTitle: 'تحديث في البوابة',
            notificationBody: 'لديك نشاط متابعة مجدول متاح الآن.'
        }
    }
};

/**
 * Translate a dotted key path, e.g. t('ar', 'consent.modalTitle')
 */
export function t(lang = 'en', path = '') {
    const locale = lang === 'ar' ? 'ar' : 'en';
    const keys = path.split('.');
    let current = DICTIONARIES[locale];

    for (const key of keys) {
        if (!current || current[key] === undefined) {
            // Fallback to English
            let fallback = DICTIONARIES.en;
            for (const fbKey of keys) {
                if (!fallback || fallback[fbKey] === undefined) return path;
                fallback = fallback[fbKey];
            }
            return fallback;
        }
        current = current[key];
    }

    return current;
}

/**
 * Get the currently active language from client cookies or fallback to 'en'.
 */
export function getClientLanguage() {
    if (typeof document === 'undefined') return 'en';
    const match = document.cookie.match(/(?:^|;\s*)lang=([^;]+)/);
    return match && match[1] === 'ar' ? 'ar' : 'en';
}

/**
 * Set the client language cookie and reload to refresh RTL / LTR layout.
 */
export function setClientLanguage(lang) {
    if (typeof document === 'undefined') return;
    const target = lang === 'ar' ? 'ar' : 'en';
    document.cookie = `lang=${target}; path=/; max-age=31536000; SameSite=Lax`;
    window.location.reload();
}
