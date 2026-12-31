interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_GITHUB_URL: string
  readonly VITE_POKEAPI_HOST_NAME: string
  readonly VITE_POKEAPI_PROTOCOL: string
  readonly VITE_POKEAPI_VERSION_PATH: string
  readonly VITE_POKEMON_IMAGE_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
