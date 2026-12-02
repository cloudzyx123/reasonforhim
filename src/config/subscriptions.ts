// Public settings only. Never put an API key here.
// Paste the src URL from Brevo's official iframe after creating your form.
export const emailSubscription = {
  formUrl: 'https://210fc638.sibforms.com/v2/serve/MUIFAKFznBdIVbdkksvcXPz8mYlXgUciCGQ7HJV50qXv4KusRUMeVj54O3o8M_agVzvRKdAPo20TsAGXVrWaQSjK-aVIKT4Xnbmt4iNA3Sp7ZfseLaK2i10VMj-DoGECkeAFew6RjWqaXHKVaBhSVH1CCXFXpTWdqnpB8zR2pZQMg57fqElDgLXn11SKaf23QWQgZWnmlitjv7gn-Q==',
  // Set true only after double opt-in AND unsubscribe have been tested.
  verified: true,
};

const englishEmailSubscription = {
  formUrl: 'https://210fc638.sibforms.com/v2/serve/MUIFABe2DjeD_0fsGqgMAHwX2u_14utbYwf0_JcHy4DQB3SbMnRFFD57MLjj3kNpCvS6UWSuyC4J-IQ4EjtryqhL2Xpefb0dX2qarCFU1of7s3Z3JERDwyXX-Z2-pAETQPMid9vGUqvDIbecThTzPEBjFSCNCone4fKpjfgK0HwNGyDjkpo_c9Ab_sucdNdaZRSceGrDYFYQMCzwBw==',
  verified: true,
};

export function getSubscriptionPath(lang: 'zh' | 'en'): string {
  return lang === 'en' ? '/en/subscribe/' : '/subscribe/';
}

export function getEmailFormUrl(lang: 'zh' | 'en' = 'zh'): string | null {
  const subscription = lang === 'en' ? englishEmailSubscription : emailSubscription;
  if (!subscription.verified) return null;
  const url = new URL(subscription.formUrl);
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.sibforms.com') ||
      url.username || url.password || url.port || !/^\/(?:v2\/)?serve\//.test(url.pathname)) {
    throw new Error('Use the HTTPS /serve/ or /v2/serve/ iframe URL supplied by Brevo.');
  }
  return url.href;
}
