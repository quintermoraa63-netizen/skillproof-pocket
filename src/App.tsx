import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Globe,
  Link2,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';

// --- Types ---

type AppView = 'mini-task' | 'review' | 'proof-card';
type LangCode = 'en' | 'ar' | 'fr' | 'es';

type SkillCategory =
  | 'Spreadsheets & Data'
  | 'Customer Support'
  | 'Digital & Tech Basics'
  | 'Writing & Admin';

type ReviewPointStatus = 'pending' | 'developing' | 'confirmed';

interface ReviewPoints {
  taskCompleted: ReviewPointStatus;
  practicalSkillShown: ReviewPointStatus;
  readyForNextStep: ReviewPointStatus;
}

interface SkillCard {
  id: string;
  cardCode: string;
  learnerName: string;
  skillCategory: SkillCategory;
  taskTitle: string;
  taskSummary: string;
  reviewPoints: ReviewPoints;
  reviewerNote: string;
  reviewerNameRole: string;
  updatedAt: string;
  isSample?: boolean;
}

interface TaskPreset {
  id: string;
  title: Record<LangCode, string>;
  promptHint: Record<LangCode, string>;
}

interface CategoryOption {
  id: SkillCategory;
  shortDesc: Record<LangCode, string>;
  label: Record<LangCode, string>;
  tasks: TaskPreset[];
}

interface SharedCardPayload {
  card: SkillCard;
  seal: string;
}

// --- Multilingual UI Dictionary ---

const LANGUAGES: { code: LangCode; nativeLabel: string }[] = [
  { code: 'en', nativeLabel: 'English' },
  { code: 'ar', nativeLabel: 'العربية' },
  { code: 'fr', nativeLabel: 'Français' },
  { code: 'es', nativeLabel: 'Español' },
];

const UI_TEXT: Record<
  LangCode,
  {
    brand: string;
    navMiniTask: string;
    navReview: string;
    navProofCard: string;
    mobileMiniTask: string;
    mobileReview: string;
    mobileProofCard: string;
    newCard: string;
    languageLabel: string;
    step1Kicker: string;
    step1Title: string;
    step1Subtitle: string;
    learnerNameLabel: string;
    learnerNamePlaceholder: string;
    categoryLabel: string;
    categoryHelper: string;
    taskPickerLabel: string;
    taskPickerHelper: string;
    selected: string;
    choose: string;
    customTaskLabel: string;
    customTaskPlaceholder: string;
    taskSummaryLabel: string;
    taskSummaryFallbackHint: string;
    taskSummaryPlaceholder: string;
    autoSaveNote: string;
    continueToReview: string;
    errLearnerName: string;
    errTaskTitle: string;
    errTaskSummary: string;
    step2Kicker: string;
    step2Title: string;
    step2SubtitlePrefix: string;
    thisLearner: string;
    taskUnderReview: string;
    confirmAll3: string;
    checklistTitle: string;
    confirmedRatioSuffix: string;
    statusPending: string;
    statusDeveloping: string;
    statusConfirmed: string;
    reviewerNoteLabel: string;
    reviewerNoteHelper: string;
    reviewerNotePlaceholder: string;
    reviewerNameRoleLabel: string;
    reviewerNameRolePlaceholder: string;
    backToMiniTask: string;
    viewProofCard: string;
    errReviewPoints: string;
    errReviewerName: string;
    step3Kicker: string;
    step3Title: string;
    copySummary: string;
    copiedText: string;
    copyVerifyLink: string;
    copiedLink: string;
    printPdf: string;
    cardTrackTag: string;
    cardCodeLabel: string;
    sealLabel: string;
    learnerNameCardLabel: string;
    learnerNameFallback: string;
    validationResultLabel: string;
    of3Confirmed: string;
    demonstratedTaskLabel: string;
    noTaskSelected: string;
    taskSummaryCardLabel: string;
    noSummaryEntered: string;
    reviewSectionLabel: string;
    reviewerNoteCardLabel: string;
    noReviewerNote: string;
    reviewedByLabel: string;
    reviewerNotListed: string;
    issuedPrefix: string;
    qrHint: string;
    cardFooterNote: string;
    editMiniTask: string;
    editReview: string;
    pdfTip: string;
    pocketCardsTitle: string;
    cardSingular: string;
    cardPlural: string;
    newLearnerCard: string;
    sampleTag: string;
    cancel: string;
    confirmRemove: string;
    remove: string;
    restoreSamples: string;
    missionKicker: string;
    missionText: string;
    activeCardPrefix: string;
    savedCountSuffix: string;
    hide: string;
    switchText: string;
    footerLeft: string;
    footerRight: string;
    criteriaTaskCompleted: string;
    criteriaTaskCompletedHelp: string;
    criteriaPracticalSkill: string;
    criteriaPracticalSkillHelp: string;
    criteriaReadyNext: string;
    criteriaReadyNextHelp: string;
    sharedBannerKicker: string;
    sharedSealValidTitle: string;
    sharedSealValidDesc: string;
    sharedSealInvalidTitle: string;
    sharedSealInvalidDesc: string;
    sharedSaveCopy: string;
    sharedBackToApp: string;
  }
> = {
  en: {
    brand: 'SkillProof Pocket',
    navMiniTask: 'Mini-Task',
    navReview: '3-Point Review',
    navProofCard: 'Proof Card',
    mobileMiniTask: '1. Mini-Task',
    mobileReview: '2. 3-Point Review',
    mobileProofCard: '3. Proof Card',
    newCard: 'New Card',
    languageLabel: 'Language',
    step1Kicker: 'Step 1 of 3 · Learner Demonstration',
    step1Title: 'Mini-Task Entry',
    step1Subtitle:
      'Record a short, practical task completed without needing formal paper certificates.',
    learnerNameLabel: 'Learner Name',
    learnerNamePlaceholder: 'e.g., Tariq Al-Mansoor',
    categoryLabel: 'Choose a Skill Category',
    categoryHelper: 'Pick the area that best matches the practical task shown.',
    taskPickerLabel: 'Pick a Short Practical Task',
    taskPickerHelper:
      'Select a starter task below or edit the title to match what was demonstrated.',
    selected: 'Selected',
    choose: 'Choose',
    customTaskLabel: 'Task Title (you can customize this)',
    customTaskPlaceholder: 'Enter practical task title',
    taskSummaryLabel: 'Short Task Summary or Notes',
    taskSummaryFallbackHint:
      'Describe in 1–3 simple sentences what the learner built, solved, or organized.',
    taskSummaryPlaceholder: 'Write what was done, tools used, and the final result...',
    autoSaveNote: 'Changes save automatically on this device.',
    continueToReview: 'Continue to 3-Point Review',
    errLearnerName: 'Please enter the learner’s name before continuing.',
    errTaskTitle: 'Please select or enter a practical task title.',
    errTaskSummary: 'Please add a short summary of what was completed.',
    step2Kicker: 'Step 2 of 3 · Mentor, Peer, or Employer Check',
    step2Title: '3-Point Review',
    step2SubtitlePrefix: 'Confirm the three practical checkpoints below for',
    thisLearner: 'this learner',
    taskUnderReview: 'Task Under Review',
    confirmAll3: 'Confirm All 3',
    checklistTitle: 'Practical Validation Checklist',
    confirmedRatioSuffix: 'Confirmed',
    statusPending: 'Not Yet',
    statusDeveloping: 'Developing',
    statusConfirmed: 'Confirmed',
    reviewerNoteLabel: 'Short Reviewer Note',
    reviewerNoteHelper:
      'Share one concrete observation about accuracy, attitude, or next step readiness.',
    reviewerNotePlaceholder:
      'e.g., Clear spreadsheet formulas and careful error checking. Ready for entry-level admin tasks.',
    reviewerNameRoleLabel: 'Reviewer Name & Role',
    reviewerNameRolePlaceholder: 'e.g., Elena Novak — Digital Skills Mentor',
    backToMiniTask: 'Back to Mini-Task',
    viewProofCard: 'View Proof Card',
    errReviewPoints: 'Please mark at least one review checkpoint before creating the Proof Card.',
    errReviewerName: 'Please enter the reviewer’s name and role.',
    step3Kicker: 'Step 3 of 3 · Portable 1-Page Credential',
    step3Title: 'SkillProof Pocket Card',
    copySummary: 'Copy Summary',
    copiedText: 'Copied Text',
    copyVerifyLink: 'Copy Share Link',
    copiedLink: 'Copied Link',
    printPdf: 'Print / Save PDF',
    cardTrackTag: 'Track 1 · Credential Recognition & Skills Validation (SDGs 4 & 8)',
    cardCodeLabel: 'Card Code',
    sealLabel: 'Integrity Seal',
    learnerNameCardLabel: 'Learner Name',
    learnerNameFallback: 'Learner Name Needed',
    validationResultLabel: 'Validation Result',
    of3Confirmed: 'of 3 Confirmed',
    demonstratedTaskLabel: 'Demonstrated Practical Task',
    noTaskSelected: 'No practical task selected',
    taskSummaryCardLabel: 'Task Summary',
    noSummaryEntered:
      'No task summary entered yet. Go to Mini-Task to add a brief description of the work completed.',
    reviewSectionLabel: '3-Point Practical Review',
    reviewerNoteCardLabel: 'Reviewer Note',
    noReviewerNote:
      'No reviewer note added yet. Use 3-Point Review to leave short feedback.',
    reviewedByLabel: 'Reviewed By',
    reviewerNotListed: 'Reviewer not listed',
    issuedPrefix: 'Issued',
    qrHint: 'Scan to open read-only card & check seal',
    cardFooterNote:
      'Portable proof of practical work · Designed for displaced learners without paper certificates',
    editMiniTask: 'Edit Mini-Task',
    editReview: 'Edit 3-Point Review',
    pdfTip: 'Tip: Choose “Save as PDF” in your print dialog to keep a portable file.',
    pocketCardsTitle: 'Pocket Cards',
    cardSingular: 'card',
    cardPlural: 'cards',
    newLearnerCard: 'New Learner Card',
    sampleTag: 'Sample',
    cancel: 'Cancel',
    confirmRemove: 'Confirm Remove',
    remove: 'Remove',
    restoreSamples: 'Restore Sample Cards',
    missionKicker: 'Track 1 · SDGs 4 & 8',
    missionText:
      'Built for displaced learners and refugees to document real, hands-on skills in three quick steps—even without prior paper certificates.',
    activeCardPrefix: 'Active Card',
    savedCountSuffix: 'saved',
    hide: 'Hide',
    switchText: 'Switch',
    footerLeft: 'SkillProof Pocket · Track 1: Credential Recognition & Skills Validation',
    footerRight: 'Supporting SDGs 4 & 8 · Offline-ready local browser storage',
    criteriaTaskCompleted: 'Task Completed',
    criteriaTaskCompletedHelp:
      'The learner finished the core practical task from start to finish.',
    criteriaPracticalSkill: 'Practical Skill Shown',
    criteriaPracticalSkillHelp:
      'Work shows real hands-on accuracy, clarity, or problem-solving.',
    criteriaReadyNext: 'Ready for Next Step',
    criteriaReadyNextHelp:
      'Ready to apply this skill in an apprenticeship, volunteer shift, or job trial.',
    sharedBannerKicker: 'Read-Only Shared Proof Card',
    sharedSealValidTitle: 'Integrity Seal Verified',
    sharedSealValidDesc:
      'The SHA-256 seal matches this card’s details and was not altered after export.',
    sharedSealInvalidTitle: 'Integrity Seal Mismatch',
    sharedSealInvalidDesc:
      'This link appears modified or incomplete. Check with the learner or reviewer directly.',
    sharedSaveCopy: 'Save Copy to My Pocket',
    sharedBackToApp: 'Open Workspace',
  },
  ar: {
    brand: 'SkillProof Pocket',
    navMiniTask: 'المهمة العملية',
    navReview: 'مراجعة ٣ نقاط',
    navProofCard: 'بطاقة الإثبات',
    mobileMiniTask: '١. المهمة',
    mobileReview: '٢. المراجعة',
    mobileProofCard: '٣. البطاقة',
    newCard: 'بطاقة جديدة',
    languageLabel: 'اللغة',
    step1Kicker: 'الخطوة ١ من ٣ · عرض عملي للمتعلم',
    step1Title: 'إدخال المهمة العملية',
    step1Subtitle:
      'وثّق مهمة عملية قصيرة أُنجزت بنجاح دون الحاجة إلى شهادات ورقية مسبقة.',
    learnerNameLabel: 'اسم المتعلم',
    learnerNamePlaceholder: 'مثال: طارق المنصور',
    categoryLabel: 'اختر مجال المهارة',
    categoryHelper: 'اختر المجال الأقرب للمهمة العملية التي تم تنفيذها.',
    taskPickerLabel: 'اختر مهمة عملية قصيرة',
    taskPickerHelper: 'اختر مهمة مقترحة أدناه أو عدّل العنوان ليطابق العمل المنجز.',
    selected: 'مختارة',
    choose: 'اختر',
    customTaskLabel: 'عنوان المهمة (يمكنك تعديله)',
    customTaskPlaceholder: 'أدخل عنوان المهمة العملية',
    taskSummaryLabel: 'ملخص قصير أو ملاحظات المهمة',
    taskSummaryFallbackHint:
      'اكتب في جملتين أو ثلاث ما قام المتعلم ببنائه أو حله أو تنظيمه.',
    taskSummaryPlaceholder: 'اشرح ما تم إنجازه والأدوات المستخدمة والنتيجة النهائية...',
    autoSaveNote: 'تُحفظ التعديلات تلقائياً على هذا الجهاز.',
    continueToReview: 'المتابعة إلى مراجعة ٣ نقاط',
    errLearnerName: 'يرجى إدخال اسم المتعلم قبل المتابعة.',
    errTaskTitle: 'يرجى اختيار أو كتابة عنوان المهمة العملية.',
    errTaskSummary: 'يرجى إضافة ملخص قصير لما تم إنجازه.',
    step2Kicker: 'الخطوة ٢ من ٣ · تقييم المرشد أو الزميل أو صاحب العمل',
    step2Title: 'مراجعة ٣ نقاط',
    step2SubtitlePrefix: 'أكّد نقاط التحقق العملية الثلاث التالية لـ',
    thisLearner: 'هذا المتعلم',
    taskUnderReview: 'المهمة قيد المراجعة',
    confirmAll3: 'تأكيد الكل (٣)',
    checklistTitle: 'قائمة التحقق العملي',
    confirmedRatioSuffix: 'مؤكد',
    statusPending: 'لم يُنجز',
    statusDeveloping: 'قيد التطور',
    statusConfirmed: 'مؤكد',
    reviewerNoteLabel: 'ملاحظة المراجع القصيرة',
    reviewerNoteHelper:
      'شارك ملاحظة عملية واحدة حول الدقة أو الأداء أو الجاهزية للخطوة التالية.',
    reviewerNotePlaceholder:
      'مثال: صيغ جداول دقيقة ومراجعة منظمة للأرقام. جاهز لمهام المساعدة الإدارية المبتدئة.',
    reviewerNameRoleLabel: 'اسم المراجع وصفته',
    reviewerNameRolePlaceholder: 'مثال: إيلينا نوفاك — مرشدة المهارات الرقمية',
    backToMiniTask: 'العودة إلى المهمة',
    viewProofCard: 'عرض بطاقة الإثبات',
    errReviewPoints: 'يرجى تحديد نقطة تقييم واحدة على الأقل قبل إنشاء البطاقة.',
    errReviewerName: 'يرجى إدخال اسم المراجع وصفته.',
    step3Kicker: 'الخطوة ٣ من ٣ · شهادة محمولة من صفحة واحدة',
    step3Title: 'بطاقة SkillProof Pocket',
    copySummary: 'نسخ الملخص',
    copiedText: 'تم النسخ',
    copyVerifyLink: 'نسخ رابط التحقق',
    copiedLink: 'تم نسخ الرابط',
    printPdf: 'طباعة / حفظ PDF',
    cardTrackTag: 'المسار ١ · الاعتراف بالمهارات والتحقق العملي (هدفا التنمية ٤ و ٨)',
    cardCodeLabel: 'رمز البطاقة',
    sealLabel: 'ختم السلامة',
    learnerNameCardLabel: 'اسم المتعلم',
    learnerNameFallback: 'الاسم مطلوب',
    validationResultLabel: 'نتيجة التحقق',
    of3Confirmed: 'من ٣ مؤكد',
    demonstratedTaskLabel: 'المهمة العملية المنجزة',
    noTaskSelected: 'لم يتم اختيار مهمة',
    taskSummaryCardLabel: 'ملخص المهمة',
    noSummaryEntered:
      'لم يُكتب ملخص للمهمة بعد. انتقل إلى المهمة العملية لإضافة وصف قصير.',
    reviewSectionLabel: 'مراجعة ٣ نقاط عملية',
    reviewerNoteCardLabel: 'ملاحظة المراجع',
    noReviewerNote: 'لا توجد ملاحظة مراجع بعد. استخدم مراجعة ٣ نقاط لإضافة تقييم قصير.',
    reviewedByLabel: 'تمت المراجعة بواسطة',
    reviewerNotListed: 'المراجع غير مذكور',
    issuedPrefix: 'تاريخ الإصدار',
    qrHint: 'امسح الرمز لفتح البطاقة والتحقق من الختم',
    cardFooterNote:
      'إثبات عملي محمول للعمل المنجز · مصمم للمتعلمين النازحين واللاجئين دون شهادات ورقية',
    editMiniTask: 'تعديل المهمة',
    editReview: 'تعديل المراجعة',
    pdfTip: 'نصيحة: اختر «حفظ بصيغة PDF» من نافذة الطباعة للاحتفاظ بنسخة محمولة.',
    pocketCardsTitle: 'البطاقات المحفوظة',
    cardSingular: 'بطاقة',
    cardPlural: 'بطاقات',
    newLearnerCard: 'بطاقة متعلم جديدة',
    sampleTag: 'نموذج',
    cancel: 'إلغاء',
    confirmRemove: 'تأكيد الحذف',
    remove: 'حذف',
    restoreSamples: 'استعادة البطاقات النموذجية',
    missionKicker: 'المسار ١ · هدفا التنمية ٤ و ٨',
    missionText:
      'مصمم لمساعدة المتعلمين النازحين واللاجئين على توثيق مهاراتهم العملية في ثلاث خطوات سريعة—حتى بدون شهادات ورقية.',
    activeCardPrefix: 'البطاقة الحالية',
    savedCountSuffix: 'محفوظة',
    hide: 'إخفاء',
    switchText: 'تبديل',
    footerLeft: 'SkillProof Pocket · المسار ١: الاعتراف بالمهارات والتحقق العملي',
    footerRight: 'دعم أهداف التنمية ٤ و ٨ · حفظ محلي يعمل دون اتصال',
    criteriaTaskCompleted: 'اكتمال المهمة',
    criteriaTaskCompletedHelp: 'أنهى المتعلم المهمة العملية الأساسية من البداية إلى النهاية.',
    criteriaPracticalSkill: 'ظهور المهارة العملية',
    criteriaPracticalSkillHelp: 'يُظهر العمل دقة حقيقية ووضوحاً أو قدرة على حل المشكلات.',
    criteriaReadyNext: 'جاهز للخطوة التالية',
    criteriaReadyNextHelp: 'جاهز لتطبيق هذه المهارة في تدريب عملي أو عمل تطوعي أو تجربة وظيفية.',
    sharedBannerKicker: 'بطاقة إثبات مشاركة للقراءة فقط',
    sharedSealValidTitle: 'تم التحقق من ختم السلامة',
    sharedSealValidDesc: 'يطابق ختم SHA-256 تفاصيل هذه البطاقة ولم تتغير بياناتها بعد التصدير.',
    sharedSealInvalidTitle: 'عدم تطابق ختم السلامة',
    sharedSealInvalidDesc: 'يبدو أن هذا الرابط قد تم تعديله أو أنه غير مكتمل. تحقق مع المتعلم أو المراجع.',
    sharedSaveCopy: 'حفظ نسخة في بطاقاتي',
    sharedBackToApp: 'فتح مساحة العمل',
  },
  fr: {
    brand: 'SkillProof Pocket',
    navMiniTask: 'Mini-Tâche',
    navReview: 'Évaluation 3 Points',
    navProofCard: 'Carte Preuve',
    mobileMiniTask: '1. Mini-Tâche',
    mobileReview: '2. Évaluation',
    mobileProofCard: '3. Carte Preuve',
    newCard: 'Nouvelle Carte',
    languageLabel: 'Langue',
    step1Kicker: 'Étape 1 sur 3 · Démonstration de l’apprenant',
    step1Title: 'Saisie de la Mini-Tâche',
    step1Subtitle:
      'Documentez une courte tâche pratique réalisée sans avoir besoin de diplômes papier.',
    learnerNameLabel: 'Nom de l’apprenant',
    learnerNamePlaceholder: 'ex. Tariq Al-Mansoor',
    categoryLabel: 'Choisir une catégorie de compétence',
    categoryHelper: 'Sélectionnez le domaine correspondant à la tâche réalisée.',
    taskPickerLabel: 'Choisir une tâche pratique',
    taskPickerHelper:
      'Sélectionnez un exemple ci-dessous ou personnalisez le titre.',
    selected: 'Sélectionné',
    choose: 'Choisir',
    customTaskLabel: 'Titre de la tâche (modifiable)',
    customTaskPlaceholder: 'Entrez le titre de la tâche pratique',
    taskSummaryLabel: 'Résumé ou notes sur la tâche',
    taskSummaryFallbackHint:
      'Décrivez en 1 à 3 phrases ce que l’apprenant a créé, résolu ou organisé.',
    taskSummaryPlaceholder: 'Décrivez ce qui a été fait, les outils utilisés et le résultat...',
    autoSaveNote: 'Enregistrement automatique sur cet appareil.',
    continueToReview: 'Continuer vers l’évaluation',
    errLearnerName: 'Veuillez saisir le nom de l’apprenant avant de continuer.',
    errTaskTitle: 'Veuillez sélectionner ou saisir le titre de la tâche.',
    errTaskSummary: 'Veuillez ajouter un court résumé du travail réalisé.',
    step2Kicker: 'Étape 2 sur 3 · Vérification par un mentor ou pair',
    step2Title: 'Évaluation en 3 Points',
    step2SubtitlePrefix: 'Validez les trois critères pratiques ci-dessous pour',
    thisLearner: 'cet apprenant',
    taskUnderReview: 'Tâche évaluée',
    confirmAll3: 'Tout confirmer (3)',
    checklistTitle: 'Grille de validation pratique',
    confirmedRatioSuffix: 'Confirmés',
    statusPending: 'Pas encore',
    statusDeveloping: 'En progrès',
    statusConfirmed: 'Confirmé',
    reviewerNoteLabel: 'Note courte de l’évaluateur',
    reviewerNoteHelper:
      'Partagez une observation concrète sur la précision, l’attitude ou l’autonomie.',
    reviewerNotePlaceholder:
      'ex. Formules claires et vérification soignée. Prêt pour un poste d’assistant.',
    reviewerNameRoleLabel: 'Nom et rôle de l’évaluateur',
    reviewerNameRolePlaceholder: 'ex. Elena Novak — Mentore compétences numériques',
    backToMiniTask: 'Retour à la Mini-Tâche',
    viewProofCard: 'Voir la Carte Preuve',
    errReviewPoints: 'Veuillez évaluer au moins un point avant d’afficher la carte.',
    errReviewerName: 'Veuillez indiquer le nom et le rôle de l’évaluateur.',
    step3Kicker: 'Étape 3 sur 3 · Attestation portable sur 1 page',
    step3Title: 'Carte SkillProof Pocket',
    copySummary: 'Copier le résumé',
    copiedText: 'Texte copié',
    copyVerifyLink: 'Copier le lien',
    copiedLink: 'Lien copié',
    printPdf: 'Imprimer / Enregistrer PDF',
    cardTrackTag: 'Volet 1 · Reconnaissance et validation des compétences (ODD 4 & 8)',
    cardCodeLabel: 'Code Carte',
    sealLabel: 'Sceau d’intégrité',
    learnerNameCardLabel: 'Nom de l’apprenant',
    learnerNameFallback: 'Nom requis',
    validationResultLabel: 'Résultat',
    of3Confirmed: 'sur 3 Confirmés',
    demonstratedTaskLabel: 'Tâche pratique démontrée',
    noTaskSelected: 'Aucune tâche sélectionnée',
    taskSummaryCardLabel: 'Résumé de la tâche',
    noSummaryEntered:
      'Aucun résumé saisi. Revenez à Mini-Tâche pour décrire le travail réalisé.',
    reviewSectionLabel: 'Évaluation pratique en 3 points',
    reviewerNoteCardLabel: 'Note de l’évaluateur',
    noReviewerNote:
      'Aucune note ajoutée. Utilisez l’étape Évaluation pour laisser un retour.',
    reviewedByLabel: 'Évalué par',
    reviewerNotListed: 'Évaluateur non indiqué',
    issuedPrefix: 'Émise le',
    qrHint: 'Scanner pour ouvrir la carte et vérifier le sceau',
    cardFooterNote:
      'Preuve portable de travail pratique · Conçue pour les apprenants déplacés sans diplômes papier',
    editMiniTask: 'Modifier la Mini-Tâche',
    editReview: 'Modifier l’évaluation',
    pdfTip: 'Astuce : Choisissez « Enregistrer au format PDF » lors de l’impression.',
    pocketCardsTitle: 'Cartes Pocket',
    cardSingular: 'carte',
    cardPlural: 'cartes',
    newLearnerCard: 'Nouvelle Carte',
    sampleTag: 'Exemple',
    cancel: 'Annuler',
    confirmRemove: 'Confirmer',
    remove: 'Supprimer',
    restoreSamples: 'Restaurer les exemples',
    missionKicker: 'Volet 1 · ODD 4 & 8',
    missionText:
      'Conçu pour aider les personnes déplacées et réfugiées à prouver leurs compétences pratiques en trois étapes simples, sans certificat papier.',
    activeCardPrefix: 'Carte active',
    savedCountSuffix: 'enregistrées',
    hide: 'Masquer',
    switchText: 'Changer',
    footerLeft: 'SkillProof Pocket · Volet 1 : Validation des compétences',
    footerRight: 'ODD 4 & 8 · Sauvegarde locale hors ligne',
    criteriaTaskCompleted: 'Tâche terminée',
    criteriaTaskCompletedHelp: 'L’apprenant a mené la tâche pratique jusqu’au bout.',
    criteriaPracticalSkill: 'Compétence démontrée',
    criteriaPracticalSkillHelp:
      'Le travail montre de la précision, de la clarté ou du sens pratique.',
    criteriaReadyNext: 'Prêt pour l’étape suivante',
    criteriaReadyNextHelp:
      'Prêt à appliquer cette compétence en stage, bénévolat ou essai professionnel.',
    sharedBannerKicker: 'Carte Preuve partagée (lecture seule)',
    sharedSealValidTitle: 'Sceau d’intégrité vérifié',
    sharedSealValidDesc:
      'Le sceau SHA-256 correspond aux données de cette carte (non modifiée après export).',
    sharedSealInvalidTitle: 'Sceau d’intégrité non valide',
    sharedSealInvalidDesc:
      'Ce lien semble modifié ou incomplet. Vérifiez directement avec l’apprenant ou le mentor.',
    sharedSaveCopy: 'Enregistrer une copie',
    sharedBackToApp: 'Ouvrir l’espace de travail',
  },
  es: {
    brand: 'SkillProof Pocket',
    navMiniTask: 'Mini-Tarea',
    navReview: 'Revisión 3 Puntos',
    navProofCard: 'Tarjeta Prueba',
    mobileMiniTask: '1. Mini-Tarea',
    mobileReview: '2. Revisión',
    mobileProofCard: '3. Tarjeta',
    newCard: 'Nueva Tarjeta',
    languageLabel: 'Idioma',
    step1Kicker: 'Paso 1 de 3 · Demostración práctica',
    step1Title: 'Registro de Mini-Tarea',
    step1Subtitle:
      'Registra una tarea práctica breve completada sin necesidad de certificados en papel.',
    learnerNameLabel: 'Nombre del participante',
    learnerNamePlaceholder: 'ej. Tariq Al-Mansoor',
    categoryLabel: 'Elige una categoría de habilidad',
    categoryHelper: 'Selecciona el área que mejor coincide con la tarea demostrada.',
    taskPickerLabel: 'Elige una tarea práctica corta',
    taskPickerHelper:
      'Selecciona una tarea de inicio o edita el título según lo demostrado.',
    selected: 'Seleccionada',
    choose: 'Elegir',
    customTaskLabel: 'Título de la tarea (puedes editarlo)',
    customTaskPlaceholder: 'Escribe el título de la tarea',
    taskSummaryLabel: 'Resumen breve o notas de la tarea',
    taskSummaryFallbackHint:
      'Describe en 1 a 3 frases qué construyó, resolvió u organizó la persona.',
    taskSummaryPlaceholder: 'Describe lo realizado, herramientas usadas y resultado final...',
    autoSaveNote: 'Los cambios se guardan automáticamente en este dispositivo.',
    continueToReview: 'Continuar a Revisión de 3 Puntos',
    errLearnerName: 'Por favor ingresa el nombre del participante antes de continuar.',
    errTaskTitle: 'Por favor selecciona o escribe un título de tarea.',
    errTaskSummary: 'Por favor agrega un resumen breve de lo que se completó.',
    step2Kicker: 'Paso 2 de 3 · Verificación por mentor o par',
    step2Title: 'Revisión de 3 Puntos',
    step2SubtitlePrefix: 'Confirma los tres puntos prácticos a continuación para',
    thisLearner: 'este participante',
    taskUnderReview: 'Tarea en revisión',
    confirmAll3: 'Confirmar los 3',
    checklistTitle: 'Lista de validación práctica',
    confirmedRatioSuffix: 'Confirmados',
    statusPending: 'Aún no',
    statusDeveloping: 'En progreso',
    statusConfirmed: 'Confirmado',
    reviewerNoteLabel: 'Nota breve del revisor',
    reviewerNoteHelper:
      'Comparte una observación concreta sobre precisión, claridad o preparación.',
    reviewerNotePlaceholder:
      'ej. Fórmulas claras y buena revisión de datos. Listo para tareas administrativas iniciales.',
    reviewerNameRoleLabel: 'Nombre y rol del revisor',
    reviewerNameRolePlaceholder: 'ej. Elena Novak — Mentora de habilidades digitales',
    backToMiniTask: 'Volver a Mini-Tarea',
    viewProofCard: 'Ver Tarjeta Prueba',
    errReviewPoints: 'Marca al menos un punto de revisión antes de ver la tarjeta.',
    errReviewerName: 'Por favor ingresa el nombre y rol del revisor.',
    step3Kicker: 'Paso 3 de 3 · Credencial portátil de 1 página',
    step3Title: 'Tarjeta SkillProof Pocket',
    copySummary: 'Copiar resumen',
    copiedText: 'Texto copiado',
    copyVerifyLink: 'Copiar enlace',
    copiedLink: 'Enlace copiado',
    printPdf: 'Imprimir / Guardar PDF',
    cardTrackTag: 'Eje 1 · Reconocimiento y validación de habilidades (ODS 4 y 8)',
    cardCodeLabel: 'Código',
    sealLabel: 'Sello de integridad',
    learnerNameCardLabel: 'Nombre del participante',
    learnerNameFallback: 'Nombre pendiente',
    validationResultLabel: 'Validación',
    of3Confirmed: 'de 3 Confirmados',
    demonstratedTaskLabel: 'Tarea práctica demostrada',
    noTaskSelected: 'Sin tarea seleccionada',
    taskSummaryCardLabel: 'Resumen de la tarea',
    noSummaryEntered:
      'Aún no hay resumen. Ve a Mini-Tarea para describir el trabajo completado.',
    reviewSectionLabel: 'Revisión práctica de 3 puntos',
    reviewerNoteCardLabel: 'Nota del revisor',
    noReviewerNote:
      'Aún no hay nota del revisor. Usa Revisión 3 Puntos para agregar comentarios.',
    reviewedByLabel: 'Revisado por',
    reviewerNotListed: 'Revisor no indicado',
    issuedPrefix: 'Emitida el',
    qrHint: 'Escanea para abrir la tarjeta y verificar el sello',
    cardFooterNote:
      'Prueba portátil de trabajo práctico · Diseñada para personas desplazadas sin certificados en papel',
    editMiniTask: 'Editar Mini-Tarea',
    editReview: 'Editar Revisión',
    pdfTip: 'Consejo: Elige “Guardar como PDF” en el diálogo de impresión.',
    pocketCardsTitle: 'Tarjetas Pocket',
    cardSingular: 'tarjeta',
    cardPlural: 'tarjetas',
    newLearnerCard: 'Nueva Tarjeta',
    sampleTag: 'Ejemplo',
    cancel: 'Cancelar',
    confirmRemove: 'Confirmar',
    remove: 'Quitar',
    restoreSamples: 'Restaurar ejemplos',
    missionKicker: 'Eje 1 · ODS 4 y 8',
    missionText:
      'Creada para que personas desplazadas y refugiadas validen habilidades prácticas en tres pasos rápidos, incluso sin certificados en papel.',
    activeCardPrefix: 'Tarjeta activa',
    savedCountSuffix: 'guardadas',
    hide: 'Ocultar',
    switchText: 'Cambiar',
    footerLeft: 'SkillProof Pocket · Eje 1: Reconocimiento de habilidades',
    footerRight: 'Apoyando ODS 4 y 8 · Almacenamiento local sin conexión',
    criteriaTaskCompleted: 'Tarea completada',
    criteriaTaskCompletedHelp: 'Completó la tarea práctica principal de principio a fin.',
    criteriaPracticalSkill: 'Habilidad práctica demostrada',
    criteriaPracticalSkillHelp:
      'El trabajo muestra precisión real, claridad o resolución de problemas.',
    criteriaReadyNext: 'Listo para el siguiente paso',
    criteriaReadyNextHelp:
      'Listo para aplicar esta habilidad en una práctica, voluntariado o prueba laboral.',
    sharedBannerKicker: 'Tarjeta compartida de solo lectura',
    sharedSealValidTitle: 'Sello de integridad verificado',
    sharedSealValidDesc:
      'El sello SHA-256 coincide con los datos de esta tarjeta y no fue alterado tras exportar.',
    sharedSealInvalidTitle: 'Sello de integridad no coincide',
    sharedSealInvalidDesc:
      'Este enlace parece modificado o incompleto. Confirma directamente con el participante o revisor.',
    sharedSaveCopy: 'Guardar copia en mis tarjetas',
    sharedBackToApp: 'Abrir espacio de trabajo',
  },
};

// --- Categories & Translated Starter Tasks ---

const SKILL_CATEGORIES: CategoryOption[] = [
  {
    id: 'Spreadsheets & Data',
    label: {
      en: 'Spreadsheets & Data',
      ar: 'الجداول والبيانات',
      fr: 'Tableurs & Données',
      es: 'Hojas de cálculo y Datos',
    },
    shortDesc: {
      en: 'Tables, totals, clean sorting, and simple budgets',
      ar: 'الجداول والمجاميع والفرز المنظم والميزانيات البسيطة',
      fr: 'Tableaux, totaux, tri propre et budgets simples',
      es: 'Tablas, totales, orden limpio y presupuestos simples',
    },
    tasks: [
      {
        id: 'sd-inventory',
        title: {
          en: 'Track Monthly Supply Inventory',
          ar: 'تتبع مخزون الإمدادات الشهرية',
          fr: 'Suivre l’inventaire mensuel des fournitures',
          es: 'Controlar el inventario mensual de suministros',
        },
        promptHint: {
          en: 'Example: Listed 40 clinic items in rows, used SUM formulas for quantities, and highlighted low-stock supplies.',
          ar: 'مثال: إدراج ٤٠ صنفاً في صفوف، استخدام دالة SUM للكميات، وتمييز المواد منخفضة المخزون.',
          fr: 'Exemple : Liste de 40 articles en lignes, formules SOMME pour les quantités et repérage des stocks faibles.',
          es: 'Ejemplo: Listó 40 artículos en filas, usó fórmulas SUMA para cantidades y marcó los productos con bajo stock.',
        },
      },
      {
        id: 'sd-budget',
        title: {
          en: 'Build a Weekly Expense Sheet',
          ar: 'إعداد جدول مصروفات أسبوعي',
          fr: 'Créer une feuille de dépenses hebdomadaire',
          es: 'Crear una hoja de gastos semanal',
        },
        promptHint: {
          en: 'Example: Categorized 25 receipts by date and type, calculated weekly totals, and checked the remaining balance.',
          ar: 'مثال: تصنيف ٢٥ إيصالاً حسب التاريخ والنوع، وحساب المجموع الأسبوعي والرصيد المتبقي.',
          fr: 'Exemple : Classement de 25 reçus par date et catégorie, calcul des totaux hebdomadaires et du solde.',
          es: 'Ejemplo: Clasificó 25 recibos por fecha y tipo, calculó totales semanales y verificó el saldo restante.',
        },
      },
      {
        id: 'sd-cleanup',
        title: {
          en: 'Clean and Sort Contact Records',
          ar: 'تنظيف وفرز سجلات جهات الاتصال',
          fr: 'Nettoyer et trier une liste de contacts',
          es: 'Limpiar y ordenar registros de contactos',
        },
        promptHint: {
          en: 'Example: Removed duplicate entries, standardized phone number formats, and sorted 60 rows alphabetically.',
          ar: 'مثال: حذف السجلات المكررة، توحيد صيغة أرقام الهاتف، وفرز ٦٠ صفاً أبجدياً.',
          fr: 'Exemple : Suppression des doublons, harmonisation des numéros de téléphone et tri alphabétique de 60 lignes.',
          es: 'Ejemplo: Eliminó duplicados, unificó formatos de teléfono y ordenó 60 filas alfabéticamente.',
        },
      },
    ],
  },
  {
    id: 'Customer Support',
    label: {
      en: 'Customer Support',
      ar: 'دعم العملاء',
      fr: 'Support Client',
      es: 'Atención al Cliente',
    },
    shortDesc: {
      en: 'Calm problem-solving, clear replies, and follow-ups',
      ar: 'حل المشكلات بهدوء، ردود واضحة، ومتابعة الطلبات',
      fr: 'Résolution calme, réponses claires et suivis',
      es: 'Resolución calmada, respuestas claras y seguimiento',
    },
    tasks: [
      {
        id: 'cs-delay',
        title: {
          en: 'Resolve a Delayed Order Inquiry',
          ar: 'الرد على استفسار طلب متأخر',
          fr: 'Répondre à une demande sur une commande retardée',
          es: 'Resolver una consulta por pedido retrasado',
        },
        promptHint: {
          en: 'Example: Wrote a polite message acknowledging the delay, explained the new delivery date, and offered clear next steps.',
          ar: 'مثال: كتابة رسالة مهذبة توضح سبب التأخير، وتحديد موعد التسليم الجديد مع خيارات واضحة.',
          fr: 'Exemple : Message courtois reconnaissant le retard, expliquant la nouvelle date et proposant des solutions claires.',
          es: 'Ejemplo: Redactó un mensaje amable reconociendo el retraso, explicó la nueva fecha y ofreció opciones claras.',
        },
      },
      {
        id: 'cs-intake',
        title: {
          en: 'Log and Route a Help Request',
          ar: 'تسجيل وتوجيه طلب مساعدة',
          fr: 'Enregistrer et orienter une demande d’aide',
          es: 'Registrar y canalizar una solicitud de ayuda',
        },
        promptHint: {
          en: 'Example: Listened to a community member request, recorded key details accurately, and directed them to the right desk.',
          ar: 'مثال: الاستماع لطلب المستفيد، تسجيل التفاصيل بدقة، وتوجيهه إلى القسم المختص.',
          fr: 'Exemple : Écoute de la demande, saisie exacte des informations clés et orientation vers le bon service.',
          es: 'Ejemplo: Escuchó la solicitud, anotó los datos clave con precisión y la dirigió al área correcta.',
        },
      },
      {
        id: 'cs-faq',
        title: {
          en: 'Write a Clear Service FAQ Reply',
          ar: 'كتابة رد واضح للأسئلة الشائعة',
          fr: 'Rédiger une réponse claire aux questions fréquentes',
          es: 'Redactar una respuesta clara para preguntas frecuentes',
        },
        promptHint: {
          en: 'Example: Answered 3 common registration questions in plain, respectful language without confusing jargon.',
          ar: 'مثال: الإجابة عن ٣ أسئلة شائعة حول التسجيل بلغة بسيطة ومحترمة دون تعقيد.',
          fr: 'Exemple : Réponse à 3 questions courantes d’inscription dans un langage simple, clair et respectueux.',
          es: 'Ejemplo: Respondió 3 dudas comunes de registro en lenguaje sencillo y respetuoso, sin tecnicismos.',
        },
      },
    ],
  },
  {
    id: 'Digital & Tech Basics',
    label: {
      en: 'Digital & Tech Basics',
      ar: 'أساسيات التقنية والرقمية',
      fr: 'Bases Numériques & Tech',
      es: 'Fundamentos Digitales y Tech',
    },
    shortDesc: {
      en: 'Safe account setup, file sharing, and troubleshooting',
      ar: 'إعداد الحسابات بأمان، مشاركة الملفات، وحل الأعطال البسيطة',
      fr: 'Comptes sécurisés, partage de fichiers et dépannage',
      es: 'Cuentas seguras, uso compartido y soporte básico',
    },
    tasks: [
      {
        id: 'dt-files',
        title: {
          en: 'Organize and Share Cloud Folders',
          ar: 'تنظيم ومشاركة المجلدات السحابية',
          fr: 'Organiser et partager des dossiers en ligne',
          es: 'Organizar y compartir carpetas en la nube',
        },
        promptHint: {
          en: 'Example: Created clearly named folders, converted documents to PDF, and shared view-only links safely.',
          ar: 'مثال: إنشاء مجلدات بأسماء واضحة، تحويل المستندات إلى PDF، ومشاركة روابط للعرض فقط بأمان.',
          fr: 'Exemple : Création de dossiers bien nommés, conversion en PDF et partage de liens en lecture seule.',
          es: 'Ejemplo: Creó carpetas bien nombradas, convirtió documentos a PDF y compartió enlaces de solo lectura.',
        },
      },
      {
        id: 'dt-safety',
        title: {
          en: 'Set Up Account Security & Backups',
          ar: 'إعداد أمان الحساب والنسخ الاحتياطي',
          fr: 'Configurer la sécurité du compte et les sauvegardes',
          es: 'Configurar seguridad de cuenta y copias de respaldo',
        },
        promptHint: {
          en: 'Example: Enabled two-step verification, created a strong passphrase, and backed up key ID scans offline.',
          ar: 'مثال: تفعيل التحقق بخطوتين، إنشاء عبارة مرور قوية، وحفظ نسخة احتياطية للوثائق المهمة.',
          fr: 'Exemple : Activation de la double authentification, mot de passe robuste et sauvegarde hors ligne des documents.',
          es: 'Ejemplo: Activó la verificación en dos pasos, creó una contraseña segura y respaldó documentos clave sin conexión.',
        },
      },
      {
        id: 'dt-troubleshoot',
        title: {
          en: 'Diagnose a Common Wi-Fi or Printer Issue',
          ar: 'تشخيص مشكلة شائعة في الواي فاي أو الطابعة',
          fr: 'Diagnostiquer un problème Wi-Fi ou d’imprimante',
          es: 'Diagnosticar un problema común de Wi-Fi o impresora',
        },
        promptHint: {
          en: 'Example: Checked network settings step by step, reconnected the shared printer, and verified a test page.',
          ar: 'مثال: فحص إعدادات الشبكة خطوة بخطوة، إعادة ربط الطابعة المشتركة، وطباعة صفحة اختبار.',
          fr: 'Exemple : Vérification étape par étape du réseau, reconnexion de l’imprimante partagée et page de test.',
          es: 'Ejemplo: Revisó ajustes de red paso a paso, reconectó la impresora compartida e imprimió una página de prueba.',
        },
      },
    ],
  },
  {
    id: 'Writing & Admin',
    label: {
      en: 'Writing & Admin',
      ar: 'الكتابة والإدارة',
      fr: 'Rédaction & Administration',
      es: 'Redacción y Administración',
    },
    shortDesc: {
      en: 'Clear notes, schedules, forms, and short reports',
      ar: 'ملاحظات واضحة، جداول مواعيد، نماذج، وتقارير قصيرة',
      fr: 'Notes claires, plannings, formulaires et courts bilans',
      es: 'Notas claras, horarios, formularios e informes breves',
    },
    tasks: [
      {
        id: 'wa-minutes',
        title: {
          en: 'Summarize a Team Meeting in 5 Bullets',
          ar: 'تلخيص اجتماع فريق في ٥ نقاط',
          fr: 'Résumer une réunion d’équipe en 5 points',
          es: 'Resumir una reunión de equipo en 5 puntos',
        },
        promptHint: {
          en: 'Example: Captured decisions, assigned owners, and listed due dates cleanly for a 30-minute workshop.',
          ar: 'مثال: توثيق القرارات، تحديد المسؤول عن كل مهمة، وذكر مواعيد التسليم لورشة مدتها ٣٠ دقيقة.',
          fr: 'Exemple : Relevé des décisions, responsables et échéances pour un atelier de 30 minutes.',
          es: 'Ejemplo: Registró decisiones, responsables y fechas límite de forma clara tras una reunión de 30 minutos.',
        },
      },
      {
        id: 'wa-schedule',
        title: {
          en: 'Draft a Weekly Shift or Class Schedule',
          ar: 'إعداد جدول مناوبات أو حصص أسبوعي',
          fr: 'Préparer un planning hebdomadaire de permanence',
          es: 'Elaborar un horario semanal de turnos o clases',
        },
        promptHint: {
          en: 'Example: Arranged 12 volunteer shifts across 5 days without overlaps and noted contact handoffs.',
          ar: 'مثال: ترتيب ١٢ مناوبة تطوعية خلال ٥ أيام دون تعارض مع توضيح أرقام التسليم.',
          fr: 'Exemple : Organisation de 12 créneaux bénévoles sur 5 jours sans chevauchement ni oubli de relais.',
          es: 'Ejemplo: Organizó 12 turnos de voluntariado en 5 días sin solapamientos y anotó los relevos.',
        },
      },
      {
        id: 'wa-letter',
        title: {
          en: 'Write a Short Work Availability Note',
          ar: 'كتابة رسالة قصيرة للتعريف والجاهزية للعمل',
          fr: 'Rédiger un court message de disponibilité professionnelle',
          es: 'Redactar una nota breve de disponibilidad laboral',
        },
        promptHint: {
          en: 'Example: Drafted a concise, polite introduction message highlighting availability, languages, and practical strengths.',
          ar: 'مثال: صياغة رسالة تعريف مختصرة ومهذبة توضح أوقات التفرغ واللغات والمهارات العملية.',
          fr: 'Exemple : Message de présentation concis précisant les disponibilités, les langues et les compétences clés.',
          es: 'Ejemplo: Redactó un mensaje breve y cordial destacando disponibilidad, idiomas y fortalezas prácticas.',
        },
      },
    ],
  },
];

const SAMPLE_CARDS: SkillCard[] = [
  {
    id: 'sample-tariq',
    cardCode: 'SPP-2026-4092',
    learnerName: 'Tariq Al-Mansoor',
    skillCategory: 'Spreadsheets & Data',
    taskTitle: 'Track Monthly Supply Inventory',
    taskSummary:
      'Organized 48 community clinic supply items into a clean spreadsheet, applied SUM and MIN checks for stock levels, and flagged 4 items needing urgent restock.',
    reviewPoints: {
      taskCompleted: 'confirmed',
      practicalSkillShown: 'confirmed',
      readyForNextStep: 'confirmed',
    },
    reviewerNote:
      'Tariq built accurate formulas without templates and double-checked every total. Ready for junior warehouse or office inventory tasks.',
    reviewerNameRole: 'Elena Novak — Digital Skills Mentor',
    updatedAt: '2026-11-18',
    isSample: true,
  },
  {
    id: 'sample-nadia',
    cardCode: 'SPP-2026-7315',
    learnerName: 'Nadia Okafor',
    skillCategory: 'Customer Support',
    taskTitle: 'Resolve a Delayed Order Inquiry',
    taskSummary:
      'Handled a role-play support message for a delayed parcel: confirmed the tracking update, apologized clearly, and offered two practical pickup options.',
    reviewPoints: {
      taskCompleted: 'confirmed',
      practicalSkillShown: 'confirmed',
      readyForNextStep: 'developing',
    },
    reviewerNote:
      'Warm, calm tone and clear written English. Recommended one extra practice round on logging ticket follow-up dates.',
    reviewerNameRole: 'Samuel Boateng — Peer Learning Facilitator',
    updatedAt: '2026-11-22',
    isSample: true,
  },
];

// --- Helper Functions ---

const STORAGE_KEY = 'skillproof_pocket_cards_v1';
const ACTIVE_CARD_KEY = 'skillproof_pocket_active_id_v1';
const LANG_KEY = 'skillproof_pocket_lang_v1';

function generateCardCode(): string {
  const year = new Date().getFullYear();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `SPP-${year}-${num}`;
}

function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatReadableDate(isoDate: string, lang: LangCode = 'en'): string {
  if (!isoDate) return '';
  const parsed = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  const localeMap: Record<LangCode, string> = {
    en: 'en-GB',
    ar: 'ar-EG',
    fr: 'fr-FR',
    es: 'es-ES',
  };
  return parsed.toLocaleDateString(localeMap[lang], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function createBlankCard(lang: LangCode = 'en'): SkillCard {
  return {
    id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    cardCode: generateCardCode(),
    learnerName: '',
    skillCategory: 'Spreadsheets & Data',
    taskTitle: SKILL_CATEGORIES[0].tasks[0].title[lang],
    taskSummary: '',
    reviewPoints: {
      taskCompleted: 'pending',
      practicalSkillShown: 'pending',
      readyForNextStep: 'pending',
    },
    reviewerNote: '',
    reviewerNameRole: '',
    updatedAt: getTodayISO(),
    isSample: false,
  };
}

function countConfirmedPoints(points: ReviewPoints): number {
  return Object.values(points).filter((status) => status === 'confirmed').length;
}

function getCategoryLabel(cat: SkillCategory, lang: LangCode): string {
  return SKILL_CATEGORIES.find((c) => c.id === cat)?.label[lang] ?? cat;
}

function findMatchingPreset(category: CategoryOption, taskTitle: string): TaskPreset | undefined {
  const trimmed = taskTitle.trim();
  return category.tasks.find((t) =>
    Object.values(t.title).some((val) => val === trimmed)
  );
}

function translateTaskTitleIfPreset(
  categoryId: SkillCategory,
  currentTitle: string,
  targetLang: LangCode
): string {
  const category = SKILL_CATEGORIES.find((c) => c.id === categoryId);
  if (!category) return currentTitle;
  const match = findMatchingPreset(category, currentTitle);
  return match ? match.title[targetLang] : currentTitle;
}

function statusLabel(status: ReviewPointStatus, lang: LangCode): string {
  const t = UI_TEXT[lang];
  switch (status) {
    case 'confirmed':
      return t.statusConfirmed;
    case 'developing':
      return t.statusDeveloping;
    default:
      return t.statusPending;
  }
}

// --- Tamper-Check Seal & Shareable QR Link Helpers ---

function canonicalCardString(card: SkillCard): string {
  return JSON.stringify([
    card.cardCode,
    card.learnerName.trim(),
    card.skillCategory,
    card.taskTitle.trim(),
    card.taskSummary.trim(),
    card.reviewPoints.taskCompleted,
    card.reviewPoints.practicalSkillShown,
    card.reviewPoints.readyForNextStep,
    card.reviewerNote.trim(),
    card.reviewerNameRole.trim(),
    card.updatedAt,
  ]);
}

function fallbackHashHex(input: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const p1 = (h1 >>> 0).toString(16).padStart(8, '0').toUpperCase().slice(0, 4);
  const p2 = (h2 >>> 0).toString(16).padStart(8, '0').toUpperCase().slice(0, 4);
  return `${p1}-${p2}`;
}

async function computeIntegritySeal(card: SkillCard): Promise<string> {
  const canonical = canonicalCardString(card);
  try {
    if (typeof window !== 'undefined' && window.crypto?.subtle) {
      const data = new TextEncoder().encode(canonical);
      const digest = await window.crypto.subtle.digest('SHA-256', data);
      const bytes = Array.from(new Uint8Array(digest));
      const hex = bytes
        .slice(0, 4)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase();
      return `${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
    }
  } catch {
    // Fallback below if Web Crypto is unavailable
  }
  return fallbackHashHex(canonical);
}

function encodeUtf8Base64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeUtf8Base64Url(b64url: string): string {
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
  const binary = atob(b64 + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function buildShareUrl(card: SkillCard, seal: string): string {
  const compact = {
    c: card.cardCode,
    n: card.learnerName.trim(),
    k: card.skillCategory,
    t: card.taskTitle.trim(),
    s: card.taskSummary.trim(),
    p: [
      card.reviewPoints.taskCompleted,
      card.reviewPoints.practicalSkillShown,
      card.reviewPoints.readyForNextStep,
    ],
    rn: card.reviewerNote.trim(),
    rr: card.reviewerNameRole.trim(),
    d: card.updatedAt,
    x: seal,
  };
  const encoded = encodeUtf8Base64Url(JSON.stringify(compact));
  const base =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '';
  return `${base}#card=${encoded}`;
}

function parseSharedHash(hash: string): SharedCardPayload | null {
  if (!hash.startsWith('#card=')) return null;
  try {
    const encoded = hash.slice('#card='.length);
    const parsed = JSON.parse(decodeUtf8Base64Url(encoded));
    if (!parsed || typeof parsed !== 'object' || !parsed.c || !parsed.k) {
      return null;
    }
    const validStatus = (val: unknown): ReviewPointStatus =>
      val === 'confirmed' || val === 'developing' ? val : 'pending';

    const card: SkillCard = {
      id: `shared-${parsed.c}`,
      cardCode: String(parsed.c),
      learnerName: String(parsed.n ?? ''),
      skillCategory: parsed.k as SkillCategory,
      taskTitle: String(parsed.t ?? ''),
      taskSummary: String(parsed.s ?? ''),
      reviewPoints: {
        taskCompleted: validStatus(parsed.p?.[0]),
        practicalSkillShown: validStatus(parsed.p?.[1]),
        readyForNextStep: validStatus(parsed.p?.[2]),
      },
      reviewerNote: String(parsed.rn ?? ''),
      reviewerNameRole: String(parsed.rr ?? ''),
      updatedAt: String(parsed.d ?? getTodayISO()),
      isSample: false,
    };
    return {
      card,
      seal: String(parsed.x ?? ''),
    };
  } catch {
    return null;
  }
}

// --- Storage Helpers ---

function loadSavedCards(): SkillCard[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SAMPLE_CARDS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return SAMPLE_CARDS;
  } catch {
    return SAMPLE_CARDS;
  }
}

function saveCardsToStorage(cards: SkillCard[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  } catch {
    // Ignore storage quota errors
  }
}

function loadActiveCardId(cards: SkillCard[]): string {
  try {
    const savedId = localStorage.getItem(ACTIVE_CARD_KEY);
    if (savedId && cards.some((c) => c.id === savedId)) {
      return savedId;
    }
  } catch {
    // Ignore
  }
  return cards[0]?.id ?? '';
}

function saveActiveCardId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_CARD_KEY, id);
  } catch {
    // Ignore
  }
}

function loadSavedLang(): LangCode {
  try {
    const raw = localStorage.getItem(LANG_KEY);
    if (raw === 'en' || raw === 'ar' || raw === 'fr' || raw === 'es') {
      return raw;
    }
  } catch {
    // Ignore
  }
  return 'en';
}

function saveLangToStorage(lang: LangCode): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Ignore
  }
}

function buildCardSummaryText(card: SkillCard, lang: LangCode, seal: string): string {
  const confirmedCount = countConfirmedPoints(card.reviewPoints);
  const t = UI_TEXT[lang];
  return [
    `SKILLPROOF POCKET — ${t.cardTrackTag}`,
    `${t.cardCodeLabel}: ${card.cardCode} | ${t.sealLabel}: ${seal}`,
    `${t.issuedPrefix}: ${formatReadableDate(card.updatedAt, lang)}`,
    ``,
    `${t.learnerNameCardLabel}: ${card.learnerName.trim() || t.learnerNameFallback}`,
    `Skill Area: ${getCategoryLabel(card.skillCategory, lang)}`,
    `${t.demonstratedTaskLabel}: ${card.taskTitle.trim() || t.noTaskSelected}`,
    `${t.taskSummaryCardLabel}: ${card.taskSummary.trim() || t.noSummaryEntered}`,
    ``,
    `${t.reviewSectionLabel} (${confirmedCount}/3):`,
    `- ${t.criteriaTaskCompleted}: ${statusLabel(card.reviewPoints.taskCompleted, lang)}`,
    `- ${t.criteriaPracticalSkill}: ${statusLabel(card.reviewPoints.practicalSkillShown, lang)}`,
    `- ${t.criteriaReadyNext}: ${statusLabel(card.reviewPoints.readyForNextStep, lang)}`,
    `${t.reviewerNoteCardLabel}: ${card.reviewerNote.trim() || t.noReviewerNote}`,
    `${t.reviewedByLabel}: ${card.reviewerNameRole.trim() || t.reviewerNotListed}`,
  ].join('\n');
}

// --- Custom Hook for Card Integrity Seal ---

function useCardSeal(card: SkillCard | undefined): string {
  const [seal, setSeal] = useState<string>(() =>
    card ? fallbackHashHex(canonicalCardString(card)) : '0000-0000'
  );

  useEffect(() => {
    if (!card) return;
    let active = true;
    computeIntegritySeal(card).then((computed) => {
      if (active) setSeal(computed);
    });
    return () => {
      active = false;
    };
  }, [card]);

  return seal;
}

// --- Reusable 1-Page Card Surface ---

function SkillProofCardDocument({
  card,
  lang,
  seal,
  shareUrl,
}: {
  card: SkillCard;
  lang: LangCode;
  seal: string;
  shareUrl: string;
}) {
  const t = UI_TEXT[lang];
  const confirmedCount = countConfirmedPoints(card.reviewPoints);
  const reviewCriteria = [
    { key: 'taskCompleted' as const, label: t.criteriaTaskCompleted },
    { key: 'practicalSkillShown' as const, label: t.criteriaPracticalSkill },
    { key: 'readyForNextStep' as const, label: t.criteriaReadyNext },
  ];

  return (
    <article
      aria-label={t.step3Title}
      className="print-card-surface rounded-2xl border-2 border-[#CBB089] bg-[#FCF9F2] shadow-sm overflow-hidden"
    >
      <div className="bg-[#DFD8CA] border-b border-[#CBB089]/70 px-5 sm:px-8 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#24292E] text-[#F7F3EA]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-lg font-bold tracking-tight text-[#24292E]">
              {t.brand}
            </p>
            <p className="text-xs font-medium text-[#6B747E]">{t.cardTrackTag}</p>
          </div>
        </div>

        <div className="sm:text-end shrink-0 flex sm:flex-col items-baseline sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[#6B747E]">{t.cardCodeLabel}</p>
            <p dir="ltr" className="font-mono tabular-nums text-base font-semibold text-[#24292E]">
              {card.cardCode}
            </p>
          </div>
          <p dir="ltr" className="font-mono tabular-nums text-xs text-[#6B747E]">
            {t.sealLabel}: <span className="font-semibold text-[#24292E]">{seal}</span>
          </p>
        </div>
      </div>

      <div className="p-5 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DFD8CA] pb-5">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-[#6B747E]">
              {t.learnerNameCardLabel}
            </p>
            <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#24292E] break-words">
              {card.learnerName.trim() || t.learnerNameFallback}
            </h3>
            <p className="mt-2 text-sm text-[#6B747E]">
              <span>{getCategoryLabel(card.skillCategory, lang)}</span>
              <span aria-hidden="true" className="mx-2">
                ·
              </span>
              <span className="font-mono tabular-nums">
                {formatReadableDate(card.updatedAt, lang)}
              </span>
            </p>
          </div>

          <div className="rounded-xl bg-[#F7F3EA] border border-[#D4CBBA] px-4 py-2.5 shrink-0">
            <p className="text-xs font-medium text-[#6B747E]">{t.validationResultLabel}</p>
            <p className="font-mono tabular-nums text-lg font-semibold text-[#24292E]">
              {confirmedCount} {t.of3Confirmed}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#6B747E]">
              {t.demonstratedTaskLabel}
            </p>
            <p className="mt-1 text-lg font-semibold text-[#24292E]">
              {card.taskTitle.trim() || t.noTaskSelected}
            </p>
          </div>

          <div className="rounded-xl bg-[#F7F3EA] border border-[#D4CBBA]/80 p-4">
            <p className="text-xs font-semibold text-[#6B747E] mb-1.5">
              {t.taskSummaryCardLabel}
            </p>
            <p className="text-[15px] leading-relaxed text-[#24292E] whitespace-pre-line">
              {card.taskSummary.trim() || t.noSummaryEntered}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold tracking-wide text-[#6B747E]">
            {t.reviewSectionLabel}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {reviewCriteria.map((criterion) => {
              const status = card.reviewPoints[criterion.key];
              return (
                <div
                  key={criterion.key}
                  className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2 ${
                    status === 'confirmed'
                      ? 'border-[#CBB089] bg-[#DFD8CA]/55'
                      : 'border-[#D4CBBA] bg-[#F7F3EA]'
                  }`}
                >
                  <p className="text-sm font-semibold text-[#24292E]">{criterion.label}</p>
                  <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#24292E]">
                    {status === 'confirmed' && (
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#24292E] text-[#F7F3EA]">
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </span>
                    )}
                    {status === 'developing' && (
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#CBB089] text-[#24292E]">
                        <Clock className="h-3.5 w-3.5" />
                      </span>
                    )}
                    {status === 'pending' && (
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#DFD8CA] text-[#6B747E]">
                        <Minus className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <span className={status === 'pending' ? 'text-[#6B747E]' : 'text-[#24292E]'}>
                      {statusLabel(status, lang)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-t border-[#DFD8CA] pt-5 flex flex-col sm:flex-row sm:items-start justify-between gap-5">
          <div className="flex-1 min-w-0 space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#6B747E]">{t.reviewerNoteCardLabel}</p>
              <p className="text-[15px] leading-relaxed text-[#24292E]">
                {card.reviewerNote.trim() || t.noReviewerNote}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#6B747E]">{t.reviewedByLabel}</p>
              <p className="text-sm font-semibold text-[#24292E]">
                {card.reviewerNameRole.trim() || t.reviewerNotListed}
              </p>
              <p className="text-xs font-mono tabular-nums text-[#6B747E]">
                {t.issuedPrefix} {formatReadableDate(card.updatedAt, lang)}
              </p>
            </div>
          </div>

          <div className="shrink-0 flex sm:flex-col items-center sm:items-end gap-3 sm:gap-2">
            <div className="rounded-xl border border-[#D4CBBA] bg-white p-2.5">
              <QRCodeSVG
                value={shareUrl}
                size={104}
                level="L"
                bgColor="#FFFFFF"
                fgColor="#24292E"
                title={`${t.cardCodeLabel}: ${card.cardCode}`}
              />
            </div>
            <p className="text-[11px] leading-snug text-[#6B747E] max-w-[150px] sm:text-end">
              {t.qrHint}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-[#DFD8CA] bg-[#F7F3EA] px-5 sm:px-8 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs text-[#6B747E]">
        <span>{t.cardFooterNote}</span>
        <span dir="ltr" className="font-mono tabular-nums shrink-0">
          {card.cardCode} · {seal}
        </span>
      </div>
    </article>
  );
}

// --- View 1: Mini-Task (Learner) ---

function MiniTaskView({
  card,
  lang,
  onUpdateCard,
  onNextView,
}: {
  card: SkillCard;
  lang: LangCode;
  onUpdateCard: (updates: Partial<SkillCard>) => void;
  onNextView: () => void;
}) {
  const t = UI_TEXT[lang];
  const [errors, setErrors] = useState<{
    learnerName?: string;
    taskTitle?: string;
    taskSummary?: string;
  }>({});

  const nameRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const summaryRef = useRef<HTMLTextAreaElement>(null);

  const activeCategory =
    SKILL_CATEGORIES.find((c) => c.id === card.skillCategory) ?? SKILL_CATEGORIES[0];

  const selectedPreset = findMatchingPreset(activeCategory, card.taskTitle);

  const handleCategorySelect = (category: SkillCategory) => {
    const found = SKILL_CATEGORIES.find((c) => c.id === category);
    onUpdateCard({
      skillCategory: category,
      taskTitle: found?.tasks[0]?.title[lang] ?? '',
    });
    setErrors((prev) => ({ ...prev, taskTitle: undefined }));
  };

  const handleContinue = () => {
    const nextErrors: typeof errors = {};
    if (!card.learnerName.trim()) {
      nextErrors.learnerName = t.errLearnerName;
    }
    if (!card.taskTitle.trim()) {
      nextErrors.taskTitle = t.errTaskTitle;
    }
    if (!card.taskSummary.trim()) {
      nextErrors.taskSummary = t.errTaskSummary;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.learnerName) {
        nameRef.current?.focus();
      } else if (nextErrors.taskTitle) {
        titleRef.current?.focus();
      } else if (nextErrors.taskSummary) {
        summaryRef.current?.focus();
      }
      return;
    }

    setErrors({});
    onNextView();
  };

  return (
    <section aria-labelledby="mini-task-heading" className="space-y-6">
      <div className="border-b border-[#D4CBBA] pb-5">
        <p className="text-sm font-medium text-[#6B747E]">{t.step1Kicker}</p>
        <h2
          id="mini-task-heading"
          className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#24292E]"
        >
          {t.step1Title}
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-[#6B747E] max-w-2xl">
          {t.step1Subtitle}
        </p>
      </div>

      <div className="rounded-2xl border border-[#D4CBBA] bg-[#FCF9F2] p-5 sm:p-7 space-y-7">
        <div className="space-y-2">
          <label
            htmlFor="learner-name"
            className="block text-[15px] font-semibold text-[#24292E]"
          >
            {t.learnerNameLabel}
          </label>
          <input
            ref={nameRef}
            id="learner-name"
            type="text"
            value={card.learnerName}
            aria-invalid={Boolean(errors.learnerName)}
            onChange={(e) => {
              onUpdateCard({ learnerName: e.target.value });
              if (errors.learnerName && e.target.value.trim()) {
                setErrors((prev) => ({ ...prev, learnerName: undefined }));
              }
            }}
            placeholder={t.learnerNamePlaceholder}
            autoComplete="name"
            className={`w-full min-h-[48px] rounded-xl border bg-[#F7F3EA] px-4 py-3 text-base text-[#24292E] placeholder:text-[#6B747E]/75 focus:border-[#24292E] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#24292E]/20 transition-colors ${
              errors.learnerName ? 'border-[#9E3A24]' : 'border-[#CBB089]/70'
            }`}
          />
          {errors.learnerName && (
            <p
              role="alert"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9E3A24]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errors.learnerName}</span>
            </p>
          )}
        </div>

        <div className="space-y-3">
          <div>
            <span className="block text-[15px] font-semibold text-[#24292E]">
              {t.categoryLabel}
            </span>
            <p className="mt-0.5 text-sm text-[#6B747E]">{t.categoryHelper}</p>
          </div>

          <div
            role="radiogroup"
            aria-label={t.categoryLabel}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            {SKILL_CATEGORIES.map((category) => {
              const isSelected = card.skillCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleCategorySelect(category.id)}
                  className={`min-h-[68px] w-full text-start rounded-xl border px-4 py-3.5 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24292E] ${
                    isSelected
                      ? 'border-[#24292E] bg-[#DFD8CA] shadow-xs'
                      : 'border-[#D4CBBA] bg-[#F7F3EA] hover:border-[#CBB089] hover:bg-[#DFD8CA]/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="block text-[15px] font-semibold text-[#24292E]">
                        {category.label[lang]}
                      </span>
                      <span className="mt-1 block text-sm leading-snug text-[#6B747E]">
                        {category.shortDesc[lang]}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                        isSelected
                          ? 'border-[#24292E] bg-[#24292E] text-[#F7F3EA]'
                          : 'border-[#CBB089] bg-[#FCF9F2]'
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <span className="block text-[15px] font-semibold text-[#24292E]">
              {t.taskPickerLabel}
            </span>
            <p className="mt-0.5 text-sm text-[#6B747E]">{t.taskPickerHelper}</p>
          </div>

          <div className="space-y-2.5">
            {activeCategory.tasks.map((task) => {
              const active = selectedPreset?.id === task.id;
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => {
                    onUpdateCard({ taskTitle: task.title[lang] });
                    setErrors((prev) => ({ ...prev, taskTitle: undefined }));
                  }}
                  className={`min-h-[48px] w-full text-start rounded-xl border px-4 py-3 flex items-center justify-between gap-3 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24292E] ${
                    active
                      ? 'border-[#24292E] bg-[#DFD8CA]'
                      : 'border-[#D4CBBA] bg-[#F7F3EA] hover:border-[#CBB089] hover:bg-[#DFD8CA]/45'
                  }`}
                >
                  <span className="text-[15px] font-medium text-[#24292E] leading-snug">
                    {task.title[lang]}
                  </span>
                  <span
                    className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-md ${
                      active
                        ? 'bg-[#24292E] text-[#F7F3EA]'
                        : 'bg-[#DFD8CA] text-[#24292E]'
                    }`}
                  >
                    {active ? t.selected : t.choose}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-1 space-y-2">
            <label
              htmlFor="custom-task-title"
              className="block text-sm font-medium text-[#6B747E]"
            >
              {t.customTaskLabel}
            </label>
            <input
              ref={titleRef}
              id="custom-task-title"
              type="text"
              value={card.taskTitle}
              aria-invalid={Boolean(errors.taskTitle)}
              onChange={(e) => {
                onUpdateCard({ taskTitle: e.target.value });
                if (errors.taskTitle && e.target.value.trim()) {
                  setErrors((prev) => ({ ...prev, taskTitle: undefined }));
                }
              }}
              placeholder={t.customTaskPlaceholder}
              className={`w-full min-h-[46px] rounded-xl border bg-[#F7F3EA] px-4 py-2.5 text-[15px] text-[#24292E] placeholder:text-[#6B747E]/75 focus:border-[#24292E] focus:bg-white focus:outline-none transition-colors ${
                errors.taskTitle ? 'border-[#9E3A24]' : 'border-[#D4CBBA]'
              }`}
            />
            {errors.taskTitle && (
              <p
                role="alert"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9E3A24]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errors.taskTitle}</span>
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="task-summary"
            className="block text-[15px] font-semibold text-[#24292E]"
          >
            {t.taskSummaryLabel}
          </label>
          <p className="text-sm text-[#6B747E]">
            {selectedPreset ? selectedPreset.promptHint[lang] : t.taskSummaryFallbackHint}
          </p>
          <textarea
            ref={summaryRef}
            id="task-summary"
            rows={4}
            value={card.taskSummary}
            aria-invalid={Boolean(errors.taskSummary)}
            onChange={(e) => {
              onUpdateCard({ taskSummary: e.target.value });
              if (errors.taskSummary && e.target.value.trim()) {
                setErrors((prev) => ({ ...prev, taskSummary: undefined }));
              }
            }}
            placeholder={t.taskSummaryPlaceholder}
            className={`w-full rounded-xl border bg-[#F7F3EA] px-4 py-3 text-base leading-relaxed text-[#24292E] placeholder:text-[#6B747E]/75 focus:border-[#24292E] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#24292E]/20 transition-colors ${
              errors.taskSummary ? 'border-[#9E3A24]' : 'border-[#CBB089]/70'
            }`}
          />
          {errors.taskSummary && (
            <p
              role="alert"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9E3A24]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errors.taskSummary}</span>
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
        <p className="text-sm text-[#6B747E]">{t.autoSaveNote}</p>
        <button
          type="button"
          onClick={handleContinue}
          className="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#24292E] px-6 py-3 text-[15px] font-semibold text-[#F7F3EA] hover:bg-[#353C43] active:scale-[0.99] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24292E] whitespace-nowrap"
        >
          <span>{t.continueToReview}</span>
          <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" />
        </button>
      </div>
    </section>
  );
}

// --- View 2: 3-Point Review (Reviewer) ---

function ReviewView({
  card,
  lang,
  onUpdateCard,
  onPrevView,
  onNextView,
}: {
  card: SkillCard;
  lang: LangCode;
  onUpdateCard: (updates: Partial<SkillCard>) => void;
  onPrevView: () => void;
  onNextView: () => void;
}) {
  const t = UI_TEXT[lang];
  const [errors, setErrors] = useState<{
    points?: string;
    reviewerNameRole?: string;
  }>({});
  const reviewerRef = useRef<HTMLInputElement>(null);

  const confirmedCount = countConfirmedPoints(card.reviewPoints);
  const reviewedAny = Object.values(card.reviewPoints).some((s) => s !== 'pending');

  const reviewCriteria = [
    {
      key: 'taskCompleted' as const,
      label: t.criteriaTaskCompleted,
      helper: t.criteriaTaskCompletedHelp,
    },
    {
      key: 'practicalSkillShown' as const,
      label: t.criteriaPracticalSkill,
      helper: t.criteriaPracticalSkillHelp,
    },
    {
      key: 'readyForNextStep' as const,
      label: t.criteriaReadyNext,
      helper: t.criteriaReadyNextHelp,
    },
  ];

  const statusOptions: { value: ReviewPointStatus; label: string }[] = [
    { value: 'pending', label: t.statusPending },
    { value: 'developing', label: t.statusDeveloping },
    { value: 'confirmed', label: t.statusConfirmed },
  ];

  const handlePointChange = (key: keyof ReviewPoints, status: ReviewPointStatus) => {
    onUpdateCard({
      reviewPoints: {
        ...card.reviewPoints,
        [key]: status,
      },
    });
    if (status !== 'pending') {
      setErrors((prev) => ({ ...prev, points: undefined }));
    }
  };

  const handleConfirmAll = () => {
    onUpdateCard({
      reviewPoints: {
        taskCompleted: 'confirmed',
        practicalSkillShown: 'confirmed',
        readyForNextStep: 'confirmed',
      },
    });
    setErrors((prev) => ({ ...prev, points: undefined }));
  };

  const handleContinue = () => {
    const nextErrors: typeof errors = {};
    if (!reviewedAny) {
      nextErrors.points = t.errReviewPoints;
    }
    if (!card.reviewerNameRole.trim()) {
      nextErrors.reviewerNameRole = t.errReviewerName;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.reviewerNameRole && !nextErrors.points) {
        reviewerRef.current?.focus();
      }
      return;
    }

    setErrors({});
    onNextView();
  };

  return (
    <section aria-labelledby="review-heading" className="space-y-6">
      <div className="border-b border-[#D4CBBA] pb-5">
        <p className="text-sm font-medium text-[#6B747E]">{t.step2Kicker}</p>
        <h2
          id="review-heading"
          className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#24292E]"
        >
          {t.step2Title}
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-[#6B747E] max-w-2xl">
          {t.step2SubtitlePrefix}{' '}
          <span className="font-semibold text-[#24292E]">
            {card.learnerName.trim() || t.thisLearner}
          </span>{' '}
          ({getCategoryLabel(card.skillCategory, lang)}).
        </p>
      </div>

      <div className="rounded-xl border border-[#D4CBBA] bg-[#DFD8CA]/65 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#6B747E]">
            {t.taskUnderReview} ·{' '}
            <span dir="ltr" className="font-mono tabular-nums inline-block">
              {card.cardCode}
            </span>
          </p>
          <p className="text-[15px] font-semibold text-[#24292E] truncate">
            {card.taskTitle.trim() || t.noTaskSelected}
          </p>
        </div>
        <button
          type="button"
          onClick={handleConfirmAll}
          className="min-h-[44px] shrink-0 inline-flex items-center justify-center gap-2 rounded-lg border border-[#CBB089] bg-[#FCF9F2] px-3.5 py-2 text-sm font-semibold text-[#24292E] hover:bg-[#CBB089]/30 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24292E] whitespace-nowrap"
        >
          <CheckCheck className="h-4 w-4 shrink-0" />
          <span>{t.confirmAll3}</span>
        </button>
      </div>

      <div className="rounded-2xl border border-[#D4CBBA] bg-[#FCF9F2] p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-[#24292E]">{t.checklistTitle}</h3>
          <span className="font-mono tabular-nums text-sm font-medium text-[#6B747E]">
            {confirmedCount} / 3 {t.confirmedRatioSuffix}
          </span>
        </div>

        {errors.points && (
          <p
            role="alert"
            className="rounded-xl border border-[#9E3A24]/40 bg-[#9E3A24]/10 px-4 py-3 inline-flex items-center gap-2 text-sm font-medium text-[#9E3A24] w-full"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errors.points}</span>
          </p>
        )}

        <div className="divide-y divide-[#DFD8CA]">
          {reviewCriteria.map((item, idx) => {
            const currentStatus = card.reviewPoints[item.key];
            return (
              <div key={item.key} className="py-5 first:pt-1 last:pb-1 flex flex-col gap-3.5">
                <div className="min-w-0">
                  <p className="text-base font-semibold text-[#24292E]">
                    {idx + 1}. {item.label}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#6B747E]">{item.helper}</p>
                </div>

                <div role="radiogroup" aria-label={item.label} className="grid grid-cols-3 gap-2">
                  {statusOptions.map((opt) => {
                    const active = currentStatus === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => handlePointChange(item.key, opt.value)}
                        className={`min-h-[46px] rounded-xl border px-2.5 sm:px-4 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24292E] ${
                          active && opt.value === 'confirmed'
                            ? 'border-[#24292E] bg-[#24292E] text-[#F7F3EA]'
                            : active && opt.value === 'developing'
                              ? 'border-[#CBB089] bg-[#CBB089] text-[#24292E]'
                              : active && opt.value === 'pending'
                                ? 'border-[#24292E] bg-[#DFD8CA] text-[#24292E]'
                                : 'border-[#D4CBBA] bg-[#F7F3EA] text-[#6B747E] hover:border-[#CBB089] hover:text-[#24292E]'
                        }`}
                      >
                        {opt.value === 'confirmed' && (
                          <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                        )}
                        {opt.value === 'developing' && <Clock className="h-4 w-4 shrink-0" />}
                        {opt.value === 'pending' && <Minus className="h-4 w-4 shrink-0" />}
                        <span className="truncate">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-2 border-t border-[#DFD8CA] space-y-2">
          <label
            htmlFor="reviewer-note"
            className="block text-[15px] font-semibold text-[#24292E]"
          >
            {t.reviewerNoteLabel}
          </label>
          <p className="text-sm text-[#6B747E]">{t.reviewerNoteHelper}</p>
          <textarea
            id="reviewer-note"
            rows={3}
            value={card.reviewerNote}
            onChange={(e) => onUpdateCard({ reviewerNote: e.target.value })}
            placeholder={t.reviewerNotePlaceholder}
            className="w-full rounded-xl border border-[#CBB089]/70 bg-[#F7F3EA] px-4 py-3 text-base leading-relaxed text-[#24292E] placeholder:text-[#6B747E]/75 focus:border-[#24292E] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#24292E]/20 transition-colors"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="reviewer-name-role"
            className="block text-[15px] font-semibold text-[#24292E]"
          >
            {t.reviewerNameRoleLabel}
          </label>
          <input
            ref={reviewerRef}
            id="reviewer-name-role"
            type="text"
            value={card.reviewerNameRole}
            aria-invalid={Boolean(errors.reviewerNameRole)}
            onChange={(e) => {
              onUpdateCard({ reviewerNameRole: e.target.value });
              if (errors.reviewerNameRole && e.target.value.trim()) {
                setErrors((prev) => ({ ...prev, reviewerNameRole: undefined }));
              }
            }}
            placeholder={t.reviewerNameRolePlaceholder}
            className={`w-full min-h-[48px] rounded-xl border bg-[#F7F3EA] px-4 py-3 text-base text-[#24292E] placeholder:text-[#6B747E]/75 focus:border-[#24292E] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#24292E]/20 transition-colors ${
              errors.reviewerNameRole ? 'border-[#9E3A24]' : 'border-[#CBB089]/70'
            }`}
          />
          {errors.reviewerNameRole && (
            <p
              role="alert"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9E3A24]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errors.reviewerNameRole}</span>
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onPrevView}
          className="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4CBBA] bg-[#DFD8CA]/70 px-5 py-3 text-[15px] font-semibold text-[#24292E] hover:bg-[#DFD8CA] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24292E] whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 rtl:rotate-180" />
          <span>{t.backToMiniTask}</span>
        </button>

        <button
          type="button"
          onClick={handleContinue}
          className="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#24292E] px-6 py-3 text-[15px] font-semibold text-[#F7F3EA] hover:bg-[#353C43] active:scale-[0.99] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24292E] whitespace-nowrap"
        >
          <span>{t.viewProofCard}</span>
          <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" />
        </button>
      </div>
    </section>
  );
}

// --- View 3: Proof Card (Summary Card + Seal + Scannable QR Link) ---

function ProofCardView({
  card,
  lang,
  onEditTask,
  onEditReview,
}: {
  card: SkillCard;
  lang: LangCode;
  onEditTask: () => void;
  onEditReview: () => void;
}) {
  const t = UI_TEXT[lang];
  const [copiedMode, setCopiedMode] = useState<'summary' | 'link' | null>(null);
  const seal = useCardSeal(card);
  const shareUrl = useMemo(() => buildShareUrl(card, seal), [card, seal]);

  const copyText = async (value: string, mode: 'summary' | 'link') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedMode(mode);
      window.setTimeout(() => setCopiedMode(null), 2400);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedMode(mode);
      window.setTimeout(() => setCopiedMode(null), 2400);
    }
  };

  return (
    <section aria-labelledby="proof-card-heading" className="space-y-6">
      <div className="print:hidden border-b border-[#D4CBBA] pb-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#6B747E]">{t.step3Kicker}</p>
          <h2
            id="proof-card-heading"
            className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#24292E]"
          >
            {t.step3Title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => copyText(shareUrl, 'link')}
            className="min-h-[44px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4CBBA] bg-[#DFD8CA]/80 px-3.5 py-2.5 text-sm font-semibold text-[#24292E] hover:bg-[#DFD8CA] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24292E] whitespace-nowrap"
          >
            {copiedMode === 'link' ? (
              <>
                <Check className="h-4 w-4 shrink-0" />
                <span>{t.copiedLink}</span>
              </>
            ) : (
              <>
                <Link2 className="h-4 w-4 shrink-0" />
                <span>{t.copyVerifyLink}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => copyText(buildCardSummaryText(card, lang, seal), 'summary')}
            className="min-h-[44px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4CBBA] bg-[#DFD8CA]/80 px-3.5 py-2.5 text-sm font-semibold text-[#24292E] hover:bg-[#DFD8CA] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24292E] whitespace-nowrap"
          >
            {copiedMode === 'summary' ? (
              <>
                <Check className="h-4 w-4 shrink-0" />
                <span>{t.copiedText}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 shrink-0" />
                <span>{t.copySummary}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#24292E] px-5 py-2.5 text-sm font-semibold text-[#F7F3EA] hover:bg-[#353C43] active:scale-[0.99] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24292E] whitespace-nowrap"
          >
            <Printer className="h-4 w-4 shrink-0" />
            <span>{t.printPdf}</span>
          </button>
        </div>
      </div>

      <SkillProofCardDocument card={card} lang={lang} seal={seal} shareUrl={shareUrl} />

      <div className="print:hidden flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onEditTask}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#D4CBBA] bg-[#DFD8CA]/70 px-4 py-2.5 text-sm font-semibold text-[#24292E] hover:bg-[#DFD8CA] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24292E]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 rtl:rotate-180" />
            <span>{t.editMiniTask}</span>
          </button>

          <button
            type="button"
            onClick={onEditReview}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#D4CBBA] bg-[#DFD8CA]/70 px-4 py-2.5 text-sm font-semibold text-[#24292E] hover:bg-[#DFD8CA] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24292E]"
          >
            <span>{t.editReview}</span>
          </button>
        </div>

        <p className="text-xs text-[#6B747E]">{t.pdfTip}</p>
      </div>
    </section>
  );
}

// --- Read-Only Shared QR Card View ---

function SharedProofView({
  payload,
  lang,
  onChangeLang,
  onSaveCopy,
  onExitShared,
}: {
  payload: SharedCardPayload;
  lang: LangCode;
  onChangeLang: (lang: LangCode) => void;
  onSaveCopy: (card: SkillCard) => void;
  onExitShared: () => void;
}) {
  const t = UI_TEXT[lang];
  const expectedSeal = useCardSeal(payload.card);
  const isSealValid =
    Boolean(payload.seal) &&
    expectedSeal === payload.seal;
  const shareUrl = useMemo(
    () => buildShareUrl(payload.card, payload.seal || expectedSeal),
    [payload.card, payload.seal, expectedSeal]
  );

  return (
    <div className="space-y-6">
      <div className="print:hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#6B747E]">{t.sharedBannerKicker}</p>
        </div>
        <div className="w-full sm:w-auto">
          <LanguageSelector lang={lang} onChangeLang={onChangeLang} />
        </div>
      </div>

      {/* Verification Banner: Color + Icon + Explicit Text */}
      <div
        role="status"
        className={`print:hidden rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
          isSealValid
            ? 'border-[#CBB089] bg-[#DFD8CA]/75'
            : 'border-[#9E3A24]/50 bg-[#9E3A24]/10'
        }`}
      >
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              isSealValid ? 'bg-[#24292E] text-[#F7F3EA]' : 'bg-[#9E3A24] text-[#F7F3EA]'
            }`}
          >
            {isSealValid ? (
              <ShieldCheck className="h-5 w-5" />
            ) : (
              <ShieldAlert className="h-5 w-5" />
            )}
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-[#24292E]">
              {isSealValid ? t.sharedSealValidTitle : t.sharedSealInvalidTitle}
            </h2>
            <p className="mt-0.5 text-sm text-[#6B747E]">
              {isSealValid ? t.sharedSealValidDesc : t.sharedSealInvalidDesc}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#D4CBBA] bg-[#FCF9F2] px-4 py-2 text-sm font-semibold text-[#24292E] hover:bg-[#F7F3EA] transition-colors whitespace-nowrap"
          >
            <Printer className="h-4 w-4 shrink-0" />
            <span>{t.printPdf}</span>
          </button>

          <button
            type="button"
            onClick={() => onSaveCopy(payload.card)}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#24292E] px-4 py-2 text-sm font-semibold text-[#F7F3EA] hover:bg-[#353C43] transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>{t.sharedSaveCopy}</span>
          </button>
        </div>
      </div>

      <SkillProofCardDocument
        card={payload.card}
        lang={lang}
        seal={payload.seal || expectedSeal}
        shareUrl={shareUrl}
      />

      <div className="print:hidden flex justify-start">
        <button
          type="button"
          onClick={onExitShared}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#D4CBBA] bg-[#DFD8CA]/70 px-4 py-2.5 text-sm font-semibold text-[#24292E] hover:bg-[#DFD8CA] transition-colors"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 rtl:rotate-180" />
          <span>{t.sharedBackToApp}</span>
        </button>
      </div>
    </div>
  );
}

// --- Saved & Sample Cards Switcher + Language Control ---

function LanguageSelector({
  lang,
  onChangeLang,
}: {
  lang: LangCode;
  onChangeLang: (lang: LangCode) => void;
}) {
  const t = UI_TEXT[lang];
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#D4CBBA] bg-[#FCF9F2] px-3.5 py-2">
      <label
        htmlFor="language-select"
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#6B747E] whitespace-nowrap"
      >
        <Globe className="h-4 w-4 shrink-0 text-[#24292E]" />
        <span>{t.languageLabel}</span>
      </label>

      <select
        id="language-select"
        value={lang}
        onChange={(e) => onChangeLang(e.target.value as LangCode)}
        className="min-h-[38px] rounded-lg border border-[#D4CBBA] bg-[#F7F3EA] px-3 py-1.5 text-sm font-semibold text-[#24292E] focus:border-[#24292E] focus:outline-none"
      >
        {LANGUAGES.map((item) => (
          <option key={item.code} value={item.code}>
            {item.nativeLabel}
          </option>
        ))}
      </select>
    </div>
  );
}

function PocketSidebar({
  cards,
  activeCardId,
  lang,
  onChangeLang,
  showLanguageControl = true,
  onSelectCard,
  onCreateNewCard,
  onDeleteCard,
  onResetSamples,
}: {
  cards: SkillCard[];
  activeCardId: string;
  lang: LangCode;
  onChangeLang: (lang: LangCode) => void;
  showLanguageControl?: boolean;
  onSelectCard: (id: string) => void;
  onCreateNewCard: () => void;
  onDeleteCard: (id: string) => void;
  onResetSamples: () => void;
}) {
  const t = UI_TEXT[lang];
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <aside aria-label={t.pocketCardsTitle} className="print:hidden space-y-5">
      {showLanguageControl && <LanguageSelector lang={lang} onChangeLang={onChangeLang} />}

      <div className="rounded-2xl border border-[#D4CBBA] bg-[#DFD8CA]/75 p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#24292E]">
              {t.pocketCardsTitle}
            </h2>
            <p className="text-xs text-[#6B747E]">
              {cards.length} {cards.length === 1 ? t.cardSingular : t.cardPlural}
            </p>
          </div>

          <button
            type="button"
            onClick={onCreateNewCard}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#24292E] px-3.5 py-2 text-sm font-semibold text-[#F7F3EA] hover:bg-[#353C43] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24292E] whitespace-nowrap"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>{t.newCard}</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {cards.map((item) => {
            const isActive = item.id === activeCardId;
            const confirmed = countConfirmedPoints(item.reviewPoints);
            const isConfirmingDelete = confirmDeleteId === item.id;

            return (
              <div
                key={item.id}
                className={`rounded-xl border transition-colors ${
                  isActive
                    ? 'border-[#24292E] bg-[#FCF9F2]'
                    : 'border-[#D4CBBA] bg-[#F7F3EA] hover:border-[#CBB089]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeleteId(null);
                    onSelectCard(item.id);
                  }}
                  className="w-full text-start p-3.5 min-h-[48px] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#24292E] rounded-xl"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[15px] font-semibold text-[#24292E] truncate">
                      {item.learnerName.trim() || t.newLearnerCard}
                    </span>
                    <span
                      dir="ltr"
                      className="font-mono tabular-nums text-xs font-medium text-[#6B747E] shrink-0"
                    >
                      {confirmed}/3
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-[#6B747E] truncate">
                    {getCategoryLabel(item.skillCategory, lang)} ·{' '}
                    {item.taskTitle || t.noTaskSelected}
                  </p>

                  <p className="mt-1.5 text-xs font-mono tabular-nums text-[#6B747E]">
                    <span dir="ltr" className="inline-block">
                      {item.cardCode}
                    </span>{' '}
                    · {formatReadableDate(item.updatedAt, lang)}
                    {item.isSample ? ` · ${t.sampleTag}` : ''}
                  </p>
                </button>

                {cards.length > 1 && (
                  <div className="px-3.5 pb-2.5 flex items-center justify-end gap-2">
                    {isConfirmingDelete ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[36px] px-2.5 text-xs font-medium text-[#6B747E] hover:text-[#24292E]"
                        >
                          {t.cancel}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            onDeleteCard(item.id);
                          }}
                          className="min-h-[36px] rounded-lg bg-[#24292E] px-2.5 text-xs font-semibold text-[#F7F3EA]"
                        >
                          {t.confirmRemove}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        aria-label={`${t.remove} ${item.learnerName || t.newLearnerCard}`}
                        className="min-h-[36px] inline-flex items-center gap-1 px-2 text-xs font-medium text-[#6B747E] hover:text-[#24292E] transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{t.remove}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="pt-2 border-t border-[#CFC6B4] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onResetSamples}
            className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-medium text-[#6B747E] hover:text-[#24292E] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24292E]"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            <span>{t.restoreSamples}</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[#D4CBBA] bg-[#FCF9F2] p-4 sm:p-5 space-y-2">
        <p className="text-xs font-semibold text-[#6B747E]">{t.missionKicker}</p>
        <p className="text-sm leading-relaxed text-[#24292E]">{t.missionText}</p>
      </div>
    </aside>
  );
}

// --- Root Application ---

export default function App() {
  const [cards, setCards] = useState<SkillCard[]>(() => loadSavedCards());
  const [activeCardId, setActiveCardId] = useState<string>(() =>
    loadActiveCardId(loadSavedCards())
  );
  const [activeView, setActiveView] = useState<AppView>('mini-task');
  const [lang, setLang] = useState<LangCode>(() => loadSavedLang());
  const [mobileCardsOpen, setMobileCardsOpen] = useState(false);
  const [sharedPayload, setSharedPayload] = useState<SharedCardPayload | null>(() =>
    typeof window !== 'undefined' ? parseSharedHash(window.location.hash) : null
  );

  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';

  useEffect(() => {
    const onHashChange = () => {
      setSharedPayload(parseSharedHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    saveCardsToStorage(cards);
  }, [cards]);

  useEffect(() => {
    if (activeCardId) {
      saveActiveCardId(activeCardId);
    }
  }, [activeCardId]);

  useEffect(() => {
    saveLangToStorage(lang);
  }, [lang]);

  const activeCard = useMemo(() => {
    return cards.find((c) => c.id === activeCardId) ?? cards[0];
  }, [cards, activeCardId]);

  const viewTabs: { id: AppView; shortLabel: string; label: string }[] = [
    { id: 'mini-task', shortLabel: t.mobileMiniTask, label: t.navMiniTask },
    { id: 'review', shortLabel: t.mobileReview, label: t.navReview },
    { id: 'proof-card', shortLabel: t.mobileProofCard, label: t.navProofCard },
  ];

  const handleLanguageChange = (nextLang: LangCode) => {
    setLang(nextLang);
    if (activeCard) {
      const translatedTitle = translateTaskTitleIfPreset(
        activeCard.skillCategory,
        activeCard.taskTitle,
        nextLang
      );
      if (translatedTitle !== activeCard.taskTitle) {
        setCards((prev) =>
          prev.map((item) =>
            item.id === activeCard.id ? { ...item, taskTitle: translatedTitle } : item
          )
        );
      }
    }
  };

  const handleUpdateActiveCard = (updates: Partial<SkillCard>) => {
    if (!activeCard) return;
    setCards((prev) =>
      prev.map((item) =>
        item.id === activeCard.id
          ? {
              ...item,
              ...updates,
              updatedAt: getTodayISO(),
              isSample: false,
            }
          : item
      )
    );
  };

  const handleCreateNewCard = () => {
    const fresh = createBlankCard(lang);
    setCards((prev) => [fresh, ...prev]);
    setActiveCardId(fresh.id);
    setActiveView('mini-task');
    setMobileCardsOpen(false);
    if (sharedPayload) {
      window.history.replaceState(null, '', window.location.pathname);
      setSharedPayload(null);
    }
  };

  const handleSelectCard = (id: string) => {
    setActiveCardId(id);
    setMobileCardsOpen(false);
  };

  const handleDeleteCard = (id: string) => {
    setCards((prev) => {
      const remaining = prev.filter((c) => c.id !== id);
      const nextList = remaining.length > 0 ? remaining : SAMPLE_CARDS;
      if (id === activeCardId) {
        setActiveCardId(nextList[0].id);
      }
      return nextList;
    });
  };

  const handleResetSamples = () => {
    setCards((prev) => {
      const customCards = prev.filter(
        (c) => !SAMPLE_CARDS.some((sample) => sample.id === c.id)
      );
      const merged = [...SAMPLE_CARDS, ...customCards];
      setActiveCardId(SAMPLE_CARDS[0].id);
      return merged;
    });
    setMobileCardsOpen(false);
  };

  const handleSaveSharedCopy = (sharedCard: SkillCard) => {
    const copy: SkillCard = {
      ...sharedCard,
      id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      isSample: false,
    };
    setCards((prev) => [copy, ...prev]);
    setActiveCardId(copy.id);
    setActiveView('proof-card');
    window.history.replaceState(null, '', window.location.pathname);
    setSharedPayload(null);
  };

  const handleExitShared = () => {
    window.history.replaceState(null, '', window.location.pathname);
    setSharedPayload(null);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        lang={lang}
        className="min-h-screen bg-[#F7F3EA] text-[#24292E] flex flex-col"
      >
        {/* Top Bar: 3 clean zones separated by gap-8 */}
        <header className="print:hidden border-b border-[#D4CBBA] bg-[#F7F3EA]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                if (sharedPayload) handleExitShared();
                setActiveView('mini-task');
              }}
              className="font-display text-xl font-bold tracking-tight text-[#24292E] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#24292E] rounded"
            >
              {t.brand}
            </a>

            {!sharedPayload && (
              <nav aria-label="Primary views" className="hidden md:flex items-center gap-7">
                {viewTabs.map((tab) => {
                  const isActive = activeView === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveView(tab.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`min-h-[44px] inline-flex items-center text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24292E] ${
                        isActive
                          ? 'border-[#24292E] text-[#24292E]'
                          : 'border-transparent text-[#6B747E] hover:text-[#24292E] hover:border-[#CBB089]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            )}

            <div className="shrink-0">
              <button
                type="button"
                onClick={handleCreateNewCard}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#24292E] px-4 py-2 text-sm font-semibold text-[#F7F3EA] hover:bg-[#353C43] active:scale-[0.99] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24292E]"
              >
                <Plus className="h-4 w-4 shrink-0" />
                <span>{t.newCard}</span>
              </button>
            </div>
          </div>
        </header>

        <main
          id="top"
          className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-5 sm:py-8 print:p-0 print:max-w-none"
        >
          {sharedPayload ? (
            <div className="max-w-3xl mx-auto print:max-w-none">
              <SharedProofView
                payload={sharedPayload}
                lang={lang}
                onChangeLang={handleLanguageChange}
                onSaveCopy={handleSaveSharedCopy}
                onExitShared={handleExitShared}
              />
            </div>
          ) : (
            <>
              <div className="print:hidden md:hidden space-y-3 mb-6">
                <LanguageSelector lang={lang} onChangeLang={handleLanguageChange} />

                <div
                  role="tablist"
                  aria-label="Switch view"
                  className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[#D4CBBA] bg-[#DFD8CA] p-1.5"
                >
                  {viewTabs.map((tab) => {
                    const isActive = activeView === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveView(tab.id)}
                        className={`min-h-[46px] rounded-xl px-2 py-2 text-xs font-semibold leading-tight text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24292E] ${
                          isActive
                            ? 'bg-[#24292E] text-[#F7F3EA] shadow-xs'
                            : 'text-[#24292E] hover:bg-[#F7F3EA]/60'
                        }`}
                      >
                        {tab.shortLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-[#D4CBBA] bg-[#FCF9F2]">
                  <button
                    type="button"
                    onClick={() => setMobileCardsOpen((prev) => !prev)}
                    aria-expanded={mobileCardsOpen}
                    className="w-full min-h-[48px] px-4 py-2.5 flex items-center justify-between gap-3 text-start"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-[#6B747E]">
                        {t.activeCardPrefix} ({cards.length} {t.savedCountSuffix})
                      </p>
                      <p className="text-sm font-semibold text-[#24292E] truncate">
                        {activeCard?.learnerName.trim() || t.newLearnerCard} ·{' '}
                        <span
                          dir="ltr"
                          className="font-mono text-xs font-normal text-[#6B747E]"
                        >
                          {activeCard?.cardCode}
                        </span>
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#24292E] shrink-0">
                      <span>{mobileCardsOpen ? t.hide : t.switchText}</span>
                      {mobileCardsOpen ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </span>
                  </button>

                  {mobileCardsOpen && (
                    <div className="border-t border-[#DFD8CA] p-3">
                      <PocketSidebar
                        cards={cards}
                        activeCardId={activeCard?.id ?? ''}
                        lang={lang}
                        onChangeLang={handleLanguageChange}
                        showLanguageControl={false}
                        onSelectCard={handleSelectCard}
                        onCreateNewCard={handleCreateNewCard}
                        onDeleteCard={handleDeleteCard}
                        onResetSamples={handleResetSamples}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start print:block">
                <div className="lg:col-span-8 min-w-0 print:w-full">
                  {activeCard && (
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={`${activeView}-${activeCard.id}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      >
                        {activeView === 'mini-task' && (
                          <MiniTaskView
                            card={activeCard}
                            lang={lang}
                            onUpdateCard={handleUpdateActiveCard}
                            onNextView={() => setActiveView('review')}
                          />
                        )}

                        {activeView === 'review' && (
                          <ReviewView
                            card={activeCard}
                            lang={lang}
                            onUpdateCard={handleUpdateActiveCard}
                            onPrevView={() => setActiveView('mini-task')}
                            onNextView={() => setActiveView('proof-card')}
                          />
                        )}

                        {activeView === 'proof-card' && (
                          <ProofCardView
                            card={activeCard}
                            lang={lang}
                            onEditTask={() => setActiveView('mini-task')}
                            onEditReview={() => setActiveView('review')}
                          />
                        )}
                      </motion.div>
                    </AnimatePresence>
                  )}
                </div>

                <div className="hidden md:block lg:col-span-4 min-w-0 print:hidden">
                  <PocketSidebar
                    cards={cards}
                    activeCardId={activeCard?.id ?? ''}
                    lang={lang}
                    onChangeLang={handleLanguageChange}
                    onSelectCard={handleSelectCard}
                    onCreateNewCard={handleCreateNewCard}
                    onDeleteCard={handleDeleteCard}
                    onResetSamples={handleResetSamples}
                  />
                </div>
              </div>
            </>
          )}
        </main>

        <footer className="print:hidden border-t border-[#D4CBBA] bg-[#F7F3EA] mt-8">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#6B747E]">
            <span>{t.footerLeft}</span>
            <span>{t.footerRight}</span>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
