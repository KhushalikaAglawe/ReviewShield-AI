
import axios from 'axios'

const api = axios.create({

  baseURL:
    import.meta.env.VITE_API_URL ||
    'http://127.0.0.1:8000/api',

  timeout: 120000

})


export const checkHealth = async () => {

  const response = await api.get('/health')

  return response.data
}


export const analyzeReview = async (review, rating) => {

  const response = await api.post('/analyze', {

    review,
    rating

  })

  return response.data
}


export const analyzeBulkReviews = async (file) => {

  const formData = new FormData()

  formData.append('file', file)

  const response = await api.post(
    '/analyze/bulk',
    formData
  )

  return response.data
}


export const getSampleData = async () => {

  const response = await api.get('/sample')

  return response.data
}


export const getPlatformInfo = async () => {

  const response = await api.get('/info')

  return response.data
}


export default api
