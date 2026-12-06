import { useEffect, useRef, useState, type FormEvent } from 'react';
import { DEFAULT_CHILD_NAME } from '../lib/childName';
import { Icon, Sprout } from './Illustrations';

interface NameModalProps {
  open: boolean;
  currentName: string;
  isFirstVisit: boolean;
  submitting: boolean;
  error: string | null;
  onConfirm: (name: string) => Promise<unknown>;
  onUseDefault: () => void;
  onClose: () => void;
}

export function NameModal({
  open,
  currentName,
  isFirstVisit,
  submitting,
  error,
  onConfirm,
  onUseDefault,
  onClose,
}: NameModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (open) {
      setDraft(currentName === DEFAULT_CHILD_NAME ? '' : currentName);
    }
  }, [open, currentName]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
      window.requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleCancel = (event: Event) => {
      event.preventDefault();
      onClose();
    };
    dialog.addEventListener('cancel', handleCancel);
    return () => dialog.removeEventListener('cancel', handleCancel);
  }, [onClose]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting) return;
    void onConfirm(draft);
  }

  return (
    <dialog ref={dialogRef} className="name-dialog" aria-label="填写宝贝小名">
      <form className="name-dialog-card" onSubmit={handleSubmit}>
        <button
          type="button"
          className="name-dialog-close"
          onClick={onClose}
          disabled={submitting}
          aria-label="关闭"
          title="关闭"
        >
          <Icon name="close" />
        </button>

        <div className="name-dialog-badge" aria-hidden="true">
          <Sprout />
        </div>
        <h2 className="name-dialog-title">今天是谁要去森林野餐呀？</h2>
        <p className="name-dialog-subtitle">
          填上宝贝的小名，小兔、小熊和小松鼠就会亲口喊出他的名字哦。
        </p>

        <label className="name-dialog-label" htmlFor="child-name-input">
          宝贝小名
        </label>
        <input
          ref={inputRef}
          id="child-name-input"
          className="name-dialog-input"
          type="text"
          maxLength={12}
          autoComplete="off"
          placeholder="例如：豆豆、乐乐、Ethan"
          value={draft}
          disabled={submitting}
          onChange={(e) => setDraft(e.target.value)}
        />
        <p className="name-dialog-hint">支持 1~4 个汉字或 2~12 个英文字母</p>

        {error && (
          <p className="name-dialog-error" role="alert">
            {error}
          </p>
        )}

        <div className="name-dialog-actions">
          <button type="submit" className="primary-button name-submit-button" disabled={submitting}>
            {submitting ? '正在准备专属声音…' : '确认出发'}
          </button>
          <button
            type="button"
            className="name-skip-button"
            disabled={submitting}
            onClick={onUseDefault}
          >
            {isFirstVisit ? '用默认名字「卡布」直接玩' : '恢复默认名字「卡布」'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
