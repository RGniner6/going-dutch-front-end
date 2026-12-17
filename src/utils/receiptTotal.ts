import { ReceiptAnalysisResult } from '../types/receipt'

export function receiptTotal(receipt: ReceiptAnalysisResult): number {
  return receipt.items.reduce((sum, item) => sum + item.price * item.quantity, 0) +
    (receipt.additionalCosts || []).filter(cost => cost.additionalCost === true).reduce((sum, cost) => sum + cost.amount, 0)
}
