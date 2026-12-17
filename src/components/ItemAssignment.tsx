import React, { useId } from 'react'
import Select, { MultiValue, OptionProps, components } from 'react-select'
import { Person } from '../types/receipt'
import './ItemAssignment.css'

interface ItemAssignmentProps {
  itemName: string
  itemPrice: number
  currencySymbol: string
  people: Person[]
  assignedTo: string[]
  onAssignmentChange: (assignedTo: string[]) => void
  onPriceChange?: (price: number) => void
  unitLabel?: boolean
}

interface PersonOption {
  value: string
  label: string
}

const Option = (props: OptionProps<PersonOption, true>) => (
  <components.Option {...props}>
    <span className="rs-option-row">
      <span className="rs-option-box" aria-hidden="true">
        {props.isSelected ? '×' : ''}
      </span>
      <span>{props.label}</span>
    </span>
  </components.Option>
)

const ItemAssignment: React.FC<ItemAssignmentProps> = ({
  itemName,
  itemPrice,
  currencySymbol,
  people,
  assignedTo,
  onAssignmentChange,
  onPriceChange,
  unitLabel,
}) => {
  const selectId = useId()

  const options: PersonOption[] = people.map((person) => ({
    value: person.id,
    label: person.name,
  }))

  const value = options.filter((option) => assignedTo.includes(option.value))

  const handleChange = (selected: MultiValue<PersonOption>) => {
    onAssignmentChange(selected.map((option) => option.value))
  }

  return (
    <div className="item-assignment">
      <div className="ledger-row item-row">
        <span className="ledger-row__label">{itemName}</span>
        <span className="ledger-row__leader" aria-hidden="true" />
        <span className="ledger-row__value">
          {currencySymbol}
          {onPriceChange ? (
            <input className="item-price-input" aria-label={`Price for ${itemName}`} type="number" min="0" step="0.01"
              defaultValue={itemPrice.toFixed(2)}
              onBlur={(event) => {
                const value = event.currentTarget.valueAsNumber
                if (Number.isFinite(value) && value >= 0) onPriceChange(value)
                else event.currentTarget.value = itemPrice.toFixed(2)
              }} />
          ) : itemPrice.toFixed(2)}
          {unitLabel && <small> each</small>}
        </span>
      </div>

      <label className="select-label" htmlFor={selectId}>
        Assigned to
      </label>
      <Select<PersonOption, true>
        inputId={selectId}
        classNamePrefix="rs"
        unstyled
        isMulti
        isClearable={false}
        closeMenuOnSelect={false}
        hideSelectedOptions={false}
        placeholder="Add people…"
        noOptionsMessage={() => 'No one to add'}
        options={options}
        value={value}
        onChange={handleChange}
        components={{ Option, IndicatorSeparator: () => null }}
      />
    </div>
  )
}

export default ItemAssignment
