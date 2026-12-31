import type { JwtPayload } from '@/types/api'

export const capitalize = (text = '') => {
  return text
    .split(' ')
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(' ')
}

export const getIdFromPokeApiUrl = (url = '') => Number.parseInt(url.split('/')[6])

export const getPokemonImageUrlById = (id: number | string = '1') => {
  return `${import.meta.env.VITE_POKEMON_IMAGE_URL}/${id}.png`
}

export const normalizePokeApiName = (name = '') => name.replaceAll('-', ' ')

export const parseJwt = (token = ''): JwtPayload => {
  const base64Url = token.split('.')[1]
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
  const jsonPayload = decodeURIComponent(window.atob(base64).split('').map((c) => {
    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
  }).join(''))

  return JSON.parse(jsonPayload)
}

export const pokedexNumberFormat = (id: number | string = '1') => {
  return `#${id.toString().padStart(4, '0')}`
}

export const thousandSeparator = (number = 0) => {
  return number.toLocaleString()
}
