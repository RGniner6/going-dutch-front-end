import React, { useId, useState } from 'react'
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
  const [showPeopleList, setShowPeopleList] = useState(false)

  // Desktop: chip UI, one person toggled at a time
  const togglePerson = (personId: string) => {
    const newAssignedTo = assignedTo.includes(personId)
      ? assignedTo.filter((id) => id !== personId)
      : [...assignedTo, personId]

    onAssignmentChange(newAssignedTo)
  }

  // Mobile: native <select multiple> hands back the whole current selection
  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = Array.from(e.target.selectedOptions).map(
      (option) => option.value,
    )
    onAssignmentChange(selected)
  }

  const assignedPeople = people.filter(person => assignedTo.includes(person.id))
  const unassignedPeople = people.filter(person => !assignedTo.includes(person.id))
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

        {/* Mobile-only: quick-glance count badge above the native select */}
        {assignedTo.length > 0 && (
          <span className="assigned-count-badge">{assignedTo.length}</span>
        )}

        {/* Desktop-only: opens/closes the chip picker below */}
        <button
          className="add-button"
          onClick={() => setShowPeopleList(!showPeopleList)}
        >
          {assignedTo.length > 0 ? (
            <span className="assigned-count">{assignedTo.length}</span>
          ) : (
            <span className="plus-icon">+</span>
          )}
        </button>
      </div>

      {/* Desktop-only: assigned chips + expandable picker */}
      {assignedPeople.length > 0 && (
        <div className="assigned-people">
          {assignedPeople.map(person => (
            <div key={person.id} className="assigned-person">
              <span>{person.name}</span>
              <button
                className="remove-person"
                onClick={() => togglePerson(person.id)}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {showPeopleList && (
        <div className="people-selection">
          <div className="people-list">
            {unassignedPeople.map(person => (
              <button
                key={person.id}
                className="person-option"
                onClick={() => togglePerson(person.id)}
              >
                {person.name}
              </button>
            ))}
            {unassignedPeople.length === 0 && (
              <p className="no-people">All people assigned</p>
            )}
          </div>
          <button
            className="close-selection"
            onClick={() => setShowPeopleList(false)}
          >
            Done
          </button>
        </div>
      )}

      {/* Mobile-only: native multiselect, gets the OS picker */}
      <div className="people-select-wrapper">
        <label className="select-label" htmlFor={selectId}>
          Assign to
        </label>
        <select
          id={selectId}
          className="people-multiselect"
          multiple
          size={visibleRows}
          value={assignedTo}
          onChange={handleSelectChange}
        >
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

export default ItemAssignment
