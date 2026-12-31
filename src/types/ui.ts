export interface SelectOption {
  label: string
  value: number | string
}

export interface Tab {
  disable?: boolean
  label: string
  value: string
}

export interface TableColumn {
  align: 'center' | 'left' | 'right'
  label: string
  name: string
}
