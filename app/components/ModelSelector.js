"use client";

import { useState } from "react";
import { BADGE_COLORS, MODEL_OPTIONS } from "../utils/models";

export default function ModelSelector({ selectedModel, setSelectedModel }) {
  const [open, setOpen] = useState(false);

  function chooseModel(option) {
    setSelectedModel(option);
    setOpen(false);
  }

  return (
    <div className="model-selector">
      <button
        type="button"
        className="model-trigger"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
      >
        <span className="model-label">Model</span>
        <span className="model-current">
          {selectedModel.icon} {selectedModel.label}
        </span>
        <span
          className={`model-badge compact ${
            BADGE_COLORS[selectedModel.badgeColor]
          }`}
        >
          {selectedModel.badge}
        </span>
        <span className="model-chevron">⌄</span>
      </button>

      {open && (
        <div className="model-menu" role="listbox">
          {MODEL_OPTIONS.map((option) => (
            <button
              type="button"
              key={option.id}
              className={`model-option ${
                selectedModel.id === option.id ? "selected" : ""
              }`}
              onClick={() => chooseModel(option)}
              role="option"
              aria-selected={selectedModel.id === option.id}
            >
              <span className="model-option-name">
                {option.icon} {option.label}
              </span>
              <span
                className={`model-badge ${
                  BADGE_COLORS[option.badgeColor]
                }`}
              >
                {option.badge}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
