import strings from '@/locales/en.json'

const { common } = strings

export const SUMMARY_ROWS = (
  totalItems: number,
  itemText: string,
  subtotal: number
  // platformFee: number,
  // estimatedTax: number
) => {
  return [
    {
      key: 'subtotal',
      label: common.cart.subtotalWithItems
        .replace('{{totalItems}}', String(totalItems))
        .replace('{{itemText}}', itemText),
      value: subtotal
    }
    // {
    //   key: 'platformFee',
    //   label: common.cart.platformFee,
    //   value: platformFee
    // },
    // {
    //   key: 'estimatedTax',
    //   label: common.cart.estimatedTax,
    //   value: estimatedTax
    // }
  ]
}
