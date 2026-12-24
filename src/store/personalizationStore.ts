import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ALL_STATE_CODES } from '../lib/stateMapping.ts';

interface PersonalizationState {
  selectedStateId: string | null;
  selectedStateName: string | null;
  householdSize: number;
  classroomMode: boolean;
  setState: (stateId: string | null) => void;
  setHouseholdSize: (size: number) => void;
  setClassroomMode: (on: boolean) => void;
  clearState: () => void;
}

export const usePersonalizationStore = create<PersonalizationState>()(
  persist(
    (set) => ({
      selectedStateId: null,
      selectedStateName: null,
      householdSize: 4,
      classroomMode: false,
      setState: (stateId) =>
        set({
          selectedStateId: stateId,
          selectedStateName: stateId ? (ALL_STATE_CODES[stateId] ?? null) : null,
        }),
      setHouseholdSize: (size) => set({ householdSize: size }),
      setClassroomMode: (on) => set({ classroomMode: on }),
      clearState: () =>
        set({
          selectedStateId: null,
          selectedStateName: null,
        }),
    }),
    { name: 'india-data-personalization' }
  )
);
