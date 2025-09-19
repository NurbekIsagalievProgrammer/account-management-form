import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Account, AccountFormData, Label } from '@/types/account'

export const useAccountsStore = defineStore('accounts', () => {
  const accounts = ref<Account[]>([])

  // Load accounts from localStorage on initialization
  const loadAccounts = () => {
    const stored = localStorage.getItem('accounts')
    if (stored) {
      try {
        accounts.value = JSON.parse(stored)
      } catch (error) {
        console.error('Error loading accounts from localStorage:', error)
        accounts.value = []
      }
    }
  }

  // Save accounts to localStorage
  const saveAccounts = () => {
    localStorage.setItem('accounts', JSON.stringify(accounts.value))
  }

  // Parse labels from semicolon-separated string
  const parseLabels = (labelsString: string): Label[] => {
    if (!labelsString.trim()) return []
    return labelsString
      .split(';')
      .map(label => label.trim())
      .filter(label => label.length > 0)
      .map(text => ({ text }))
  }

  // Add new account
  const addAccount = (formData: AccountFormData) => {
    const newAccount: Account = {
      id: Date.now().toString(),
      labels: parseLabels(formData.labels),
      type: formData.type,
      login: formData.login,
      password: formData.type === 'LDAP' ? null : formData.password
    }
    accounts.value.push(newAccount)
    saveAccounts()
  }

  // Update existing account
  const updateAccount = (id: string, formData: AccountFormData) => {
    const index = accounts.value.findIndex(account => account.id === id)
    if (index !== -1) {
      accounts.value[index] = {
        ...accounts.value[index],
        labels: parseLabels(formData.labels),
        type: formData.type,
        login: formData.login,
        password: formData.type === 'LDAP' ? null : formData.password
      }
      saveAccounts()
    }
  }

  // Delete account
  const deleteAccount = (id: string) => {
    const index = accounts.value.findIndex(account => account.id === id)
    if (index !== -1) {
      accounts.value.splice(index, 1)
      saveAccounts()
    }
  }

  // Get account by ID
  const getAccount = (id: string) => {
    return accounts.value.find(account => account.id === id)
  }

  // Convert account to form data
  const accountToFormData = (account: Account): AccountFormData => {
    return {
      labels: account.labels.map(label => label.text).join('; '),
      type: account.type,
      login: account.login,
      password: account.password || ''
    }
  }

  // Computed properties
  const accountsCount = computed(() => accounts.value.length)

  // Initialize store
  loadAccounts()

  return {
    accounts,
    accountsCount,
    addAccount,
    updateAccount,
    deleteAccount,
    getAccount,
    accountToFormData,
    parseLabels
  }
})
