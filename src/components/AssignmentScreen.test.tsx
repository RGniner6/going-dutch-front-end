import { fireEvent, render, screen } from "@testing-library/react"
import AssignmentScreen from "./AssignmentScreen"
import { ReceiptAnalysisResult } from "../types/receipt"

test("lets people decide whether an ambiguous fee should be split", () => {
  const receiptData: ReceiptAnalysisResult = {
    items: [],
    additionalCosts: [
      { name: "Service fee", amount: 2, additionalCost: null },
    ],
    totalPrice: 2,
    currency: "AUD",
    currencySymbol: "$",
  }
  const onReceiptDataUpdated = vi.fn()
  const onItemAssignmentsUpdated = vi.fn()

  render(
    <AssignmentScreen
      receiptData={receiptData}
      people={[
        { id: "person-1", name: "Alex" },
        { id: "person-2", name: "Sam" },
      ]}
      itemAssignments={[]}
      onItemAssignmentsUpdated={onItemAssignmentsUpdated}
      onReceiptDataUpdated={onReceiptDataUpdated}
      onBack={vi.fn()}
    />,
  )

  expect(screen.getByText(/tell from the receipt math/i)).toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: /add to split/i }))

  expect(onReceiptDataUpdated).toHaveBeenCalledWith({
    ...receiptData,
    additionalCosts: [
      { name: "Service fee", amount: 2, additionalCost: true },
    ],
  })
  expect(onItemAssignmentsUpdated).toHaveBeenLastCalledWith([
    { itemId: "additional-cost-0", assignedTo: ["person-1", "person-2"] },
  ])
})

test("keeps additional fee assignments aligned after included fees", () => {
  const onItemAssignmentsUpdated = vi.fn()

  render(
    <AssignmentScreen
      receiptData={{
        items: [{ name: "Meal", quantity: 1, price: 10 }],
        additionalCosts: [
          { name: "Included tax", amount: 1, additionalCost: false },
          { name: "Tip", amount: 2, additionalCost: true },
        ],
        totalPrice: 12,
        currency: "AUD",
      }}
      people={[{ id: "person-1", name: "Alex" }]}
      itemAssignments={[]}
      onItemAssignmentsUpdated={onItemAssignmentsUpdated}
      onReceiptDataUpdated={vi.fn()}
      onBack={vi.fn()}
    />,
  )

  const initializedAssignments = onItemAssignmentsUpdated.mock.calls[0][0]
  expect(initializedAssignments[2]).toEqual({
    itemId: "additional-cost-1",
    assignedTo: ["person-1"],
  })
})
