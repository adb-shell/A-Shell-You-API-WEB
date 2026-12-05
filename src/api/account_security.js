import request from '@/utils/request'

export const banList = params => request({ url: '/account_security/bans', params })
export const banAccount = data => request({ url: '/account_security/ban', method: 'post', data })
export const unbanAccount = data => request({ url: '/account_security/unban', method: 'post', data })
export const activationCode = data => request({ url: '/account_security/activation', method: 'post', data })
