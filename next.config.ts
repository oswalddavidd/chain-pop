import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
const config: NextConfig = {
  poweredByHeader: false,
  // Share cards read these fonts from disk at request time.
  outputFileTracingIncludes: { "/*/card": ["./src/assets/*.woff"], "/**/card": ["./src/assets/*.woff"] },
};
export default withNextIntl(config);
