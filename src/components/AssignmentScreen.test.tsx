import { fireEvent, render, screen, waitFor } from "@testing-library/react"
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

test("updates the unit price when the user edits an item", () => {
  const onReceiptDataUpdated = vi.fn()
  render(<AssignmentScreen receiptData={{ items: [{ name: 'Tea', quantity: 2, price: 3 }], totalPrice: 6, currency: 'AUD' }}
    people={[{ id: 'person-1', name: 'Alex' }]} itemAssignments={[]}
    onItemAssignmentsUpdated={vi.fn()} onReceiptDataUpdated={onReceiptDataUpdated} onBack={vi.fn()} />)
  const input = screen.getByRole('spinbutton', { name: /price for tea/i })
  fireEvent.change(input, { target: { value: '4.50' } })
  fireEvent.blur(input)
  expect(onReceiptDataUpdated).toHaveBeenCalledWith(expect.objectContaining({
    items: [{ name: 'Tea', quantity: 2, price: 4.5 }],
  }))
  expect(screen.getByText('each')).toBeInTheDocument()
})

test("copies a chat-friendly breakdown including unclaimed amounts", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } })
  render(<AssignmentScreen receiptData={{ items: [{ name: "Tea", quantity: 2, price: 3 }], totalPrice: 6, currency: "AUD", currencySymbol: "$" }}
    people={[{ id: "person-1", name: "Alex" }]} itemAssignments={[]}
    onItemAssignmentsUpdated={vi.fn()} onReceiptDataUpdated={vi.fn()} onBack={vi.fn()} />)
  fireEvent.click(screen.getByRole("button", { name: /copy cost breakdown/i }))
  await waitFor(() => expect(writeText).toHaveBeenCalledWith("Alex: $0.00\nUnclaimed: $6.00\nTotal: $6.00"))
  expect(screen.getByRole("status")).toHaveTextContent("Copied!")
})
