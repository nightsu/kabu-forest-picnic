import { useCallback, useState } from 'react';
import {
  DEFAULT_CHILD_NAME,
  loadSavedChildName,
  saveChildName,
  validateChildNameInput,
} from '../lib/childName';
import { prepareChildVoice } from '../lib/voiceApi';

export function useChildName() {
  const [initial] = useState(loadSavedChildName);
  const [childName, setChildName] = useState(initial.name);
  const [needsSetup, setNeedsSetup] = useState(initial.needsSetup);
  const [modalOpen, setModalOpen] = useState(initial.needsSetup);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openModal = useCallback(() => {
    setError(null);
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    if (submitting) return;
    if (needsSetup) {
      saveChildName(DEFAULT_CHILD_NAME);
      setChildName(DEFAULT_CHILD_NAME);
      setNeedsSetup(false);
    }
    setError(null);
    setModalOpen(false);
  }, [needsSetup, submitting]);

  const useDefaultName = useCallback(() => {
    if (submitting) return;
    saveChildName(DEFAULT_CHILD_NAME);
    setChildName(DEFAULT_CHILD_NAME);
    setNeedsSetup(false);
    setError(null);
    setModalOpen(false);
  }, [submitting]);

  const confirmName = useCallback(async (rawName: string) => {
    const check = validateChildNameInput(rawName);
    if (!check.ok) {
      setError(check.error || '请输入宝贝的小名。');
      return { ok: false as const, name: rawName, personalized: false };
    }

    setError(null);
    setSubmitting(true);
    try {
      const result = await prepareChildVoice(check.name);
      if (!result.ok) {
        setError(result.error || '请换一个昵称试试。');
        return { ok: false as const, name: check.name, personalized: false };
      }

      saveChildName(result.name);
      setChildName(result.name);
      setNeedsSetup(false);
      setModalOpen(false);
      return {
        ok: true as const,
        name: result.name,
        personalized: result.personalized,
      };
    } finally {
      setSubmitting(false);
    }
  }, []);

  return {
    childName,
    needsSetup,
    modalOpen,
    submitting,
    error,
    openModal,
    closeModal,
    useDefaultName,
    confirmName,
  };
}
