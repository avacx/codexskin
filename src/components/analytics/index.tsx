import { getAllConfigs } from '@/modules/config/service';

import { GoogleAnalytics } from './google-analytics';
import { Plausible } from './plausible';

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '';

export async function Analytics() {
  let gaId = GA_MEASUREMENT_ID;
  let plausibleDomain = '';
  let plausibleSrc: string | undefined;

  try {
    const configs = await getAllConfigs();
    gaId = configs.google_analytics_id?.trim() || gaId;
    plausibleDomain = configs.plausible_domain?.trim() || '';
    plausibleSrc = configs.plausible_src?.trim() || undefined;
  } catch {
    // DB unavailable — fall back to env-based GA ID
  }

  if (!gaId && !plausibleDomain) return null;

  return (
    <>
      {gaId ? <GoogleAnalytics measurementId={gaId} /> : null}
      {plausibleDomain ? (
        <Plausible domain={plausibleDomain} src={plausibleSrc || undefined} />
      ) : null}
    </>
  );
}
