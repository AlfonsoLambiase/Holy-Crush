/**
 * App ID AdMob (non sono ad unit). Devono combaciare con AndroidManifest e ios/App/App/Info.plist.
 *
 * iOS: in AdMob → App → aggiungi iOS `com.orbitagames.holycrush` e sostituisci
 * `ADMOB_IOS_APP_ID` qui e `GADApplicationIdentifier` in Info.plist.
 * L'ID Android (~6499218838) non va usato su iOS.
 */
export const ADMOB_ANDROID_APP_ID = "ca-app-pub-3272330038248533~6499218838";

/**
 * Finché non hai l'App ID iOS in AdMob, usiamo l'ID demo Google così l'SDK non crasha.
 * Sostituisci con il tuo `ca-app-pub-3272330038248533~…` iOS prima della release con annunci reali.
 */
export const ADMOB_IOS_APP_ID = "ca-app-pub-3940256099942544~1458002511";