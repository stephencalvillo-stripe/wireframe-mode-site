import { useEffect, useId, useRef, useState } from 'react';

/**
 * Save a flow. `existing` is the loaded flow: saving asks whether to override
 * it or save a new flow, with the name prompt behind "Save as new flow".
 * Otherwise it asks for a name. With `isNew` it starts a fresh flow instead:
 * it asks for a name, and nothing of the current selections is saved. With
 * `isDone` (Done pressed on selections that aren't in a flow yet) the name is
 * required: a view always belongs to a named flow, so it can be cancelled, or the
 * selections discarded (`onDiscard`).
 */
export default function FlowDialog({ existing, isNew = false, isDone = false, onSave, onOverride, onDiscard, onClose }) {
  const [naming, setNaming] = useState(!existing);
  const [name, setName] = useState('');
  const titleId = useId();
  const inputRef = useRef(null);
  const trimmed = name.trim();

  useEffect(() => {
    if (naming) inputRef.current?.focus();
  }, [naming]);

  useEffect(() => {
    const onKeyDown = event => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  return (
    <div className="ps-dialog-backdrop" onPointerDown={event => event.target === event.currentTarget && onClose()}>
      {naming ? (
        <form
          className="ps-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onSubmit={event => {
            event.preventDefault();
            if (trimmed) onSave(trimmed);
          }}
        >
          <h2 id={titleId} className="ps-dialog-title">{isNew ? 'New flow' : isDone ? 'Name your flow' : 'Save flow'}</h2>
          {isNew && (
            <p className="ps-dialog-body">Starts over with the whole page wireframed. Pick what you want to bring back, then save it under this name.</p>
          )}
          {isDone && (
            <p className="ps-dialog-body">Save these selections as a flow so you can come back to them later.</p>
          )}
          <input
            ref={inputRef}
            aria-label="Flow name"
            className="ps-input"
            value={name}
            placeholder="e.g. Failed payments follow-up"
            onChange={event => setName(event.target.value)}
          />
          <div className="ps-dialog-actions">
            {existing ? (
              <button type="button" className="ps-button" onClick={() => setNaming(false)}>Back</button>
            ) : (
              <>
                {isDone && <button type="button" className="ps-button ps-button--start" onClick={onDiscard}>Discard</button>}
                <button type="button" className="ps-button" onClick={onClose}>{isNew || isDone ? 'Cancel' : 'Discard'}</button>
              </>
            )}
            <button type="submit" className="ps-button ps-button--primary" disabled={!trimmed}>{isNew ? 'Create' : 'Save'}</button>
          </div>
        </form>
      ) : (
        <div className="ps-dialog" role="alertdialog" aria-modal="true" aria-labelledby={titleId}>
          <h2 id={titleId} className="ps-dialog-title">Save changes to “{existing.name}”?</h2>
          <p className="ps-dialog-body">Override this flow with your current selections, or keep it and save them as a new flow.</p>
          <div className="ps-dialog-actions">
            <button type="button" className="ps-button ps-button--start" onClick={onClose}>Cancel</button>
            <button type="button" className="ps-button" onClick={() => setNaming(true)}>Save as new flow</button>
            <button type="button" className="ps-button ps-button--primary" onClick={onOverride}>Override</button>
          </div>
        </div>
      )}
    </div>
  );
}
