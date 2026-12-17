import React, { useState, useEffect } from 'react';
import { Person, ReceiptAnalysisResult } from '../types/receipt';
import './NamesScreen.css';
import { receiptTotal } from '../utils/receiptTotal';

interface NamesScreenProps {
  onNamesSubmitted: (people: Person[]) => void;
  onBack: () => void;
  receiptData: ReceiptAnalysisResult | null;
  isLoading: boolean;
  existingPeople?: Person[];
}

const NamesScreen: React.FC<NamesScreenProps> = ({
  onNamesSubmitted,
  onBack,
  receiptData,
  isLoading,
  existingPeople = [],
}) => {
  const [names, setNames] = useState<string[]>(existingPeople.map(p => p.name));
  const [currentName, setCurrentName] = useState('');
  const [isApiReady, setIsApiReady] = useState(false);

  useEffect(() => {
    // Check if API has finished processing
    if (receiptData && !receiptData.errorText) {
      setIsApiReady(true);
    }
  }, [receiptData]);

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentName.trim()) {
      setNames(prev => [...prev, currentName.trim()]);
      setCurrentName('');
    }
  };

  const handleRemoveName = (index: number) => {
    setNames(prev => prev.filter((_, i) => i !== index));
  };

  const handleGoDutch = () => {
    if (names.length > 0) {
      const people: Person[] = names.map((name, index) => ({
        id: `person-${index}`,
        name,
      }));
      onNamesSubmitted(people);
    }
  };

  const totalAmount = receiptData ? receiptTotal(receiptData) : 0;
  const currencySymbol = receiptData?.currencySymbol || '$';

  return (
    <div className="screen">
      <div className="receipt">
        <div className="header-row">
          <button onClick={onBack} className="back-link">
            ← Back
          </button>
        </div>
        <h1 className="masthead masthead--small">Who&rsquo;s splitting?</h1>

        {receiptData && (
          <>
            <p className="eyebrow">
              <span>Receipt total</span>
              <span>{receiptData.items.length} items</span>
            </p>
            <div className="ledger-row">
              <span className="ledger-row__label">Total due</span>
              <span className="ledger-row__leader" aria-hidden="true" />
              <span className="ledger-row__value">
                {currencySymbol}
                {totalAmount.toFixed(2)}
              </span>
            </div>
          </>
        )}

        <hr className="rule" />

        <p className="eyebrow">
          <span>Add each person</span>
        </p>

        <form onSubmit={handleNameSubmit} className="name-form">
          <input
            type="text"
            value={currentName}
            onChange={(e) => setCurrentName(e.target.value)}
            placeholder="Enter a name"
            className="text-input"
          />
          <button
            type="submit"
            className="stamp-button"
            disabled={!currentName.trim()}
          >
            Add
          </button>
        </form>

        {names.length > 0 && (
          <ul className="names-list">
            {names.map((name, index) => (
              <li key={index} className="names-list__row">
                <span>{name}</span>
                <button
                  onClick={() => handleRemoveName(index)}
                  className="remove-name"
                  aria-label={`Remove ${name}`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        <hr className="rule" />

        <div className="status-row">
          {isLoading && !isApiReady ? (
            <>
              <span className="status-row__spinner" aria-hidden="true" />
              <span className="status-row__text">Still processing receipt…</span>
            </>
          ) : (
            <span className="status-row__text status-row__text--ready">
              Receipt processed
            </span>
          )}
        </div>

        <button
          onClick={handleGoDutch}
          className="stamp-button stamp-button--primary go-dutch-button"
          disabled={names.length === 0 || !isApiReady}
        >
          {isLoading && !isApiReady ? 'Processing…' : 'Go Dutch'}
        </button>

        {names.length === 0 && (
          <p className="hint-text">Add at least one person to continue</p>
        )}
      </div>
    </div>
  );
};

export default NamesScreen;
