// Components registered globally in main.ts
declare module 'vue' {
  export interface GlobalComponents {
    AppButton: typeof import('@/components/shared/AppButton.vue')['default']
    AppCard: typeof import('@/components/shared/AppCard.vue')['default']
    AppCheckbox: typeof import('@/components/shared/AppCheckbox.vue')['default']
    AppInput: typeof import('@/components/shared/AppInput.vue')['default']
    AppModal: typeof import('@/components/shared/AppModal.vue')['default']
    AppNotification: typeof import('@/components/shared/AppNotification.vue')['default']
    AppRadio: typeof import('@/components/shared/AppRadio.vue')['default']
    AppSelect: typeof import('@/components/shared/AppSelect.vue')['default']
    AppSkeleton: typeof import('@/components/shared/AppSkeleton.vue')['default']
    AppTable: typeof import('@/components/shared/AppTable.vue')['default']
    AppTabs: typeof import('@/components/shared/AppTabs.vue')['default']
    AppTd: typeof import('@/components/shared/AppTd.vue')['default']
  }
}

export {}
