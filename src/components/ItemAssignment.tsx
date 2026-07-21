import React, { useId } from 'react'
import { Person } from '../types/receipt'
import './ItemAssignment.css'

interface ItemAssignmentProps {
  itemName: string
  itemPrice: number
  currencySymbol: string
  people: Person[]
  assignedTo: string[]
  onAssignmentChange: (assignedTo: string[]) => void
}

const ItemAssignment: React.FC<ItemAssignmentProps> = ({
  itemName,
  itemPrice,
  currencySymbol,
  people,
  assignedTo,
  onAssignmentChange,
}) => {
  const selectId = useId()

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = Array.from(e.target.selectedOptions).map(
      (option) => option.value,
    )
    onAssignmentChange(selected)
  }

  const visibleRows = Math.max(1, Math.min(people.length, 6))

  return (
    <div className="item-assignment">
      <div className="item-header">
        <div className="item-info">
          <h4>{itemName}</h4>
          <p className="item-price">
            {currencySymbol}{itemPrice.toFixed(2)}
          </p>
        </div>

        {assignedTo.length > 0 && (
          <span className="assigned-count-badge">{assignedTo.length}</span>
        )}
      </div>

      <label className="select-label" htmlFor={selectId}>
        Assign to
        <span className="select-hint">
          {' '}
          (Ctrl/Cmd-click to select more than one on desktop)
        </span>
      </label>

      <select
        id={selectId}
        className="people-multiselect"
        multiple
        size={visibleRows}
        value={assignedTo}
        onChange={handleChange}
      >
        {people.map((person) => (
          <option key={person.id} value={person.id}>
            {person.name}
          </option>
        ))}
      </select>
    </div>
  )
}

export default ItemAssignment
