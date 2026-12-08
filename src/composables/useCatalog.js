import { ref } from 'vue'
import { airportsApi, citiesApi } from '@/api'

/**
 * Cities and airports change rarely, so they are loaded once and shared by every page.
 */
const cities = ref([])
const airports = ref([])
let citiesRequest = null
let airportsRequest = null

function loadCities() {
  citiesRequest ??= citiesApi
    .list()
    .then((list) => (cities.value = list))
    .catch((e) => {
      citiesRequest = null // allow a retry later
      throw e
    })
  return citiesRequest
}

function loadAirports() {
  airportsRequest ??= airportsApi
    .list()
    .then((list) => (airports.value = list))
    .catch((e) => {
      airportsRequest = null
      throw e
    })
  return airportsRequest
}

export function useCatalog() {
  return { cities, airports, loadCities, loadAirports }
}
