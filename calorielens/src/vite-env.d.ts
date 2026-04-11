/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AIRCAL_AI_ENDPOINT?: string;
  readonly VITE_AIRCAL_AI_MODEL?: string;
  readonly VITE_AIRCAL_AI_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
