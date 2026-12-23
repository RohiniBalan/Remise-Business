import { LanguageCode } from './types';

/**
 * Strings for the "Change Mobile Number" (mobile + email change) flow.
 * Same file in the web app and both mobile apps — keep them identical.
 * Placeholders: {email} {mobile} {seconds} {time} {count}
 */
export interface ContactChangeTranslations {
  changeMobileButton: string;
  // step 1
  confirmTitle: string;
  confirmMessage: string;
  cancel: string;
  ok: string;
  // step 2
  detailsTitle: string;
  detailsSubtitle: string;
  currentMobile: string;
  currentEmail: string;
  notSet: string;
  newMobileLabel: string;
  newMobilePlaceholder: string;
  newEmailLabel: string;
  newEmailPlaceholder: string;
  sendCodes: string;
  sendingCodes: string;
  googleNote: string;
  // step 3
  otpTitle: string;
  otpSubtitle: string;
  emailCodeLabel: string;
  mobileCodeLabel: string;
  codePlaceholder: string;
  resend: string;
  resendIn: string;
  expiresIn: string;
  attemptsLeft: string;
  expired: string;
  back: string;
  verifyUpdate: string;
  verifying: string;
  passwordTitle: string;
  passwordHint: string;
  newPasswordLabel: string;
  confirmPasswordLabel: string;
  passwordRule: string;
  // done
  successTitle: string;
  successMessage: string;
  successPasswordMessage: string;
  signInWithNewEmail: string;
  // info
  infoResentEmail: string;
  infoResentMobile: string;
  // errors
  errRequiredMobile: string;
  errRequiredEmail: string;
  errInvalidMobile: string;
  errInvalidEmail: string;
  errSameMobile: string;
  errSameEmail: string;
  errMobileTaken: string;
  errEmailTaken: string;
  errRateLimited: string;
  errDeliveryEmail: string;
  errDeliveryMobile: string;
  errDeliveryBoth: string;
  errResendCooldown: string;
  errResendLimit: string;
  errInProgress: string;
  errClaimConflict: string;
  errAccountChanged: string;
  errOtpExpired: string;
  errNoPending: string;
  errTooManyAttempts: string;
  errInvalidOtpBoth: string;
  errInvalidOtpEmail: string;
  errInvalidOtpMobile: string;
  errIncorrectCode: string;
  errEnterEmailCode: string;
  errEnterMobileCode: string;
  errPasswordRequired: string;
  errPasswordWeak: string;
  errPasswordMismatch: string;
  errSessionExpired: string;
  errNetwork: string;
  errGeneric: string;
}

export const CONTACT_CHANGE_TRANSLATIONS: Record<LanguageCode, ContactChangeTranslations> = {
  en: {
    changeMobileButton: 'Change Mobile Number',
    confirmTitle: 'Update Your Contact Details',
    confirmMessage: 'Changing your mobile number also requires you to update your registered email address. Both details must be updated together. Your previous mobile number and email address will no longer be associated with your account.',
    cancel: 'Cancel',
    ok: 'OK',
    detailsTitle: 'New Mobile Number & Email',
    detailsSubtitle: "Enter both new details. We'll send a verification code to each of them.",
    currentMobile: 'Current mobile',
    currentEmail: 'Current email',
    notSet: 'Not set',
    newMobileLabel: 'New Mobile Number',
    newMobilePlaceholder: '10-digit mobile number',
    newEmailLabel: 'New Email Address',
    newEmailPlaceholder: 'name@example.com',
    sendCodes: 'Send Codes',
    sendingCodes: 'Sending codes...',
    googleNote: 'You sign in with Google. In the next step you will also set a password, so you can always sign in with your new email — even if it is not a Google account.',
    otpTitle: 'Verify Both Details',
    otpSubtitle: 'Enter the two 6-digit codes. Nothing changes until both are verified.',
    emailCodeLabel: 'Code sent to {email}',
    mobileCodeLabel: 'Code sent on WhatsApp to {mobile}',
    codePlaceholder: '6-digit code',
    resend: 'Resend',
    resendIn: 'Resend in {seconds}s',
    expiresIn: 'Codes expire in {time}.',
    attemptsLeft: 'Attempts left: {count}',
    expired: 'These codes have expired. Go back and send new codes.',
    back: 'Back',
    verifyUpdate: 'Verify & Update',
    verifying: 'Verifying...',
    passwordTitle: 'Set a password',
    passwordHint: 'Your account has no password because you sign in with Google. Choose one now so you can sign in with your new email address.',
    newPasswordLabel: 'New password',
    confirmPasswordLabel: 'Confirm password',
    passwordRule: 'At least 8 characters with uppercase, lowercase, a number and a special character.',
    successTitle: 'Details updated',
    successMessage: 'Your mobile number and email address have been updated. Please sign in again with your new email address.',
    successPasswordMessage: 'Your mobile number and email address have been updated. Sign in with your new email address and the password you just set.',
    signInWithNewEmail: 'Your contact details were changed. Sign in with your new email address.',
    infoResentEmail: 'A new code was sent to your new email address.',
    infoResentMobile: 'A new code was sent to your new mobile number (WhatsApp).',
    errRequiredMobile: 'New mobile number is required.',
    errRequiredEmail: 'New email address is required.',
    errInvalidMobile: 'Enter a valid 10-digit mobile number.',
    errInvalidEmail: 'Enter a valid email address.',
    errSameMobile: 'The new mobile number must be different from your current one.',
    errSameEmail: 'The new email address must be different from your current one.',
    errMobileTaken: 'This mobile number is already registered to another account.',
    errEmailTaken: 'This email address is already registered to another account.',
    errRateLimited: 'Too many change requests. Please try again later.',
    errDeliveryEmail: "We couldn't send the code to your new email address. Please check it and try again.",
    errDeliveryMobile: "We couldn't send the code to your new mobile number on WhatsApp. Please check it and try again.",
    errDeliveryBoth: "We couldn't send the codes to your new email address and mobile number. Please check them and try again.",
    errResendCooldown: 'Please wait a moment before requesting another code.',
    errResendLimit: 'Resend limit reached for this code. Please start again.',
    errInProgress: 'Your change is already being processed. Please wait a moment.',
    errClaimConflict: 'This email address or mobile number is being registered right now. Please try again in a minute.',
    errAccountChanged: 'Your account details changed while this request was in progress. Please start again.',
    errOtpExpired: 'Your verification codes have expired. Please start again.',
    errNoPending: 'No active change request. Please start again.',
    errTooManyAttempts: 'Too many incorrect attempts. Please start again.',
    errInvalidOtpBoth: 'Both codes are incorrect.',
    errInvalidOtpEmail: 'The email code is incorrect.',
    errInvalidOtpMobile: 'The mobile code is incorrect.',
    errIncorrectCode: 'Incorrect code.',
    errEnterEmailCode: 'Enter the 6-digit code sent to your new email.',
    errEnterMobileCode: 'Enter the 6-digit code sent to your new mobile (WhatsApp).',
    errPasswordRequired: 'Set a password to continue.',
    errPasswordWeak: 'Password must be at least 8 characters with uppercase, lowercase, a number and a special character.',
    errPasswordMismatch: 'Passwords do not match.',
    errSessionExpired: 'Your session has ended. Please sign in again.',
    errNetwork: 'Network error. Your details were not changed. Please try again.',
    errGeneric: 'Something went wrong. Your details were not changed. Please try again.',
  },
  hi: {
    changeMobileButton: 'मोबाइल नंबर बदलें',
    confirmTitle: 'अपने संपर्क विवरण अपडेट करें',
    confirmMessage: 'मोबाइल नंबर बदलने के लिए आपको अपना पंजीकृत ईमेल पता भी अपडेट करना होगा। दोनों विवरण एक साथ अपडेट करने होंगे। आपका पिछला मोबाइल नंबर और ईमेल पता अब आपके खाते से जुड़ा नहीं रहेगा।',
    cancel: 'रद्द करें',
    ok: 'ठीक है',
    detailsTitle: 'नया मोबाइल नंबर और ईमेल',
    detailsSubtitle: 'दोनों नए विवरण दर्ज करें। हम दोनों पर एक सत्यापन कोड भेजेंगे।',
    currentMobile: 'वर्तमान मोबाइल',
    currentEmail: 'वर्तमान ईमेल',
    notSet: 'सेट नहीं है',
    newMobileLabel: 'नया मोबाइल नंबर',
    newMobilePlaceholder: '10 अंकों का मोबाइल नंबर',
    newEmailLabel: 'नया ईमेल पता',
    newEmailPlaceholder: 'name@example.com',
    sendCodes: 'कोड भेजें',
    sendingCodes: 'कोड भेजे जा रहे हैं...',
    googleNote: 'आप Google से साइन इन करते हैं। अगले चरण में आप एक पासवर्ड भी सेट करेंगे, ताकि आप अपने नए ईमेल से हमेशा साइन इन कर सकें — भले ही वह Google खाता न हो।',
    otpTitle: 'दोनों विवरण सत्यापित करें',
    otpSubtitle: 'दोनों 6 अंकों के कोड दर्ज करें। दोनों सत्यापित होने तक कुछ नहीं बदलेगा।',
    emailCodeLabel: '{email} पर भेजा गया कोड',
    mobileCodeLabel: '{mobile} पर WhatsApp से भेजा गया कोड',
    codePlaceholder: '6 अंकों का कोड',
    resend: 'फिर से भेजें',
    resendIn: '{seconds} सेकंड में फिर से भेजें',
    expiresIn: 'कोड {time} में समाप्त हो जाएंगे।',
    attemptsLeft: 'शेष प्रयास: {count}',
    expired: 'ये कोड समाप्त हो गए हैं। वापस जाएं और नए कोड भेजें।',
    back: 'वापस',
    verifyUpdate: 'सत्यापित करें और अपडेट करें',
    verifying: 'सत्यापित किया जा रहा है...',
    passwordTitle: 'पासवर्ड सेट करें',
    passwordHint: 'आपके खाते में कोई पासवर्ड नहीं है क्योंकि आप Google से साइन इन करते हैं। अभी एक पासवर्ड चुनें ताकि आप अपने नए ईमेल पते से साइन इन कर सकें।',
    newPasswordLabel: 'नया पासवर्ड',
    confirmPasswordLabel: 'पासवर्ड की पुष्टि करें',
    passwordRule: 'कम से कम 8 अक्षर, जिनमें बड़ा अक्षर, छोटा अक्षर, एक अंक और एक विशेष चिह्न हो।',
    successTitle: 'विवरण अपडेट हो गए',
    successMessage: 'आपका मोबाइल नंबर और ईमेल पता अपडेट हो गया है। कृपया अपने नए ईमेल पते से फिर से साइन इन करें।',
    successPasswordMessage: 'आपका मोबाइल नंबर और ईमेल पता अपडेट हो गया है। अपने नए ईमेल पते और अभी सेट किए गए पासवर्ड से साइन इन करें।',
    signInWithNewEmail: 'आपके संपर्क विवरण बदल दिए गए हैं। अपने नए ईमेल पते से साइन इन करें।',
    infoResentEmail: 'आपके नए ईमेल पते पर एक नया कोड भेजा गया है।',
    infoResentMobile: 'आपके नए मोबाइल नंबर (WhatsApp) पर एक नया कोड भेजा गया है।',
    errRequiredMobile: 'नया मोबाइल नंबर आवश्यक है।',
    errRequiredEmail: 'नया ईमेल पता आवश्यक है।',
    errInvalidMobile: 'मान्य 10 अंकों का मोबाइल नंबर दर्ज करें।',
    errInvalidEmail: 'मान्य ईमेल पता दर्ज करें।',
    errSameMobile: 'नया मोबाइल नंबर आपके वर्तमान नंबर से अलग होना चाहिए।',
    errSameEmail: 'नया ईमेल पता आपके वर्तमान ईमेल से अलग होना चाहिए।',
    errMobileTaken: 'यह मोबाइल नंबर पहले से किसी दूसरे खाते में पंजीकृत है।',
    errEmailTaken: 'यह ईमेल पता पहले से किसी दूसरे खाते में पंजीकृत है।',
    errRateLimited: 'बहुत अधिक अनुरोध। कृपया बाद में पुनः प्रयास करें।',
    errDeliveryEmail: 'हम आपके नए ईमेल पते पर कोड नहीं भेज सके। कृपया जांचें और पुनः प्रयास करें।',
    errDeliveryMobile: 'हम आपके नए मोबाइल नंबर पर WhatsApp से कोड नहीं भेज सके। कृपया जांचें और पुनः प्रयास करें।',
    errDeliveryBoth: 'हम आपके नए ईमेल पते और मोबाइल नंबर पर कोड नहीं भेज सके। कृपया जांचें और पुनः प्रयास करें।',
    errResendCooldown: 'दूसरा कोड मांगने से पहले कृपया थोड़ा इंतज़ार करें।',
    errResendLimit: 'इस कोड को फिर से भेजने की सीमा पूरी हो गई। कृपया फिर से शुरू करें।',
    errInProgress: 'आपका बदलाव पहले से प्रोसेस हो रहा है। कृपया थोड़ा इंतज़ार करें।',
    errClaimConflict: 'यह ईमेल पता या मोबाइल नंबर अभी पंजीकृत किया जा रहा है। कृपया एक मिनट में पुनः प्रयास करें।',
    errAccountChanged: 'इस अनुरोध के दौरान आपके खाते का विवरण बदल गया। कृपया फिर से शुरू करें।',
    errOtpExpired: 'आपके सत्यापन कोड समाप्त हो गए हैं। कृपया फिर से शुरू करें।',
    errNoPending: 'कोई सक्रिय अनुरोध नहीं है। कृपया फिर से शुरू करें।',
    errTooManyAttempts: 'बहुत अधिक गलत प्रयास। कृपया फिर से शुरू करें।',
    errInvalidOtpBoth: 'दोनों कोड गलत हैं।',
    errInvalidOtpEmail: 'ईमेल कोड गलत है।',
    errInvalidOtpMobile: 'मोबाइल कोड गलत है।',
    errIncorrectCode: 'गलत कोड।',
    errEnterEmailCode: 'अपने नए ईमेल पर भेजा गया 6 अंकों का कोड दर्ज करें।',
    errEnterMobileCode: 'अपने नए मोबाइल (WhatsApp) पर भेजा गया 6 अंकों का कोड दर्ज करें।',
    errPasswordRequired: 'जारी रखने के लिए पासवर्ड सेट करें।',
    errPasswordWeak: 'पासवर्ड कम से कम 8 अक्षरों का हो, जिसमें बड़ा अक्षर, छोटा अक्षर, एक अंक और एक विशेष चिह्न हो।',
    errPasswordMismatch: 'पासवर्ड मेल नहीं खाते।',
    errSessionExpired: 'आपका सत्र समाप्त हो गया है। कृपया फिर से साइन इन करें।',
    errNetwork: 'नेटवर्क त्रुटि। आपके विवरण नहीं बदले गए। कृपया पुनः प्रयास करें।',
    errGeneric: 'कुछ गलत हो गया। आपके विवरण नहीं बदले गए। कृपया पुनः प्रयास करें।',
  },
  ta: {
    changeMobileButton: 'மொபைல் எண்ணை மாற்று',
    confirmTitle: 'உங்கள் தொடர்பு விவரங்களைப் புதுப்பிக்கவும்',
    confirmMessage: 'மொபைல் எண்ணை மாற்ற, உங்கள் பதிவு செய்யப்பட்ட மின்னஞ்சல் முகவரியையும் புதுப்பிக்க வேண்டும். இரண்டு விவரங்களும் ஒன்றாகப் புதுப்பிக்கப்பட வேண்டும். உங்கள் முந்தைய மொபைல் எண் மற்றும் மின்னஞ்சல் முகவரி இனி உங்கள் கணக்குடன் இணைக்கப்பட்டிருக்காது.',
    cancel: 'ரத்து செய்',
    ok: 'சரி',
    detailsTitle: 'புதிய மொபைல் எண் & மின்னஞ்சல்',
    detailsSubtitle: 'இரண்டு புதிய விவரங்களையும் உள்ளிடவும். ஒவ்வொன்றுக்கும் ஒரு சரிபார்ப்புக் குறியீட்டை அனுப்புவோம்.',
    currentMobile: 'தற்போதைய மொபைல்',
    currentEmail: 'தற்போதைய மின்னஞ்சல்',
    notSet: 'அமைக்கப்படவில்லை',
    newMobileLabel: 'புதிய மொபைல் எண்',
    newMobilePlaceholder: '10 இலக்க மொபைல் எண்',
    newEmailLabel: 'புதிய மின்னஞ்சல் முகவரி',
    newEmailPlaceholder: 'name@example.com',
    sendCodes: 'குறியீடுகளை அனுப்பு',
    sendingCodes: 'குறியீடுகள் அனுப்பப்படுகின்றன...',
    googleNote: 'நீங்கள் Google மூலம் உள்நுழைகிறீர்கள். அடுத்த படியில் ஒரு கடவுச்சொல்லையும் அமைப்பீர்கள், அதனால் புதிய மின்னஞ்சல் Google கணக்காக இல்லாவிட்டாலும் எப்போதும் உள்நுழையலாம்.',
    otpTitle: 'இரண்டு விவரங்களையும் சரிபார்க்கவும்',
    otpSubtitle: 'இரண்டு 6 இலக்கக் குறியீடுகளையும் உள்ளிடவும். இரண்டும் சரிபார்க்கப்படும் வரை எதுவும் மாறாது.',
    emailCodeLabel: '{email} க்கு அனுப்பப்பட்ட குறியீடு',
    mobileCodeLabel: '{mobile} க்கு WhatsApp இல் அனுப்பப்பட்ட குறியீடு',
    codePlaceholder: '6 இலக்கக் குறியீடு',
    resend: 'மீண்டும் அனுப்பு',
    resendIn: '{seconds} வினாடிகளில் மீண்டும் அனுப்பு',
    expiresIn: 'குறியீடுகள் {time} இல் காலாவதியாகும்.',
    attemptsLeft: 'மீதமுள்ள முயற்சிகள்: {count}',
    expired: 'இந்தக் குறியீடுகள் காலாவதியாகிவிட்டன. பின் சென்று புதிய குறியீடுகளை அனுப்பவும்.',
    back: 'பின்செல்',
    verifyUpdate: 'சரிபார்த்து புதுப்பி',
    verifying: 'சரிபார்க்கப்படுகிறது...',
    passwordTitle: 'கடவுச்சொல்லை அமைக்கவும்',
    passwordHint: 'நீங்கள் Google மூலம் உள்நுழைவதால் உங்கள் கணக்கில் கடவுச்சொல் இல்லை. புதிய மின்னஞ்சல் முகவரியுடன் உள்நுழைய இப்போது ஒன்றைத் தேர்வு செய்யவும்.',
    newPasswordLabel: 'புதிய கடவுச்சொல்',
    confirmPasswordLabel: 'கடவுச்சொல்லை உறுதிப்படுத்தவும்',
    passwordRule: 'குறைந்தது 8 எழுத்துகள்; பெரிய எழுத்து, சிறிய எழுத்து, ஒரு எண் மற்றும் ஒரு சிறப்பு எழுத்து இருக்க வேண்டும்.',
    successTitle: 'விவரங்கள் புதுப்பிக்கப்பட்டன',
    successMessage: 'உங்கள் மொபைல் எண் மற்றும் மின்னஞ்சல் முகவரி புதுப்பிக்கப்பட்டன. உங்கள் புதிய மின்னஞ்சல் முகவரியுடன் மீண்டும் உள்நுழையவும்.',
    successPasswordMessage: 'உங்கள் மொபைல் எண் மற்றும் மின்னஞ்சல் முகவரி புதுப்பிக்கப்பட்டன. புதிய மின்னஞ்சல் முகவரி மற்றும் இப்போது அமைத்த கடவுச்சொல்லுடன் உள்நுழையவும்.',
    signInWithNewEmail: 'உங்கள் தொடர்பு விவரங்கள் மாற்றப்பட்டன. புதிய மின்னஞ்சல் முகவரியுடன் உள்நுழையவும்.',
    infoResentEmail: 'உங்கள் புதிய மின்னஞ்சல் முகவரிக்குப் புதிய குறியீடு அனுப்பப்பட்டது.',
    infoResentMobile: 'உங்கள் புதிய மொபைல் எண்ணுக்கு (WhatsApp) புதிய குறியீடு அனுப்பப்பட்டது.',
    errRequiredMobile: 'புதிய மொபைல் எண் தேவை.',
    errRequiredEmail: 'புதிய மின்னஞ்சல் முகவரி தேவை.',
    errInvalidMobile: 'சரியான 10 இலக்க மொபைல் எண்ணை உள்ளிடவும்.',
    errInvalidEmail: 'சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.',
    errSameMobile: 'புதிய மொபைல் எண் தற்போதைய எண்ணிலிருந்து வேறுபட வேண்டும்.',
    errSameEmail: 'புதிய மின்னஞ்சல் முகவரி தற்போதையதிலிருந்து வேறுபட வேண்டும்.',
    errMobileTaken: 'இந்த மொபைல் எண் ஏற்கனவே வேறொரு கணக்கில் பதிவு செய்யப்பட்டுள்ளது.',
    errEmailTaken: 'இந்த மின்னஞ்சல் முகவரி ஏற்கனவே வேறொரு கணக்கில் பதிவு செய்யப்பட்டுள்ளது.',
    errRateLimited: 'மிக அதிகமான கோரிக்கைகள். பின்னர் மீண்டும் முயற்சிக்கவும்.',
    errDeliveryEmail: 'உங்கள் புதிய மின்னஞ்சல் முகவரிக்குக் குறியீட்டை அனுப்ப முடியவில்லை. சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
    errDeliveryMobile: 'உங்கள் புதிய மொபைல் எண்ணுக்கு WhatsApp இல் குறியீட்டை அனுப்ப முடியவில்லை. சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
    errDeliveryBoth: 'உங்கள் புதிய மின்னஞ்சல் மற்றும் மொபைல் எண்ணுக்குக் குறியீடுகளை அனுப்ப முடியவில்லை. சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
    errResendCooldown: 'மற்றொரு குறியீட்டைக் கோருவதற்கு முன் சிறிது காத்திருக்கவும்.',
    errResendLimit: 'இந்தக் குறியீட்டை மீண்டும் அனுப்பும் வரம்பு முடிந்தது. மீண்டும் தொடங்கவும்.',
    errInProgress: 'உங்கள் மாற்றம் ஏற்கனவே செயலாக்கப்படுகிறது. சிறிது காத்திருக்கவும்.',
    errClaimConflict: 'இந்த மின்னஞ்சல் அல்லது மொபைல் எண் இப்போது பதிவு செய்யப்படுகிறது. ஒரு நிமிடத்தில் மீண்டும் முயற்சிக்கவும்.',
    errAccountChanged: 'இந்தக் கோரிக்கையின் போது உங்கள் கணக்கு விவரங்கள் மாறின. மீண்டும் தொடங்கவும்.',
    errOtpExpired: 'உங்கள் சரிபார்ப்புக் குறியீடுகள் காலாவதியாகிவிட்டன. மீண்டும் தொடங்கவும்.',
    errNoPending: 'செயலில் உள்ள கோரிக்கை இல்லை. மீண்டும் தொடங்கவும்.',
    errTooManyAttempts: 'மிக அதிகமான தவறான முயற்சிகள். மீண்டும் தொடங்கவும்.',
    errInvalidOtpBoth: 'இரண்டு குறியீடுகளும் தவறானவை.',
    errInvalidOtpEmail: 'மின்னஞ்சல் குறியீடு தவறானது.',
    errInvalidOtpMobile: 'மொபைல் குறியீடு தவறானது.',
    errIncorrectCode: 'தவறான குறியீடு.',
    errEnterEmailCode: 'புதிய மின்னஞ்சலுக்கு அனுப்பப்பட்ட 6 இலக்கக் குறியீட்டை உள்ளிடவும்.',
    errEnterMobileCode: 'புதிய மொபைலுக்கு (WhatsApp) அனுப்பப்பட்ட 6 இலக்கக் குறியீட்டை உள்ளிடவும்.',
    errPasswordRequired: 'தொடர கடவுச்சொல்லை அமைக்கவும்.',
    errPasswordWeak: 'கடவுச்சொல் குறைந்தது 8 எழுத்துகள் கொண்டதாகவும், பெரிய எழுத்து, சிறிய எழுத்து, எண் மற்றும் சிறப்பு எழுத்து உடையதாகவும் இருக்க வேண்டும்.',
    errPasswordMismatch: 'கடவுச்சொற்கள் பொருந்தவில்லை.',
    errSessionExpired: 'உங்கள் அமர்வு முடிந்தது. மீண்டும் உள்நுழையவும்.',
    errNetwork: 'நெட்வொர்க் பிழை. உங்கள் விவரங்கள் மாற்றப்படவில்லை. மீண்டும் முயற்சிக்கவும்.',
    errGeneric: 'ஏதோ தவறு நடந்தது. உங்கள் விவரங்கள் மாற்றப்படவில்லை. மீண்டும் முயற்சிக்கவும்.',
  },
  te: {
    changeMobileButton: 'మొబైల్ నంబర్ మార్చండి',
    confirmTitle: 'మీ సంప్రదింపు వివరాలను నవీకరించండి',
    confirmMessage: 'మొబైల్ నంబర్ మార్చడానికి మీ నమోదిత ఇమెయిల్ చిరునామాను కూడా నవీకరించాలి. రెండు వివరాలు కలిసి నవీకరించబడాలి. మీ పాత మొబైల్ నంబర్ మరియు ఇమెయిల్ చిరునామా ఇకపై మీ ఖాతాతో అనుసంధానించబడవు.',
    cancel: 'రద్దు చేయండి',
    ok: 'సరే',
    detailsTitle: 'కొత్త మొబైల్ నంబర్ & ఇమెయిల్',
    detailsSubtitle: 'రెండు కొత్త వివరాలను నమోదు చేయండి. ప్రతిదానికి ఒక ధృవీకరణ కోడ్ పంపుతాము.',
    currentMobile: 'ప్రస్తుత మొబైల్',
    currentEmail: 'ప్రస్తుత ఇమెయిల్',
    notSet: 'సెట్ చేయలేదు',
    newMobileLabel: 'కొత్త మొబైల్ నంబర్',
    newMobilePlaceholder: '10 అంకెల మొబైల్ నంబర్',
    newEmailLabel: 'కొత్త ఇమెయిల్ చిరునామా',
    newEmailPlaceholder: 'name@example.com',
    sendCodes: 'కోడ్‌లు పంపండి',
    sendingCodes: 'కోడ్‌లు పంపుతున్నాం...',
    googleNote: 'మీరు Google తో సైన్ ఇన్ చేస్తారు. తదుపరి దశలో మీరు పాస్‌వర్డ్ కూడా సెట్ చేస్తారు, కాబట్టి కొత్త ఇమెయిల్ Google ఖాతా కాకపోయినా ఎల్లప్పుడూ సైన్ ఇన్ చేయగలరు.',
    otpTitle: 'రెండు వివరాలను ధృవీకరించండి',
    otpSubtitle: 'రెండు 6 అంకెల కోడ్‌లను నమోదు చేయండి. రెండూ ధృవీకరించబడే వరకు ఏదీ మారదు.',
    emailCodeLabel: '{email} కు పంపిన కోడ్',
    mobileCodeLabel: '{mobile} కు WhatsApp లో పంపిన కోడ్',
    codePlaceholder: '6 అంకెల కోడ్',
    resend: 'మళ్లీ పంపండి',
    resendIn: '{seconds} సెకన్లలో మళ్లీ పంపండి',
    expiresIn: 'కోడ్‌ల గడువు {time} లో ముగుస్తుంది.',
    attemptsLeft: 'మిగిలిన ప్రయత్నాలు: {count}',
    expired: 'ఈ కోడ్‌ల గడువు ముగిసింది. వెనక్కి వెళ్లి కొత్త కోడ్‌లు పంపండి.',
    back: 'వెనుకకు',
    verifyUpdate: 'ధృవీకరించి నవీకరించండి',
    verifying: 'ధృవీకరిస్తున్నాం...',
    passwordTitle: 'పాస్‌వర్డ్ సెట్ చేయండి',
    passwordHint: 'మీరు Google తో సైన్ ఇన్ చేస్తున్నందున మీ ఖాతాకు పాస్‌వర్డ్ లేదు. కొత్త ఇమెయిల్ చిరునామాతో సైన్ ఇన్ చేయడానికి ఇప్పుడు ఒకటి ఎంచుకోండి.',
    newPasswordLabel: 'కొత్త పాస్‌వర్డ్',
    confirmPasswordLabel: 'పాస్‌వర్డ్‌ను నిర్ధారించండి',
    passwordRule: 'కనీసం 8 అక్షరాలు; పెద్ద అక్షరం, చిన్న అక్షరం, ఒక అంకె మరియు ఒక ప్రత్యేక అక్షరం ఉండాలి.',
    successTitle: 'వివరాలు నవీకరించబడ్డాయి',
    successMessage: 'మీ మొబైల్ నంబర్ మరియు ఇమెయిల్ చిరునామా నవీకరించబడ్డాయి. దయచేసి మీ కొత్త ఇమెయిల్ చిరునామాతో మళ్లీ సైన్ ఇన్ చేయండి.',
    successPasswordMessage: 'మీ మొబైల్ నంబర్ మరియు ఇమెయిల్ చిరునామా నవీకరించబడ్డాయి. కొత్త ఇమెయిల్ చిరునామా మరియు ఇప్పుడు సెట్ చేసిన పాస్‌వర్డ్‌తో సైన్ ఇన్ చేయండి.',
    signInWithNewEmail: 'మీ సంప్రదింపు వివరాలు మార్చబడ్డాయి. కొత్త ఇమెయిల్ చిరునామాతో సైన్ ఇన్ చేయండి.',
    infoResentEmail: 'మీ కొత్త ఇమెయిల్ చిరునామాకు కొత్త కోడ్ పంపబడింది.',
    infoResentMobile: 'మీ కొత్త మొబైల్ నంబర్‌కు (WhatsApp) కొత్త కోడ్ పంపబడింది.',
    errRequiredMobile: 'కొత్త మొబైల్ నంబర్ అవసరం.',
    errRequiredEmail: 'కొత్త ఇమెయిల్ చిరునామా అవసరం.',
    errInvalidMobile: 'సరైన 10 అంకెల మొబైల్ నంబర్ నమోదు చేయండి.',
    errInvalidEmail: 'సరైన ఇమెయిల్ చిరునామా నమోదు చేయండి.',
    errSameMobile: 'కొత్త మొబైల్ నంబర్ ప్రస్తుత నంబర్ కంటే భిన్నంగా ఉండాలి.',
    errSameEmail: 'కొత్త ఇమెయిల్ చిరునామా ప్రస్తుతదాని కంటే భిన్నంగా ఉండాలి.',
    errMobileTaken: 'ఈ మొబైల్ నంబర్ ఇప్పటికే వేరే ఖాతాలో నమోదై ఉంది.',
    errEmailTaken: 'ఈ ఇమెయిల్ చిరునామా ఇప్పటికే వేరే ఖాతాలో నమోదై ఉంది.',
    errRateLimited: 'చాలా ఎక్కువ అభ్యర్థనలు. దయచేసి తర్వాత మళ్లీ ప్రయత్నించండి.',
    errDeliveryEmail: 'మీ కొత్త ఇమెయిల్ చిరునామాకు కోడ్ పంపలేకపోయాం. దయచేసి తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.',
    errDeliveryMobile: 'మీ కొత్త మొబైల్ నంబర్‌కు WhatsApp లో కోడ్ పంపలేకపోయాం. దయచేసి తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.',
    errDeliveryBoth: 'మీ కొత్త ఇమెయిల్ మరియు మొబైల్ నంబర్‌కు కోడ్‌లు పంపలేకపోయాం. దయచేసి తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.',
    errResendCooldown: 'మరో కోడ్ కోరే ముందు దయచేసి కొంచెం వేచి ఉండండి.',
    errResendLimit: 'ఈ కోడ్‌ను మళ్లీ పంపే పరిమితి పూర్తయింది. దయచేసి మళ్లీ ప్రారంభించండి.',
    errInProgress: 'మీ మార్పు ఇప్పటికే ప్రాసెస్ అవుతోంది. దయచేసి కొంచెం వేచి ఉండండి.',
    errClaimConflict: 'ఈ ఇమెయిల్ లేదా మొబైల్ నంబర్ ఇప్పుడే నమోదు అవుతోంది. ఒక నిమిషంలో మళ్లీ ప్రయత్నించండి.',
    errAccountChanged: 'ఈ అభ్యర్థన సమయంలో మీ ఖాతా వివరాలు మారాయి. దయచేసి మళ్లీ ప్రారంభించండి.',
    errOtpExpired: 'మీ ధృవీకరణ కోడ్‌ల గడువు ముగిసింది. దయచేసి మళ్లీ ప్రారంభించండి.',
    errNoPending: 'సక్రియ అభ్యర్థన లేదు. దయచేసి మళ్లీ ప్రారంభించండి.',
    errTooManyAttempts: 'చాలా తప్పు ప్రయత్నాలు. దయచేసి మళ్లీ ప్రారంభించండి.',
    errInvalidOtpBoth: 'రెండు కోడ్‌లు తప్పు.',
    errInvalidOtpEmail: 'ఇమెయిల్ కోడ్ తప్పు.',
    errInvalidOtpMobile: 'మొబైల్ కోడ్ తప్పు.',
    errIncorrectCode: 'తప్పు కోడ్.',
    errEnterEmailCode: 'కొత్త ఇమెయిల్‌కు పంపిన 6 అంకెల కోడ్‌ను నమోదు చేయండి.',
    errEnterMobileCode: 'కొత్త మొబైల్‌కు (WhatsApp) పంపిన 6 అంకెల కోడ్‌ను నమోదు చేయండి.',
    errPasswordRequired: 'కొనసాగడానికి పాస్‌వర్డ్ సెట్ చేయండి.',
    errPasswordWeak: 'పాస్‌వర్డ్ కనీసం 8 అక్షరాలతో, పెద్ద అక్షరం, చిన్న అక్షరం, అంకె మరియు ప్రత్యేక అక్షరంతో ఉండాలి.',
    errPasswordMismatch: 'పాస్‌వర్డ్‌లు సరిపోలలేదు.',
    errSessionExpired: 'మీ సెషన్ ముగిసింది. దయచేసి మళ్లీ సైన్ ఇన్ చేయండి.',
    errNetwork: 'నెట్‌వర్క్ లోపం. మీ వివరాలు మారలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.',
    errGeneric: 'ఏదో తప్పు జరిగింది. మీ వివరాలు మారలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.',
  },
  kn: {
    changeMobileButton: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಬದಲಿಸಿ',
    confirmTitle: 'ನಿಮ್ಮ ಸಂಪರ್ಕ ವಿವರಗಳನ್ನು ನವೀಕರಿಸಿ',
    confirmMessage: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಬದಲಿಸಲು ನಿಮ್ಮ ನೋಂದಾಯಿತ ಇಮೇಲ್ ವಿಳಾಸವನ್ನೂ ನವೀಕರಿಸಬೇಕು. ಎರಡೂ ವಿವರಗಳನ್ನು ಒಟ್ಟಿಗೆ ನವೀಕರಿಸಬೇಕು. ನಿಮ್ಮ ಹಿಂದಿನ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು ಇಮೇಲ್ ವಿಳಾಸ ಇನ್ನು ಮುಂದೆ ನಿಮ್ಮ ಖಾತೆಗೆ ಸಂಬಂಧಿಸಿರುವುದಿಲ್ಲ.',
    cancel: 'ರದ್ದುಮಾಡಿ',
    ok: 'ಸರಿ',
    detailsTitle: 'ಹೊಸ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು ಇಮೇಲ್',
    detailsSubtitle: 'ಎರಡೂ ಹೊಸ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ. ಪ್ರತಿಯೊಂದಕ್ಕೂ ಪರಿಶೀಲನಾ ಕೋಡ್ ಕಳುಹಿಸುತ್ತೇವೆ.',
    currentMobile: 'ಪ್ರಸ್ತುತ ಮೊಬೈಲ್',
    currentEmail: 'ಪ್ರಸ್ತುತ ಇಮೇಲ್',
    notSet: 'ಹೊಂದಿಸಿಲ್ಲ',
    newMobileLabel: 'ಹೊಸ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
    newMobilePlaceholder: '10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
    newEmailLabel: 'ಹೊಸ ಇಮೇಲ್ ವಿಳಾಸ',
    newEmailPlaceholder: 'name@example.com',
    sendCodes: 'ಕೋಡ್‌ಗಳನ್ನು ಕಳುಹಿಸಿ',
    sendingCodes: 'ಕೋಡ್‌ಗಳನ್ನು ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ...',
    googleNote: 'ನೀವು Google ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡುತ್ತೀರಿ. ಮುಂದಿನ ಹಂತದಲ್ಲಿ ಪಾಸ್‌ವರ್ಡ್ ಅನ್ನೂ ಹೊಂದಿಸುತ್ತೀರಿ, ಆದ್ದರಿಂದ ಹೊಸ ಇಮೇಲ್ Google ಖಾತೆ ಅಲ್ಲದಿದ್ದರೂ ಯಾವಾಗಲೂ ಸೈನ್ ಇನ್ ಮಾಡಬಹುದು.',
    otpTitle: 'ಎರಡೂ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ',
    otpSubtitle: 'ಎರಡೂ 6 ಅಂಕಿಯ ಕೋಡ್‌ಗಳನ್ನು ನಮೂದಿಸಿ. ಎರಡೂ ಪರಿಶೀಲನೆಯಾಗುವವರೆಗೆ ಏನೂ ಬದಲಾಗುವುದಿಲ್ಲ.',
    emailCodeLabel: '{email} ಗೆ ಕಳುಹಿಸಿದ ಕೋಡ್',
    mobileCodeLabel: '{mobile} ಗೆ WhatsApp ನಲ್ಲಿ ಕಳುಹಿಸಿದ ಕೋಡ್',
    codePlaceholder: '6 ಅಂಕಿಯ ಕೋಡ್',
    resend: 'ಮತ್ತೆ ಕಳುಹಿಸಿ',
    resendIn: '{seconds} ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಮತ್ತೆ ಕಳುಹಿಸಿ',
    expiresIn: 'ಕೋಡ್‌ಗಳ ಅವಧಿ {time} ನಲ್ಲಿ ಮುಗಿಯುತ್ತದೆ.',
    attemptsLeft: 'ಉಳಿದ ಪ್ರಯತ್ನಗಳು: {count}',
    expired: 'ಈ ಕೋಡ್‌ಗಳ ಅವಧಿ ಮುಗಿದಿದೆ. ಹಿಂದೆ ಹೋಗಿ ಹೊಸ ಕೋಡ್‌ಗಳನ್ನು ಕಳುಹಿಸಿ.',
    back: 'ಹಿಂದೆ',
    verifyUpdate: 'ಪರಿಶೀಲಿಸಿ ಮತ್ತು ನವೀಕರಿಸಿ',
    verifying: 'ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
    passwordTitle: 'ಪಾಸ್‌ವರ್ಡ್ ಹೊಂದಿಸಿ',
    passwordHint: 'ನೀವು Google ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡುವುದರಿಂದ ನಿಮ್ಮ ಖಾತೆಗೆ ಪಾಸ್‌ವರ್ಡ್ ಇಲ್ಲ. ಹೊಸ ಇಮೇಲ್ ವಿಳಾಸದೊಂದಿಗೆ ಸೈನ್ ಇನ್ ಮಾಡಲು ಈಗ ಒಂದನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    newPasswordLabel: 'ಹೊಸ ಪಾಸ್‌ವರ್ಡ್',
    confirmPasswordLabel: 'ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ',
    passwordRule: 'ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳು; ದೊಡ್ಡ ಅಕ್ಷರ, ಸಣ್ಣ ಅಕ್ಷರ, ಒಂದು ಸಂಖ್ಯೆ ಮತ್ತು ಒಂದು ವಿಶೇಷ ಅಕ್ಷರ ಇರಬೇಕು.',
    successTitle: 'ವಿವರಗಳನ್ನು ನವೀಕರಿಸಲಾಗಿದೆ',
    successMessage: 'ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನವೀಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೊಸ ಇಮೇಲ್ ವಿಳಾಸದೊಂದಿಗೆ ಮತ್ತೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
    successPasswordMessage: 'ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನವೀಕರಿಸಲಾಗಿದೆ. ಹೊಸ ಇಮೇಲ್ ವಿಳಾಸ ಮತ್ತು ಈಗ ಹೊಂದಿಸಿದ ಪಾಸ್‌ವರ್ಡ್‌ನೊಂದಿಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
    signInWithNewEmail: 'ನಿಮ್ಮ ಸಂಪರ್ಕ ವಿವರಗಳನ್ನು ಬದಲಾಯಿಸಲಾಗಿದೆ. ಹೊಸ ಇಮೇಲ್ ವಿಳಾಸದೊಂದಿಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
    infoResentEmail: 'ನಿಮ್ಮ ಹೊಸ ಇಮೇಲ್ ವಿಳಾಸಕ್ಕೆ ಹೊಸ ಕೋಡ್ ಕಳುಹಿಸಲಾಗಿದೆ.',
    infoResentMobile: 'ನಿಮ್ಮ ಹೊಸ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ (WhatsApp) ಹೊಸ ಕೋಡ್ ಕಳುಹಿಸಲಾಗಿದೆ.',
    errRequiredMobile: 'ಹೊಸ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಅಗತ್ಯವಿದೆ.',
    errRequiredEmail: 'ಹೊಸ ಇಮೇಲ್ ವಿಳಾಸ ಅಗತ್ಯವಿದೆ.',
    errInvalidMobile: 'ಮಾನ್ಯವಾದ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.',
    errInvalidEmail: 'ಮಾನ್ಯವಾದ ಇಮೇಲ್ ವಿಳಾಸ ನಮೂದಿಸಿ.',
    errSameMobile: 'ಹೊಸ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಪ್ರಸ್ತುತ ಸಂಖ್ಯೆಗಿಂತ ಬೇರೆಯಾಗಿರಬೇಕು.',
    errSameEmail: 'ಹೊಸ ಇಮೇಲ್ ವಿಳಾಸ ಪ್ರಸ್ತುತದ್ದಕ್ಕಿಂತ ಬೇರೆಯಾಗಿರಬೇಕು.',
    errMobileTaken: 'ಈ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಈಗಾಗಲೇ ಬೇರೆ ಖಾತೆಯಲ್ಲಿ ನೋಂದಾಯಿತವಾಗಿದೆ.',
    errEmailTaken: 'ಈ ಇಮೇಲ್ ವಿಳಾಸ ಈಗಾಗಲೇ ಬೇರೆ ಖಾತೆಯಲ್ಲಿ ನೋಂದಾಯಿತವಾಗಿದೆ.',
    errRateLimited: 'ಹಲವಾರು ವಿನಂತಿಗಳು. ದಯವಿಟ್ಟು ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    errDeliveryEmail: 'ನಿಮ್ಮ ಹೊಸ ಇಮೇಲ್ ವಿಳಾಸಕ್ಕೆ ಕೋಡ್ ಕಳುಹಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    errDeliveryMobile: 'ನಿಮ್ಮ ಹೊಸ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ WhatsApp ನಲ್ಲಿ ಕೋಡ್ ಕಳುಹಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    errDeliveryBoth: 'ನಿಮ್ಮ ಹೊಸ ಇಮೇಲ್ ಮತ್ತು ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ ಕೋಡ್‌ಗಳನ್ನು ಕಳುಹಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    errResendCooldown: 'ಇನ್ನೊಂದು ಕೋಡ್ ಕೇಳುವ ಮೊದಲು ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಕಾಯಿರಿ.',
    errResendLimit: 'ಈ ಕೋಡ್ ಮತ್ತೆ ಕಳುಹಿಸುವ ಮಿತಿ ಮುಗಿದಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ.',
    errInProgress: 'ನಿಮ್ಮ ಬದಲಾವಣೆ ಈಗಾಗಲೇ ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿದೆ. ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಕಾಯಿರಿ.',
    errClaimConflict: 'ಈ ಇಮೇಲ್ ಅಥವಾ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಈಗ ನೋಂದಾಯಿಸಲಾಗುತ್ತಿದೆ. ಒಂದು ನಿಮಿಷದಲ್ಲಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    errAccountChanged: 'ಈ ವಿನಂತಿಯ ಸಮಯದಲ್ಲಿ ನಿಮ್ಮ ಖಾತೆಯ ವಿವರಗಳು ಬದಲಾಗಿವೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ.',
    errOtpExpired: 'ನಿಮ್ಮ ಪರಿಶೀಲನಾ ಕೋಡ್‌ಗಳ ಅವಧಿ ಮುಗಿದಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ.',
    errNoPending: 'ಯಾವುದೇ ಸಕ್ರಿಯ ವಿನಂತಿ ಇಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ.',
    errTooManyAttempts: 'ಹಲವಾರು ತಪ್ಪು ಪ್ರಯತ್ನಗಳು. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ.',
    errInvalidOtpBoth: 'ಎರಡೂ ಕೋಡ್‌ಗಳು ತಪ್ಪಾಗಿವೆ.',
    errInvalidOtpEmail: 'ಇಮೇಲ್ ಕೋಡ್ ತಪ್ಪಾಗಿದೆ.',
    errInvalidOtpMobile: 'ಮೊಬೈಲ್ ಕೋಡ್ ತಪ್ಪಾಗಿದೆ.',
    errIncorrectCode: 'ತಪ್ಪು ಕೋಡ್.',
    errEnterEmailCode: 'ಹೊಸ ಇಮೇಲ್‌ಗೆ ಕಳುಹಿಸಿದ 6 ಅಂಕಿಯ ಕೋಡ್ ನಮೂದಿಸಿ.',
    errEnterMobileCode: 'ಹೊಸ ಮೊಬೈಲ್‌ಗೆ (WhatsApp) ಕಳುಹಿಸಿದ 6 ಅಂಕಿಯ ಕೋಡ್ ನಮೂದಿಸಿ.',
    errPasswordRequired: 'ಮುಂದುವರಿಯಲು ಪಾಸ್‌ವರ್ಡ್ ಹೊಂದಿಸಿ.',
    errPasswordWeak: 'ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳಾಗಿದ್ದು, ದೊಡ್ಡ ಅಕ್ಷರ, ಸಣ್ಣ ಅಕ್ಷರ, ಸಂಖ್ಯೆ ಮತ್ತು ವಿಶೇಷ ಅಕ್ಷರ ಹೊಂದಿರಬೇಕು.',
    errPasswordMismatch: 'ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ.',
    errSessionExpired: 'ನಿಮ್ಮ ಸೆಷನ್ ಮುಗಿದಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
    errNetwork: 'ನೆಟ್‌ವರ್ಕ್ ದೋಷ. ನಿಮ್ಮ ವಿವರಗಳು ಬದಲಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    errGeneric: 'ಏನೋ ತಪ್ಪಾಗಿದೆ. ನಿಮ್ಮ ವಿವರಗಳು ಬದಲಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  },
  ml: {
    changeMobileButton: 'മൊബൈൽ നമ്പർ മാറ്റുക',
    confirmTitle: 'നിങ്ങളുടെ ബന്ധപ്പെടൽ വിവരങ്ങൾ പുതുക്കുക',
    confirmMessage: 'മൊബൈൽ നമ്പർ മാറ്റാൻ നിങ്ങളുടെ രജിസ്റ്റർ ചെയ്ത ഇമെയിൽ വിലാസവും പുതുക്കണം. രണ്ട് വിവരങ്ങളും ഒരുമിച്ച് പുതുക്കണം. നിങ്ങളുടെ പഴയ മൊബൈൽ നമ്പറും ഇമെയിൽ വിലാസവും ഇനി നിങ്ങളുടെ അക്കൗണ്ടുമായി ബന്ധപ്പെട്ടിരിക്കില്ല.',
    cancel: 'റദ്ദാക്കുക',
    ok: 'ശരി',
    detailsTitle: 'പുതിയ മൊബൈൽ നമ്പറും ഇമെയിലും',
    detailsSubtitle: 'രണ്ട് പുതിയ വിവരങ്ങളും നൽകുക. ഓരോന്നിലേക്കും ഒരു സ്ഥിരീകരണ കോഡ് അയയ്ക്കും.',
    currentMobile: 'നിലവിലെ മൊബൈൽ',
    currentEmail: 'നിലവിലെ ഇമെയിൽ',
    notSet: 'സജ്ജമാക്കിയിട്ടില്ല',
    newMobileLabel: 'പുതിയ മൊബൈൽ നമ്പർ',
    newMobilePlaceholder: '10 അക്ക മൊബൈൽ നമ്പർ',
    newEmailLabel: 'പുതിയ ഇമെയിൽ വിലാസം',
    newEmailPlaceholder: 'name@example.com',
    sendCodes: 'കോഡുകൾ അയയ്ക്കുക',
    sendingCodes: 'കോഡുകൾ അയയ്ക്കുന്നു...',
    googleNote: 'നിങ്ങൾ Google വഴി സൈൻ ഇൻ ചെയ്യുന്നു. അടുത്ത ഘട്ടത്തിൽ ഒരു പാസ്‌വേഡും സജ്ജമാക്കും, അതിനാൽ പുതിയ ഇമെയിൽ Google അക്കൗണ്ട് അല്ലെങ്കിലും എപ്പോഴും സൈൻ ഇൻ ചെയ്യാം.',
    otpTitle: 'രണ്ട് വിവരങ്ങളും സ്ഥിരീകരിക്കുക',
    otpSubtitle: 'രണ്ട് 6 അക്ക കോഡുകളും നൽകുക. രണ്ടും സ്ഥിരീകരിക്കുന്നതുവരെ ഒന്നും മാറില്ല.',
    emailCodeLabel: '{email} ലേക്ക് അയച്ച കോഡ്',
    mobileCodeLabel: '{mobile} ലേക്ക് WhatsApp ൽ അയച്ച കോഡ്',
    codePlaceholder: '6 അക്ക കോഡ്',
    resend: 'വീണ്ടും അയയ്ക്കുക',
    resendIn: '{seconds} സെക്കൻഡിൽ വീണ്ടും അയയ്ക്കുക',
    expiresIn: 'കോഡുകളുടെ കാലാവധി {time} ൽ തീരും.',
    attemptsLeft: 'ശേഷിക്കുന്ന ശ്രമങ്ങൾ: {count}',
    expired: 'ഈ കോഡുകളുടെ കാലാവധി കഴിഞ്ഞു. തിരികെ പോയി പുതിയ കോഡുകൾ അയയ്ക്കുക.',
    back: 'തിരികെ',
    verifyUpdate: 'സ്ഥിരീകരിച്ച് പുതുക്കുക',
    verifying: 'സ്ഥിരീകരിക്കുന്നു...',
    passwordTitle: 'പാസ്‌വേഡ് സജ്ജമാക്കുക',
    passwordHint: 'നിങ്ങൾ Google വഴി സൈൻ ഇൻ ചെയ്യുന്നതിനാൽ നിങ്ങളുടെ അക്കൗണ്ടിന് പാസ്‌വേഡ് ഇല്ല. പുതിയ ഇമെയിൽ വിലാസം ഉപയോഗിച്ച് സൈൻ ഇൻ ചെയ്യാൻ ഇപ്പോൾ ഒന്ന് തിരഞ്ഞെടുക്കുക.',
    newPasswordLabel: 'പുതിയ പാസ്‌വേഡ്',
    confirmPasswordLabel: 'പാസ്‌വേഡ് സ്ഥിരീകരിക്കുക',
    passwordRule: 'കുറഞ്ഞത് 8 അക്ഷരങ്ങൾ; വലിയ അക്ഷരം, ചെറിയ അക്ഷരം, ഒരു അക്കം, ഒരു പ്രത്യേക ചിഹ്നം എന്നിവ വേണം.',
    successTitle: 'വിവരങ്ങൾ പുതുക്കി',
    successMessage: 'നിങ്ങളുടെ മൊബൈൽ നമ്പറും ഇമെയിൽ വിലാസവും പുതുക്കി. ദയവായി പുതിയ ഇമെയിൽ വിലാസം ഉപയോഗിച്ച് വീണ്ടും സൈൻ ഇൻ ചെയ്യുക.',
    successPasswordMessage: 'നിങ്ങളുടെ മൊബൈൽ നമ്പറും ഇമെയിൽ വിലാസവും പുതുക്കി. പുതിയ ഇമെയിൽ വിലാസവും ഇപ്പോൾ സജ്ജമാക്കിയ പാസ്‌വേഡും ഉപയോഗിച്ച് സൈൻ ഇൻ ചെയ്യുക.',
    signInWithNewEmail: 'നിങ്ങളുടെ ബന്ധപ്പെടൽ വിവരങ്ങൾ മാറ്റി. പുതിയ ഇമെയിൽ വിലാസം ഉപയോഗിച്ച് സൈൻ ഇൻ ചെയ്യുക.',
    infoResentEmail: 'നിങ്ങളുടെ പുതിയ ഇമെയിൽ വിലാസത്തിലേക്ക് പുതിയ കോഡ് അയച്ചു.',
    infoResentMobile: 'നിങ്ങളുടെ പുതിയ മൊബൈൽ നമ്പറിലേക്ക് (WhatsApp) പുതിയ കോഡ് അയച്ചു.',
    errRequiredMobile: 'പുതിയ മൊബൈൽ നമ്പർ ആവശ്യമാണ്.',
    errRequiredEmail: 'പുതിയ ഇമെയിൽ വിലാസം ആവശ്യമാണ്.',
    errInvalidMobile: 'സാധുവായ 10 അക്ക മൊബൈൽ നമ്പർ നൽകുക.',
    errInvalidEmail: 'സാധുവായ ഇമെയിൽ വിലാസം നൽകുക.',
    errSameMobile: 'പുതിയ മൊബൈൽ നമ്പർ നിലവിലുള്ളതിൽ നിന്ന് വ്യത്യസ്തമായിരിക്കണം.',
    errSameEmail: 'പുതിയ ഇമെയിൽ വിലാസം നിലവിലുള്ളതിൽ നിന്ന് വ്യത്യസ്തമായിരിക്കണം.',
    errMobileTaken: 'ഈ മൊബൈൽ നമ്പർ ഇതിനകം മറ്റൊരു അക്കൗണ്ടിൽ രജിസ്റ്റർ ചെയ്തിട്ടുണ്ട്.',
    errEmailTaken: 'ഈ ഇമെയിൽ വിലാസം ഇതിനകം മറ്റൊരു അക്കൗണ്ടിൽ രജിസ്റ്റർ ചെയ്തിട്ടുണ്ട്.',
    errRateLimited: 'വളരെയധികം അഭ്യർത്ഥനകൾ. ദയവായി പിന്നീട് വീണ്ടും ശ്രമിക്കുക.',
    errDeliveryEmail: 'നിങ്ങളുടെ പുതിയ ഇമെയിൽ വിലാസത്തിലേക്ക് കോഡ് അയയ്ക്കാനായില്ല. ദയവായി പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.',
    errDeliveryMobile: 'നിങ്ങളുടെ പുതിയ മൊബൈൽ നമ്പറിലേക്ക് WhatsApp ൽ കോഡ് അയയ്ക്കാനായില്ല. ദയവായി പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.',
    errDeliveryBoth: 'നിങ്ങളുടെ പുതിയ ഇമെയിലിലേക്കും മൊബൈൽ നമ്പറിലേക്കും കോഡുകൾ അയയ്ക്കാനായില്ല. ദയവായി പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.',
    errResendCooldown: 'മറ്റൊരു കോഡ് ആവശ്യപ്പെടുന്നതിന് മുമ്പ് അൽപ്പം കാത്തിരിക്കുക.',
    errResendLimit: 'ഈ കോഡ് വീണ്ടും അയയ്ക്കാനുള്ള പരിധി കഴിഞ്ഞു. ദയവായി വീണ്ടും ആരംഭിക്കുക.',
    errInProgress: 'നിങ്ങളുടെ മാറ്റം ഇതിനകം പ്രോസസ്സ് ചെയ്യുന്നു. അൽപ്പം കാത്തിരിക്കുക.',
    errClaimConflict: 'ഈ ഇമെയിൽ അല്ലെങ്കിൽ മൊബൈൽ നമ്പർ ഇപ്പോൾ രജിസ്റ്റർ ചെയ്യപ്പെടുകയാണ്. ഒരു മിനിറ്റിനുള്ളിൽ വീണ്ടും ശ്രമിക്കുക.',
    errAccountChanged: 'ഈ അഭ്യർത്ഥനയ്ക്കിടെ നിങ്ങളുടെ അക്കൗണ്ട് വിവരങ്ങൾ മാറി. ദയവായി വീണ്ടും ആരംഭിക്കുക.',
    errOtpExpired: 'നിങ്ങളുടെ സ്ഥിരീകരണ കോഡുകളുടെ കാലാവധി കഴിഞ്ഞു. ദയവായി വീണ്ടും ആരംഭിക്കുക.',
    errNoPending: 'സജീവമായ അഭ്യർത്ഥനയില്ല. ദയവായി വീണ്ടും ആരംഭിക്കുക.',
    errTooManyAttempts: 'വളരെയധികം തെറ്റായ ശ്രമങ്ങൾ. ദയവായി വീണ്ടും ആരംഭിക്കുക.',
    errInvalidOtpBoth: 'രണ്ട് കോഡുകളും തെറ്റാണ്.',
    errInvalidOtpEmail: 'ഇമെയിൽ കോഡ് തെറ്റാണ്.',
    errInvalidOtpMobile: 'മൊബൈൽ കോഡ് തെറ്റാണ്.',
    errIncorrectCode: 'തെറ്റായ കോഡ്.',
    errEnterEmailCode: 'പുതിയ ഇമെയിലിലേക്ക് അയച്ച 6 അക്ക കോഡ് നൽകുക.',
    errEnterMobileCode: 'പുതിയ മൊബൈലിലേക്ക് (WhatsApp) അയച്ച 6 അക്ക കോഡ് നൽകുക.',
    errPasswordRequired: 'തുടരാൻ പാസ്‌വേഡ് സജ്ജമാക്കുക.',
    errPasswordWeak: 'പാസ്‌വേഡിൽ കുറഞ്ഞത് 8 അക്ഷരങ്ങളും വലിയ അക്ഷരം, ചെറിയ അക്ഷരം, അക്കം, പ്രത്യേക ചിഹ്നം എന്നിവയും വേണം.',
    errPasswordMismatch: 'പാസ്‌വേഡുകൾ പൊരുത്തപ്പെടുന്നില്ല.',
    errSessionExpired: 'നിങ്ങളുടെ സെഷൻ അവസാനിച്ചു. ദയവായി വീണ്ടും സൈൻ ഇൻ ചെയ്യുക.',
    errNetwork: 'നെറ്റ്‌വർക്ക് പിശക്. നിങ്ങളുടെ വിവരങ്ങൾ മാറ്റിയിട്ടില്ല. ദയവായി വീണ്ടും ശ്രമിക്കുക.',
    errGeneric: 'എന്തോ പിഴവ് സംഭവിച്ചു. നിങ്ങളുടെ വിവരങ്ങൾ മാറ്റിയിട്ടില്ല. ദയവായി വീണ്ടും ശ്രമിക്കുക.',
  },
};

export function getContactChangeTranslations(lang: LanguageCode): ContactChangeTranslations {
  return CONTACT_CHANGE_TRANSLATIONS[lang] || CONTACT_CHANGE_TRANSLATIONS.en;
}

/** Fill {placeholders}. */
export function formatContactChangeText(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
}

/**
 * Translated message for an error `code` returned by
 * /api/auth/contact-change/*. Unknown codes fall back to the server text,
 * then to a generic message.
 */
export function contactChangeErrorText(
  tr: ContactChangeTranslations,
  data: { code?: string; message?: string; emailOtpValid?: boolean; mobileOtpValid?: boolean; field?: string } | null | undefined,
): string {
  const code = data && data.code;
  const map: Record<string, string> = {
    REQUIRED: data && data.field === 'newEmail' ? tr.errRequiredEmail : tr.errRequiredMobile,
    INVALID_MOBILE: tr.errInvalidMobile,
    INVALID_EMAIL: tr.errInvalidEmail,
    SAME_MOBILE: tr.errSameMobile,
    SAME_EMAIL: tr.errSameEmail,
    MOBILE_TAKEN: tr.errMobileTaken,
    EMAIL_TAKEN: tr.errEmailTaken,
    RATE_LIMITED: tr.errRateLimited,
    DELIVERY_FAILED_EMAIL: tr.errDeliveryEmail,
    DELIVERY_FAILED_MOBILE: tr.errDeliveryMobile,
    DELIVERY_FAILED_BOTH: tr.errDeliveryBoth,
    RESEND_COOLDOWN: tr.errResendCooldown,
    RESEND_LIMIT: tr.errResendLimit,
    IN_PROGRESS: tr.errInProgress,
    CLAIM_CONFLICT: tr.errClaimConflict,
    ACCOUNT_CHANGED: tr.errAccountChanged,
    OTP_EXPIRED: tr.errOtpExpired,
    NO_PENDING_REQUEST: tr.errNoPending,
    TOO_MANY_ATTEMPTS: tr.errTooManyAttempts,
    OTP_REQUIRED: tr.errEnterEmailCode,
    PASSWORD_REQUIRED: tr.errPasswordRequired,
    WEAK_PASSWORD: tr.errPasswordWeak,
    INVALID_OTP:
      data && data.emailOtpValid === false && data.mobileOtpValid === false ? tr.errInvalidOtpBoth
        : data && data.emailOtpValid === false ? tr.errInvalidOtpEmail : tr.errInvalidOtpMobile,
  };
  if (code && map[code]) return map[code];
  return (data && data.message) || tr.errGeneric;
}
