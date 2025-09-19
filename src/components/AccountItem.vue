<template>
  <div class="account-row">
    <!-- Поле Метка -->
    <div class="col-labels">
      <textarea
        v-model="formData.labels"
        class="form-input"
        rows="1"
        :maxlength="50"
        placeholder="Введите метки через ;"
        @blur="validateAndSave"
        @input="autoResize"
      ></textarea>
    </div>

    <!-- Поле Тип записи -->
    <div class="col-type">
      <select
        v-model="formData.type"
        class="form-select"
        @change="handleTypeChange"
      >
        <option value="Локальная">Локальная</option>
        <option value="LDAP">LDAP</option>
      </select>
    </div>

    <!-- Поле Логин -->
    <div class="col-login">
      <input
        v-model="formData.login"
        type="text"
        class="form-input"
        :class="{ 'error': validationErrors.login }"
        :maxlength="100"
        placeholder="Введите логин"
        autocomplete="username"
        @blur="validateAndSave"
        @input="clearLoginError"
      />
    </div>

    <!-- Поле Пароль -->
    <div class="col-password">
      <div v-if="formData.type === 'Локальная'" class="password-field">
        <input
          v-model="formData.password"
          type="password"
          class="form-input"
          :class="{ 'error': validationErrors.password }"
          :maxlength="100"
          placeholder="Введите пароль"
          autocomplete="new-password"
          @blur="validateAndSave"
          @input="clearPasswordError"
        />
      </div>
      <div v-else class="ldap-field">
        <div class="ldap-info">
          <input
            type="text"
            class="form-input disabled"
            readonly
            disabled
            value="Управляется LDAP сервером"
          />
          <div class="ldap-tooltip">
            <span class="tooltip-icon">ℹ️</span>
            <div class="tooltip-text">
              Для LDAP пароли управляются централизованно на сервере аутентификации
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Кнопка удаления -->
    <div class="col-delete">
      <button class="delete-button" @click="handleDelete">
        🗑️
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch, onMounted } from 'vue'
import type { Account, AccountFormData, ValidationErrors } from '@/types/account'

interface Props {
  account: Account
  index: number
}

interface Emits {
  (e: 'update', id: string, formData: AccountFormData): void
  (e: 'delete', id: string): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const validationErrors = reactive<ValidationErrors>({})
const hasUserInteracted = reactive({
  login: false,
  password: false
})

// Данные формы
const formData = reactive<AccountFormData>({
  labels: props.account.labels.map(label => label.text).join('; '),
  type: props.account.type,
  login: props.account.login,
  password: props.account.password || ''
})

// Автоматическое изменение размера textarea
const autoResize = (event: Event) => {
  const textarea = event.target as HTMLTextAreaElement
  textarea.style.height = 'auto'
  textarea.style.height = textarea.scrollHeight + 'px'
}

// Очистка ошибок при вводе
const clearLoginError = () => {
  if (validationErrors.login) {
    validationErrors.login = undefined
  }
}

const clearPasswordError = () => {
  if (validationErrors.password) {
    validationErrors.password = undefined
  }
}

// Валидация полей
const validateForm = (): boolean => {
  const errors: ValidationErrors = {}
  
  // Валидация логина (только если пользователь взаимодействовал с полем)
  if (hasUserInteracted.login && !formData.login.trim()) {
    errors.login = 'Логин обязателен для заполнения'
  } else if (formData.login.length > 100) {
    errors.login = 'Логин не должен превышать 100 символов'
  }

  // Валидация пароля (только для локальных аккаунтов и если пользователь взаимодействовал)
  if (formData.type === 'Локальная' && hasUserInteracted.password) {
    if (!formData.password.trim()) {
      errors.password = 'Пароль обязателен для заполнения'
    } else if (formData.password.length > 100) {
      errors.password = 'Пароль не должен превышать 100 символов'
    }
  }

  // Обновляем ошибки валидации
  Object.assign(validationErrors, errors)
  
  return Object.keys(errors).length === 0
}

// Обработка изменения типа записи
const handleTypeChange = () => {
  // Если выбран LDAP, очищаем пароль
  if (formData.type === 'LDAP') {
    formData.password = ''
    validationErrors.password = undefined
    hasUserInteracted.password = false
  }
  validateAndSave()
}

// Валидация и сохранение
const validateAndSave = () => {
  // Отмечаем, что пользователь взаимодействовал с полем
  if (formData.login) hasUserInteracted.login = true
  if (formData.password) hasUserInteracted.password = true
  
  if (validateForm()) {
    emit('update', props.account.id, { ...formData })
  }
}

// Обработка удаления
const handleDelete = () => {
  emit('delete', props.account.id)
}

// Отслеживаем изменения в props.account для обновления формы
watch(() => props.account, (newAccount) => {
  formData.labels = newAccount.labels.map(label => label.text).join('; ')
  formData.type = newAccount.type
  formData.login = newAccount.login
  formData.password = newAccount.password || ''
  
  // Сбрасываем флаги взаимодействия при обновлении аккаунта
  hasUserInteracted.login = false
  hasUserInteracted.password = false
}, { deep: true })

// Проверяем автозаполнение после монтирования
onMounted(() => {
  // Небольшая задержка для обработки автозаполнения браузера
  setTimeout(() => {
    if (formData.login && !hasUserInteracted.login) {
      hasUserInteracted.login = true
    }
    if (formData.password && !hasUserInteracted.password) {
      hasUserInteracted.password = true
    }
  }, 100)
})
</script>

<style scoped>
.account-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 60px;
  border-bottom: 1px solid #e0e0e0;
  align-items: center;
  min-height: 60px;
}

.account-row:last-child {
  border-bottom: none;
}

.account-row > div {
  padding: 8px;
  border-right: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
}

.account-row > div:last-child {
  border-right: none;
  justify-content: center;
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

.col-delete {
  grid-column: 5;
}

.password-field,
.ldap-field {
  width: 100%;
}

.ldap-info {
  position: relative;
  width: 100%;
}

.ldap-tooltip {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  cursor: help;
}

.tooltip-icon {
  font-size: 14px;
  color: #666;
}

.tooltip-text {
  position: absolute;
  bottom: 100%;
  right: 0;
  background-color: #333;
  color: white;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.3s, visibility 0.3s;
  z-index: 1000;
  margin-bottom: 5px;
}

.tooltip-text::after {
  content: '';
  position: absolute;
  top: 100%;
  right: 12px;
  border: 5px solid transparent;
  border-top-color: #333;
}

.ldap-tooltip:hover .tooltip-text {
  opacity: 1;
  visibility: visible;
}

.form-input,
.form-select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 14px;
  font-family: inherit;
  background-color: white;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #1976d2;
  box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);
}

.form-input.error {
  border-color: #d32f2f;
  box-shadow: 0 0 0 2px rgba(211, 47, 47, 0.2);
}

.form-input.disabled {
  background-color: #f5f5f5;
  color: #999;
  cursor: not-allowed;
}

.form-input::placeholder {
  color: #999;
}

textarea.form-input {
  resize: none;
  min-height: 20px;
  overflow: hidden;
}

.delete-button {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.delete-button:hover {
  background-color: #ffebee;
}
</style>
