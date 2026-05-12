import Modal from "./Modal";

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  variant = "primary",
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <p className="text-slate-500 font-medium mb-8 leading-relaxed">
        {message}
      </p>

      <div className="flex gap-3">
        <button
          aria-label="cancel"
          onClick={onClose}
          className="flex-1 px-6 py-4 rounded-2xl font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 transition-all"
        >
          Cancel
        </button>
        <button
          aria-label="confirm"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`flex-1 px-6 py-4 rounded-2xl font-bold text-white transition-all active:scale-95 ${
            variant === "danger"
              ? "bg-red-500 hover:bg-red-600 shadow-lg shadow-red-100"
              : "bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-100"
          }`}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}
