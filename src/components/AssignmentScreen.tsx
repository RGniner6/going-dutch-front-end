import React, { useState, useEffect, useMemo } from "react"
import {
  ReceiptAnalysisResult,
  Person,
  ItemAssignments,
  PersonCost,
} from "../types/receipt"
import ItemAssignment from "./ItemAssignment"
import { receiptTotal } from "../utils/receiptTotal"
import "./AssignmentScreen.css"

interface AssignmentScreenProps {
  receiptData: ReceiptAnalysisResult
  people: Person[]
  itemAssignments: ItemAssignments[]
  onItemAssignmentsUpdated: (assignments: ItemAssignments[]) => void
  onReceiptDataUpdated: (receiptData: ReceiptAnalysisResult) => void
  onBack: () => void
}

const AssignmentScreen: React.FC<AssignmentScreenProps> = ({
  receiptData,
  people,
  itemAssignments,
  onItemAssignmentsUpdated,
  onReceiptDataUpdated,
  onBack,
}) => {
  const [assignments, setAssignments] =
    useState<ItemAssignments[]>(itemAssignments)
  const [copyStatus, setCopyStatus] = useState("")

  useEffect(() => {
    if (!copyStatus) return
    const timeout = window.setTimeout(() => setCopyStatus(""), 3000)
    return () => window.clearTimeout(timeout)
  }, [copyStatus])

  useEffect(() => {
    // Initialize assignments if empty
    if (assignments.length === 0) {
      const initialAssignments: ItemAssignments[] = []

      // Add regular items
      receiptData.items.forEach((_, index) => {
        initialAssignments.push({
          itemId: `item-${index}`,
          assignedTo: [],
        })
      })

      // Add additional costs that are marked as additionalCost: true
      if (receiptData.additionalCosts) {
        receiptData.additionalCosts.forEach((additionalCost, index) => {
          if (additionalCost.additionalCost) {
            const assignmentIndex = receiptData.items.length + index
            initialAssignments[assignmentIndex] = {
              itemId: `additional-cost-${index}`,
              assignedTo: people.map((p) => p.id), // Assign to all people by default
            }
          }
        })
      }

      setAssignments(initialAssignments)
      onItemAssignmentsUpdated(initialAssignments)
    }
  }, [
    receiptData.items,
    receiptData.additionalCosts,
    assignments.length,
    onItemAssignmentsUpdated,
    people,
  ])

  const calculatePersonCosts = useMemo((): PersonCost[] => {
    const personCosts: PersonCost[] = people.map((person) => ({
      personId: person.id,
      name: person.name,
      amount: 0,
    }))

    // Calculate costs for regular items
    receiptData.items.forEach((item, itemIndex) => {
      const itemAssignment = assignments[itemIndex]
      if (itemAssignment && itemAssignment.assignedTo.length > 0) {
        const costPerPerson = item.price * item.quantity / itemAssignment.assignedTo.length
        itemAssignment.assignedTo.forEach((personId) => {
          const personCost = personCosts.find((pc) => pc.personId === personId)
          if (personCost) {
            personCost.amount += costPerPerson
          }
        })
      }
    })

    // Calculate costs for additional costs (treated as separate assignable items)
    if (receiptData.additionalCosts) {
      receiptData.additionalCosts.forEach(
        (additionalCost, additionalCostIndex) => {
          if (additionalCost.additionalCost) {
            const assignmentIndex =
              receiptData.items.length + additionalCostIndex
            const itemAssignment = assignments[assignmentIndex]
            if (itemAssignment && itemAssignment.assignedTo.length > 0) {
              const costPerPerson =
                additionalCost.amount / itemAssignment.assignedTo.length
              itemAssignment.assignedTo.forEach((personId) => {
                const personCost = personCosts.find(
                  (pc) => pc.personId === personId,
                )
                if (personCost) {
                  personCost.amount += costPerPerson
                }
              })
            }
          }
        },
      )
    }

    return personCosts
  }, [people, receiptData.items, receiptData.additionalCosts, assignments])

  const total = receiptTotal(receiptData)

  const unclaimedAmount = useMemo(() => {
    const totalAssigned = calculatePersonCosts.reduce(
      (sum, pc) => sum + pc.amount,
      0,
    )
    return total - totalAssigned
  }, [calculatePersonCosts, total])

  const currencySymbol = receiptData.currencySymbol || "$"

  const copyBreakdown = async () => {
    const lines = [
      ...calculatePersonCosts.map((person) => `${person.name}: ${currencySymbol}${person.amount.toFixed(2)}`),
      ...(unclaimedAmount > 0.01 ? [`Unclaimed: ${currencySymbol}${unclaimedAmount.toFixed(2)}`] : []),
      `Total: ${currencySymbol}${total.toFixed(2)}`,
      ...((receiptData.additionalCosts || []).some((cost) => cost.additionalCost === null)
        ? ["Some fees still need review."] : []),
    ]
    try {
      await navigator.clipboard.writeText(lines.join("\n"))
      setCopyStatus("Copied!")
    } catch {
      setCopyStatus("Couldn’t copy. Please try again.")
    }
  }

  const resolveAdditionalCost = (index: number, isAdditional: boolean) => {
    const additionalCosts = (receiptData.additionalCosts || []).map(
      (cost, costIndex) =>
        costIndex === index ? { ...cost, additionalCost: isAdditional } : cost,
    )
    onReceiptDataUpdated({ ...receiptData, additionalCosts })

    const assignmentIndex = receiptData.items.length + index
    const updatedAssignments = [...assignments]
    updatedAssignments[assignmentIndex] = {
      itemId: `additional-cost-${index}`,
      assignedTo: isAdditional ? people.map((person) => person.id) : [],
    }
    setAssignments(updatedAssignments)
    onItemAssignmentsUpdated(updatedAssignments)
  }

  return (
    <div className="screen">
      <div className="receipt">
        <div className="header-row">
          <button onClick={onBack} className="back-link">
            ← Back
          </button>
        </div>
        <h1 className="masthead masthead--small">Assign items</h1>

        <p className="eyebrow">
          <span>
            {receiptData.items.length} items · {people.length} people
          </span>
        </p>
        <div className="ledger-row">
          <span className="ledger-row__label">Total due</span>
          <span className="ledger-row__leader" aria-hidden="true" />
          <span className="ledger-row__value">
            {currencySymbol}
            {total.toFixed(2)}
          </span>
        </div>

        <hr className="rule" />

        <div className="items-section">
          {/* Regular Items */}
          {receiptData.items.map((item, index) => {
            const itemAssignment = assignments[index]

            return (
              <ItemAssignment
                key={index}
                itemName={`${item.name}${item.quantity > 1 ? ` (×${item.quantity})` : ""}`}
                itemPrice={item.price}
                unitLabel={item.quantity > 1}
                onPriceChange={(price) => {
                  const items = receiptData.items.map((entry, i) => i === index ? { ...entry, price } : entry)
                  onReceiptDataUpdated({ ...receiptData, items })
                }}
                currencySymbol={currencySymbol}
                people={people}
                assignedTo={itemAssignment?.assignedTo || []}
                onAssignmentChange={(assignedTo) => {
                  const newAssignments = [...assignments]
                  newAssignments[index] = {
                    ...newAssignments[index],
                    assignedTo,
                  }
                  setAssignments(newAssignments)
                  onItemAssignmentsUpdated(newAssignments)
                }}
              />
            )
          })}

          {/* Additional Costs */}
          {receiptData.additionalCosts &&
            receiptData.additionalCosts.map(
              (additionalCost, additionalCostIndex) => {
                if (additionalCost.additionalCost === null) {
                  return (
                    <div
                      key={`additional-cost-review-${additionalCostIndex}`}
                      className="additional-cost-card additional-cost-review"
                    >
                      <div className="ledger-row item-row">
                        <span className="ledger-row__label">
                          {additionalCost.name} · Review
                        </span>
                        <span className="ledger-row__leader" aria-hidden="true" />
                        <span className="ledger-row__value">
                          {currencySymbol}
                          {additionalCost.amount.toFixed(2)}
                        </span>
                      </div>
                      <p>
                        We couldn’t tell from the receipt math whether this fee
                        is already included in item prices.
                      </p>
                      <div
                        className="additional-cost-review__actions"
                        role="group"
                        aria-label={`How should ${additionalCost.name} be treated?`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            resolveAdditionalCost(additionalCostIndex, false)
                          }
                        >
                          Already included
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            resolveAdditionalCost(additionalCostIndex, true)
                          }
                        >
                          Add to split
                        </button>
                      </div>
                    </div>
                  )
                }

                if (!additionalCost.additionalCost) return null

                const assignmentIndex =
                  receiptData.items.length + additionalCostIndex
                const itemAssignment = assignments[assignmentIndex]

                return (
                  <div
                    key={`additional-cost-${additionalCostIndex}`}
                    className="additional-cost-card"
                  >
                    <ItemAssignment
                      itemName={`${additionalCost.name} (Additional)`}
                      itemPrice={additionalCost.amount}
                      currencySymbol={currencySymbol}
                      people={people}
                      assignedTo={itemAssignment?.assignedTo || []}
                      onAssignmentChange={(assignedTo) => {
                        const newAssignments = [...assignments]
                        newAssignments[assignmentIndex] = {
                          ...newAssignments[assignmentIndex],
                          assignedTo,
                        }
                        setAssignments(newAssignments)
                        onItemAssignmentsUpdated(newAssignments)
                      }}
                    />
                  </div>
                )
              },
            )}
        </div>

        <hr className="rule--double" />

        <p className="eyebrow">
          <span>Cost breakdown</span>
          <span className="copy-feedback"><span className="copy-status" role="status">{copyStatus}</span>
          <button type="button" className="copy-breakdown" onClick={copyBreakdown} aria-label="Copy cost breakdown" title="Copy cost breakdown">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
              <rect x="8" y="8" width="12" height="12" rx="1" />
              <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
            </svg>
          </button>
          </span>
        </p>

        <div className="costs-list">
          {calculatePersonCosts.map((personCost) => (
            <div key={personCost.personId} className="ledger-row cost-row">
              <span className="ledger-row__label">{personCost.name}</span>
              <span className="ledger-row__leader" aria-hidden="true" />
              <span className="ledger-row__value">
                {currencySymbol}
                {personCost.amount.toFixed(2)}
              </span>
            </div>
          ))}

          {unclaimedAmount > 0.01 && (
            <div className="ledger-row cost-row cost-row--unclaimed">
              <span className="ledger-row__label">Unclaimed</span>
              <span className="ledger-row__leader" aria-hidden="true" />
              <span className="ledger-row__value">
                {currencySymbol}
                {unclaimedAmount.toFixed(2)}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AssignmentScreen
