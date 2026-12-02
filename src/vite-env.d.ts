/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SHOPIFY_STORE_DOMAIN: string;
  readonly VITE_SHOPIFY_API_VERSION: string;
  readonly VITE_SHOPIFY_PUBLIC_ACCESS_TOKEN: string;
  readonly VITE_REVERB_APP_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
