<template>
  <div class="account-management-form">
    <!-- Заголовок и кнопка добавления -->
    <div class="header">
      <h1>Учетные записи</h1>
      <button class="add-button" @click="addNewAccount">
        +
      </button>
    </div>

    <!-- Подсказка для поля метка -->
    <div class="hint">
      <span class="hint-icon">?</span>
      <span>Для указания нескольких меток для одной пары логин/пароль используйте разделитель ;</span>
    </div>

    <!-- Подсказка о типах записей -->
    <div class="type-hint">
      <div class="type-info">
        <strong>Типы учетных записей:</strong>
        <ul>
          <li><strong>Локальная</strong> - пароль хранится локально в приложении</li>
          <li><strong>LDAP</strong> - аутентификация через LDAP сервер, пароль не хранится</li>
        </ul>
      </div>
    </div>

    <!-- Список учетных записей -->
    <div class="accounts-list">
      <div v-if="accounts.length === 0" class="empty-state">
        <div class="empty-icon">👥</div>
        <h3>Нет учетных записей</h3>
        <p>Нажмите кнопку "+" для создания первой записи</p>
      </div>
      
      <div v-else class="accounts-table">
        <!-- Заголовки колонок -->
        <div class="table-header">
          <div class="col-labels">Метки</div>
          <div class="col-type">Тип записи</div>
          <div class="col-login">Логин</div>
          <div class="col-password">Пароль</div>
        </div>
        
        <!-- Строки с аккаунтами -->
        <AccountItem
          v-for="(account, index) in accounts"
          :key="account.id"
          :account="account"
          :index="index"
          @update="updateAccount"
          @delete="deleteAccount"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAccountsStore } from '@/stores/accounts'
import type { Account, AccountFormData } from '@/types/account'
import AccountItem from './AccountItem.vue'

const accountsStore = useAccountsStore()

// Получаем список аккаунтов из store
const accounts = computed(() => accountsStore.accounts)

// Добавление новой учетной записи
const addNewAccount = () => {
  const newAccountData: AccountFormData = {
    labels: '',
    type: 'Локальная',
    login: '',
    password: ''
  }
  accountsStore.addAccount(newAccountData)
}

// Обновление учетной записи
const updateAccount = (id: string, formData: AccountFormData) => {
  accountsStore.updateAccount(id, formData)
}

// Удаление учетной записи
const deleteAccount = (id: string) => {
  accountsStore.deleteAccount(id)
}
</script>

<style scoped>
.account-management-form {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header h1 {
  font-size: 2rem;
  font-weight: bold;
  margin: 0;
  color: #1976d2;
}

.add-button {
  background-color: #1976d2;
  color: white;
  border: none;
  border-radius: 4px;
  width: 40px;
  height: 40px;
  font-size: 24px;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-button:hover {
  background-color: #1565c0;
}

.hint {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: #f5f5f5;
  padding: 12px 16px;
  border-radius: 4px;
  margin-bottom: 20px;
  color: #666;
  font-size: 14px;
}

.hint-icon {
  background-color: #1976d2;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
}

.type-hint {
  background-color: #e3f2fd;
  border: 1px solid #bbdefb;
  border-radius: 4px;
  padding: 16px;
  margin-bottom: 20px;
}

.type-info {
  color: #1565c0;
  font-size: 14px;
}

.type-info ul {
  margin: 8px 0 0 0;
  padding-left: 20px;
}

.type-info li {
  margin: 4px 0;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-state h3 {
  margin: 16px 0 8px;
  color: #666;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}

.accounts-table {
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}

.table-header {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 60px;
  background-color: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
  font-weight: 500;
  color: #333;
}

.table-header > div {
  padding: 12px 16px;
  border-right: 1px solid #e0e0e0;
}

.table-header > div:last-child {
  border-right: none;
}

.col-labels {
  grid-column: 1;
}

.col-type {
  grid-column: 2;
}

.col-login {
  grid-column: 3;
}

.col-password {
  grid-column: 4;
}
</style>
