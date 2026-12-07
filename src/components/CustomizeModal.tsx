import React, { useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';
import { CustomizationChoice, MenuItem } from '../types';

interface CustomizeModalProps {
  item: MenuItem;
  onClose: () => void;
  onConfirm: (selectedOptions: CustomizationChoice[]) => void;
}

export const CustomizeModal: React.FC<CustomizeModalProps> = ({
  item,
  onClose,
  onConfirm,
}) => {
  const groups = item.customizations ?? [];

  const [selectedByGroup, setSelectedByGroup] = useState<Record<string, string[]>>(() => {
    const initial: Record<string, string[]> = {};
    for (const group of groups) {
      if (group.required && group.choices.length > 0) {
        initial[group.id] = [group.choices[0].id];
      } else {
        initial[group.id] = [];
      }
    }
    return initial;
  });

  const handleToggleChoice = (groupId: string, choiceId: string, maxSelect: number) => {
    setSelectedByGroup((prev) => {
      const current = prev[groupId] ?? [];
      if (maxSelect === 1) {
        return { ...prev, [groupId]: [choiceId] };
      }
      if (current.includes(choiceId)) {
        return { ...prev, [groupId]: current.filter((id) => id !== choiceId) };
      }
      if (current.length >= maxSelect) {
        return prev;
      }
      return { ...prev, [groupId]: [...current, choiceId] };
    });
  };

  const selectedChoices = useMemo(() => {
    const list: CustomizationChoice[] = [];
    for (const group of groups) {
      const ids = selectedByGroup[group.id] ?? [];
      for (const choice of group.choices) {
        if (ids.includes(choice.id)) {
          list.push(choice);
        }
      }
    }
    return list;
  }, [groups, selectedByGroup]);

  const totalPrice = useMemo(() => {
    const extras = selectedChoices.reduce((sum, c) => sum + c.priceDelta, 0);
    return item.price + extras;
  }, [item.price, selectedChoices]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-[#E4E9E5] overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E4E9E5] flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3
              id="customize-modal-title"
              className="text-lg font-semibold text-[#181C19] leading-snug"
            >
              Customize {item.name}
            </h3>
            <p className="text-xs text-[#636D66] mt-1 tabular-nums">
              {item.calories} kcal · {item.proteinGrams}g protein · Base ₹{item.price}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customization dialog"
            className="cursor-pointer p-2 rounded-lg text-[#636D66] hover:text-[#181C19] hover:bg-[#F7F9F7] transition-colors shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Option Groups */}
        <div className="p-6 overflow-y-auto space-y-6">
          {groups.map((group) => {
            const currentIds = selectedByGroup[group.id] ?? [];
            return (
              <div key={group.id}>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h4 className="text-sm font-semibold text-[#181C19]">{group.title}</h4>
                  <span className="text-xs text-[#636D66]">
                    {group.required
                      ? 'Required · Select 1'
                      : `Optional · Up to ${group.maxSelect}`}
                  </span>
                </div>

                <div className="space-y-2">
                  {group.choices.map((choice) => {
                    const checked = currentIds.includes(choice.id);
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => handleToggleChoice(group.id, choice.id, group.maxSelect)}
                        className={`cursor-pointer w-full px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors ${
                          checked
                            ? 'border-[#15803D] bg-[#F0FDF4]'
                            : 'border-[#E4E9E5] bg-white hover:bg-[#F7F9F7]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`h-5 w-5 shrink-0 flex items-center justify-center border transition-colors ${
                              group.maxSelect === 1 ? 'rounded-full' : 'rounded-md'
                            } ${
                              checked
                                ? 'bg-[#15803D] border-[#15803D] text-white'
                                : 'border-[#CBD5CE] bg-white'
                            }`}
                          >
                            {checked && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                          </span>
                          <span className="text-sm font-medium text-[#181C19] truncate">
                            {choice.label}
                          </span>
                        </div>
                        <span className="text-sm text-[#4A524C] tabular-nums shrink-0">
                          {choice.priceDelta > 0 ? `+₹${choice.priceDelta}` : 'Included'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer CTA */}
        <div className="px-6 py-4 border-t border-[#E4E9E5] bg-[#F7F9F7] flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#636D66]">Item total</p>
            <p className="text-lg font-bold text-[#181C19] tabular-nums">₹{totalPrice}</p>
          </div>
          <button
            type="button"
            onClick={() => onConfirm(selectedChoices)}
            className="cursor-pointer px-6 py-3 min-h-[44px] rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            Add to Bag · ₹{totalPrice}
          </button>
        </div>
      </div>
    </div>
  );
};
